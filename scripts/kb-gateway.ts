/**
 * npm run gateway
 *
 * Runs the KB gateway: serves each platform's users their own documentation bundle
 * (dist/<bundle>/, from `npm run bundles`) after the platform signs them in.
 * Settings come from the environment; see lib/gateway/config.ts and
 * docs/platform-integration.md.
 */
import { readFileSync } from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import { createServer as createHttpsServer } from 'node:https';
import { loadBundleConfig } from '../lib/bundles/config.ts';
import { loadGatewayConfig } from '../lib/gateway/config.ts';
import { createGateway } from '../lib/gateway/server.ts';
import { createAdminHandler, withAdminPage } from '../lib/admin/server.ts';
import { DEV_PEPPER_WARNING } from '../lib/integration/cli-format.ts';
import { createRegistryReader, loadRegistry, permissionWarning } from '../lib/integration/store.ts';

const log = (line: string) => console.error(`${new Date().toISOString()} ${line}`);

async function main(): Promise<void> {
  const config = loadGatewayConfig();
  const bundles = await loadBundleConfig(config.bundlesFile);
  if (config.usingDevPepper) process.stderr.write(DEV_PEPPER_WARNING);
  const warning = await permissionWarning(config.registryFile);
  if (warning) log(`warning: ${warning}`);
  await loadRegistry(config.registryFile); // refuse to start on a broken registry

  const registry = createRegistryReader(config.registryFile, {
    onError: (err) => log(`registry not reloaded, still serving the previous version: ${err.message}`),
  });
  const { handler, gateway } = createGateway({ config, bundles, registry, log });

  for (const b of bundles.bundles) log(`bundle ${b.id}: ${(await gateway.bundleReady(b.id)) ? 'ready' : 'NOT AVAILABLE'}`);
  for (const p of (await registry.get()).platforms) {
    const ready = await gateway.bundleReady(p.bundle);
    log(`platform ${p.id}: ${p.enabled ? 'enabled' : 'disabled'}, bundle ${p.bundle}${ready ? '' : ' (not available)'}`);
  }

  // One port for everything. The admin page has no login: it answers this machine only.
  const admin = config.adminPage ? createAdminHandler({ config, bundles, log }) : undefined;
  const all = withAdminPage(handler, admin, bundles.basePath);
  const server = config.tls
    ? createHttpsServer({ cert: readFileSync(config.tls.cert), key: readFileSync(config.tls.key) }, all)
    : createHttpServer(all);
  server.listen(config.port, config.host, () => {
    log(`KB listening on ${config.tls ? 'https' : 'http'}://${config.host}:${config.port}${bundles.basePath}/`);
    log(`Integration URL for platforms: ${config.integrationUrl}`);
    if (admin) log(`Integration admin page (this machine only): http://localhost:${config.port}${bundles.basePath}/admin/`);
    else log('Integration admin page: off (KB_ADMIN_PAGE=on to turn it on). Keys: npm run kb:connect -- <platform-id>');
  });

  const stop = () => {
    log('stopping');
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5_000).unref();
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

main().catch((err: Error) => {
  console.error(`Error: ${err.message}`);
  process.exitCode = 1;
});
