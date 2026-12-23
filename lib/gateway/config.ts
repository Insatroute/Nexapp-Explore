/**
 * Gateway settings: everything in lib/integration/config.ts, plus
 *
 *   KB_HOST                       interface to listen on               (default 127.0.0.1)
 *   KB_PORT                       port                                 (default 3001)
 *   KB_DIST_DIR                   the bundles from `npm run bundles`   (default ./dist)
 *   KB_TOKEN_TTL_SECONDS          life of a KB access token            (default 600)
 *   KB_TRUST_PROXY                "true" behind nginx: client IP from X-Forwarded-For
 *   KB_TLS_CERT, KB_TLS_KEY       PEM files, to serve HTTPS directly instead of behind a proxy
 *   KB_ADMIN_PAGE                 "on" or "off": the integration admin page at <basePath>/admin/,
 *                                 on the same port, answering this machine only   (default off:
 *                                 Integration Keys come from the kb:platform CLI)
 *   KB_LOGIN                      "on" or "off": the email and password form on the KB's own
 *                                 sign-in page, for the KB's own accounts (npm run kb:user;
 *                                 not any platform's logins)                (default off)
 *   KB_USERS_FILE                 those accounts                 (default ./kb-users.json)
 */
import { resolve } from 'node:path';
import { usersFileOf } from '../accounts/store.ts';
import { loadConfig, setting, wholeNumber, type Env, type KbConfig } from '../integration/config.ts';

export interface GatewayConfig extends KbConfig {
  readonly host: string;
  readonly port: number;
  readonly distDir: string;
  readonly tokenTtlSeconds: number;
  readonly trustProxy: boolean;
  /** Whether <basePath>/admin/ serves the integration admin page (to this machine only). */
  readonly adminPage: boolean;
  readonly tls?: { readonly cert: string; readonly key: string };
  /** Cookies get the Secure flag whenever the KB is reached over https. */
  readonly secureCookies: boolean;
  /** The KB's own accounts file, when the sign-in form is on (KB_LOGIN=on). */
  readonly usersFile?: string;
}

export function loadGatewayConfig(env: Env = process.env, cwd: string = process.cwd()): GatewayConfig {
  const base = loadConfig(env, cwd);
  const problems: string[] = [];
  const port = wholeNumber(env, 'KB_PORT', 3001, 1, 65535, problems);
  const tokenTtlSeconds = wholeNumber(env, 'KB_TOKEN_TTL_SECONDS', 600, 60, 3600, problems);
  const adminPage = setting(env, 'KB_ADMIN_PAGE') ?? 'off';
  if (adminPage !== 'on' && adminPage !== 'off') problems.push('KB_ADMIN_PAGE must be "on" or "off"');

  const trust = setting(env, 'KB_TRUST_PROXY') ?? 'false';
  if (trust !== 'true' && trust !== 'false') problems.push('KB_TRUST_PROXY must be "true" or "false"');

  const cert = setting(env, 'KB_TLS_CERT');
  const key = setting(env, 'KB_TLS_KEY');
  if (Boolean(cert) !== Boolean(key)) problems.push('Set both KB_TLS_CERT and KB_TLS_KEY, or neither');

  const login = setting(env, 'KB_LOGIN') ?? 'off';
  if (login !== 'on' && login !== 'off') problems.push('KB_LOGIN must be "on" or "off"');

  if (problems.length) throw new Error(`KB gateway configuration is invalid:\n  - ${problems.join('\n  - ')}`);
  return Object.freeze({
    ...base,
    host: setting(env, 'KB_HOST') ?? '127.0.0.1',
    port,
    distDir: resolve(cwd, setting(env, 'KB_DIST_DIR') ?? 'dist'),
    tokenTtlSeconds,
    trustProxy: trust === 'true',
    adminPage: adminPage === 'on',
    ...(cert && key ? { tls: Object.freeze({ cert: resolve(cwd, cert), key: resolve(cwd, key) }) } : {}),
    secureCookies: base.publicUrl.startsWith('https:'),
    ...(login === 'on' ? { usersFile: usersFileOf(env, cwd) } : {}),
  });
}
