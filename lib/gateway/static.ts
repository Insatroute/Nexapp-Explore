/**
 * Maps a request path to a file inside one bundle folder, and never outside it.
 *
 * Every segment is decoded and checked on its own, so encoded tricks (%2e%2e, %2f,
 * %00, backslashes) are refused, and the final path is resolved through symlinks
 * and must still sit inside the bundle.
 */
import { realpath, stat } from 'node:fs/promises';
import { extname, join, sep } from 'node:path';

export type Resolved =
  | { readonly kind: 'file'; readonly path: string; readonly size: number; readonly contentType: string; readonly immutable: boolean }
  | { readonly kind: 'redirect'; readonly location: string }
  | { readonly kind: 'missing' };

const MISSING: Resolved = { kind: 'missing' };

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};

function contentTypeOf(relative: string): string {
  if (relative === 'api/search' || relative === 'api/catalog') return 'application/json; charset=utf-8';
  return TYPES[extname(relative).toLowerCase()] ?? 'application/octet-stream';
}

function decodeSegments(relative: string): string[] | undefined {
  const segments: string[] = [];
  for (const raw of relative.split('/')) {
    let segment: string;
    try {
      segment = decodeURIComponent(raw);
    } catch {
      return undefined;
    }
    if (segment === '.' || segment === '..' || /[\\/\0]/.test(segment)) return undefined;
    segments.push(segment);
  }
  return segments;
}

export async function resolveStatic(bundleDir: string, basePath: string, pathname: string): Promise<Resolved> {
  if (pathname === basePath) return { kind: 'redirect', location: `${basePath}/` };
  if (!pathname.startsWith(`${basePath}/`)) return MISSING;
  const relative = pathname.slice(basePath.length + 1);
  const segments = decodeSegments(relative);
  if (!segments) return MISSING;

  const wantsIndex = relative === '' || relative.endsWith('/');
  const target = join(bundleDir, ...segments.filter(Boolean), ...(wantsIndex ? ['index.html'] : []));
  const info = await stat(target).catch(() => undefined);
  if (!info) return MISSING;
  if (info.isDirectory()) return { kind: 'redirect', location: `${pathname}/` };
  if (!info.isFile()) return MISSING;

  const [realRoot, realTarget] = await Promise.all([realpath(bundleDir), realpath(target)]);
  if (!realTarget.startsWith(realRoot + sep)) return MISSING;
  const rel = segments.filter(Boolean).join('/');
  return {
    kind: 'file',
    path: realTarget,
    size: info.size,
    contentType: wantsIndex ? TYPES['.html'] : contentTypeOf(rel),
    immutable: rel.startsWith('_next/static/'),
  };
}
