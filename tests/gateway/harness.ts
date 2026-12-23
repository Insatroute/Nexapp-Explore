/**
 * A running gateway over real bundles (split from the bundles fixture) with two
 * registered platforms: controller → controller bundle, rms → sdwan-lite bundle.
 * The clock is controlled by the test.
 */
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { loadGatewayConfig } from '../../lib/gateway/config.ts';
import { createGateway, type Limits } from '../../lib/gateway/server.ts';
import type { UserReader } from '../../lib/accounts/store.ts';
import { splitExport } from '../../lib/bundles/split.ts';
import { EMPTY_REGISTRY, registerPlatform, type Change, type Ctx, type Registry } from '../../lib/integration/registry.ts';
import { createRegistryReader, saveRegistry, updateRegistry } from '../../lib/integration/store.ts';
import { CONFIG, makeExport } from '../bundles/fixture.ts';

export const PEPPER = 'gateway-test-pepper-0123456789abcdef01';
type PlatformId = 'controller' | 'rms';

export async function startGateway(opts: { limits?: Partial<Limits>; env?: Record<string, string>; users?: UserReader } = {}) {
  const { root, out, dist } = await makeExport();
  await splitExport({ outDir: out, distDir: dist, config: CONFIG });

  let nowMs = Date.parse('2026-12-22T10:00:00Z');
  const now = () => new Date(nowMs);
  const ctx = (): Ctx => ({ now: now(), actor: 'test', pepper: PEPPER, graceHours: 24, maxActiveKeys: 2 });

  const a = registerPlatform(EMPTY_REGISTRY, { id: 'controller', name: 'Nexapp Controller', domains: ['controller.nexapp.co.in'] }, ctx());
  const b = registerPlatform(a.registry, { id: 'rms', name: 'RMS', domains: ['rms.instaroute.co.in'], bundle: 'sdwan-lite' }, ctx());
  const keys: Record<PlatformId, string> = { controller: a.result.issued.plaintext, rms: b.result.issued.plaintext };

  const registryFile = join(root, 'kb-integrations.json');
  const auditLog = join(root, 'logs', 'audit.log');
  await saveRegistry(registryFile, b.registry);

  const config = loadGatewayConfig({
    KB_ENV: 'test',
    KB_KEY_PEPPER: PEPPER,
    KB_PUBLIC_URL: 'https://kb.nexapp.co.in',
    KB_INTEGRATIONS_FILE: registryFile,
    KB_AUDIT_LOG: auditLog,
    KB_DIST_DIR: dist,
    ...opts.env,
  }, root);
  const logs: string[] = [];
  const gateway = createGateway({
    config,
    bundles: CONFIG,
    registry: createRegistryReader(registryFile, { checkEveryMs: 0 }),
    now,
    limits: opts.limits,
    users: opts.users,
    log: (line) => logs.push(line),
  });
  const server = createServer(gateway.handler);
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  const requestToken = (platform: PlatformId, body: unknown = { sub: 'user-42' }, key = keys[platform]) =>
    fetch(`${base}/kb/api/v1/auth/token/`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-kb-integration-key': key },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });

  const token = async (platform: PlatformId, extra: Record<string, unknown> = {}) => {
    const res = await requestToken(platform, { sub: 'user-42', ...extra });
    if (res.status !== 200) throw new Error(`token: ${res.status} ${await res.text()}`);
    return res.json() as Promise<Record<string, any>>;
  };

  const get = (path: string, init: RequestInit & { bearer?: string } = {}) => {
    const headers = new Headers(init.headers);
    if (init.bearer) headers.set('authorization', `Bearer ${init.bearer}`);
    return fetch(`${base}${path}`, { ...init, headers, redirect: 'manual' });
  };

  return {
    base,
    dist,
    config,
    keys,
    logs,
    auditLog,
    requestToken,
    token,
    get,
    advance: (ms: number) => { nowMs += ms; },
    update: <T>(apply: (r: Registry, c: Ctx) => Change<T>) => updateRegistry(registryFile, (r) => apply(r, ctx())),
    close: () => new Promise<void>((done) => { server.close(() => done()); server.closeAllConnections(); }),
  };
}
