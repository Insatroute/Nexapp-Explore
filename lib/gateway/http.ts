/** Small HTTP helpers for the gateway: responses, request bodies, cookies, client IP. */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { errorPage, type LoginView } from './error-page.ts';
import { GatewayError } from './errors.ts';

export const SESSION_COOKIE = 'kb_session';
const MAX_BODY_BYTES = 16 * 1024;

export function baseHeaders(secure: boolean): Record<string, string> {
  return {
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'same-origin',
    ...(secure ? { 'strict-transport-security': 'max-age=31536000' } : {}),
  };
}

export function sendJson(res: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}): void {
  const text = JSON.stringify(body);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(text),
    'cache-control': 'no-store',
    ...headers,
  });
  res.end(text);
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}


export function sendError(
  res: ServerResponse,
  err: GatewayError,
  html: boolean,
  headers: Record<string, string> = {},
  page: { basePath: string; onKbServer: boolean; signedOut?: boolean; login?: LoginView } = { basePath: '', onKbServer: false },
): void {
  if (!html) {
    sendJson(res, err.status, { error: err.code, message: err.message }, { ...headers, ...err.headers });
    return;
  }
  const { html: body, csp } = errorPage({ status: err.status, message: err.message, ...page });
  res.writeHead(err.status, {
    'content-type': 'text/html; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    'cache-control': 'no-store',
    'content-security-policy': csp,
    ...headers,
    ...err.headers,
  });
  res.end(body);
}

export function wantsHtml(req: IncomingMessage): boolean {
  return (req.headers.accept ?? '').includes('text/html');
}

export async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY_BYTES) throw new GatewayError(413, 'payload_too_large', `The request body may be at most ${MAX_BODY_BYTES} bytes`);
    chunks.push(chunk as Buffer);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  if (text.trim() === '') return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new GatewayError(400, 'invalid_request', 'The request body must be JSON');
  }
}

export function clientIp(req: IncomingMessage, trustProxy: boolean): string {
  if (trustProxy) {
    const forwarded = req.headers['x-forwarded-for'];
    const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0]?.trim();
    if (first) return first;
  }
  return req.socket.remoteAddress ?? 'unknown';
}

export function parseCookies(header: string | undefined): Map<string, string> {
  const cookies = new Map<string, string>();
  for (const part of (header ?? '').split(';')) {
    const at = part.indexOf('=');
    if (at > 0) cookies.set(part.slice(0, at).trim(), part.slice(at + 1).trim());
  }
  return cookies;
}

/** The session token from `Authorization: Bearer …` (platform proxies) or the session cookie (browsers). */
export function sessionToken(req: IncomingMessage): string | undefined {
  const auth = req.headers.authorization;
  if (auth?.startsWith('Bearer ')) return auth.slice('Bearer '.length).trim();
  return parseCookies(req.headers.cookie).get(SESSION_COOKIE);
}

export function sessionCookie(value: string, maxAgeSeconds: number, basePath: string, secure: boolean): string {
  return `${SESSION_COOKIE}=${value}; Path=${basePath}; Max-Age=${maxAgeSeconds}; HttpOnly${secure ? '; Secure' : ''}; SameSite=Lax`;
}
