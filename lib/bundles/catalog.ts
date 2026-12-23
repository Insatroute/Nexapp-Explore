/**
 * Splits the site's documentation catalog (out/api/catalog, see lib/catalog-types.ts)
 * per bundle, the way search.ts splits the search index: a bundle's catalog keeps
 * only its own handbook roots, sections and pages (by route) and its own files (by
 * kb-bundles.json "files"). The landing dashboard counts everything it shows from
 * this file, so no platform sees another's pages, sections or numbers.
 */
import { CATALOG_VERSION, type Catalog, type CatalogPage, type CatalogResource, type CatalogRoot, type CatalogSection } from '../catalog-types.ts';
import { ownerOf, type BundleConfig, type BundleDef } from './config.ts';
import { urlInRoutes } from './search.ts';

export const CATALOG_FILE = 'api/catalog';

const URL_PATH = /^\/[^\s]{0,500}$/;
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;

function fail(message: string): never {
  throw new Error(`Invalid documentation catalog: ${message}`);
}

function record(raw: unknown, where: string): Record<string, unknown> {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) fail(`${where} must be an object`);
  return raw as Record<string, unknown>;
}

function text(r: Record<string, unknown>, field: string, where: string, optional = false): string | undefined {
  const v = r[field];
  if (v === undefined && optional) return undefined;
  if (typeof v !== 'string' || !v.trim()) fail(`${where}: "${field}" must be a non-empty string`);
  return v;
}

function url(r: Record<string, unknown>, where: string): string {
  const v = text(r, 'url', where)!;
  if (!URL_PATH.test(v)) fail(`${where}: "url" must be a path starting with "/"`);
  return v;
}

function date(r: Record<string, unknown>, where: string): { updated?: string } {
  if (r.updated === undefined) return {};
  if (typeof r.updated !== 'string' || !ISO.test(r.updated)) fail(`${where}: "updated" must be an ISO 8601 UTC time`);
  return { updated: r.updated };
}

function list<T>(raw: unknown, field: string, parse: (item: unknown, where: string) => T): T[] {
  if (!Array.isArray(raw)) fail(`"${field}" must be a list`);
  return raw.map((item, i) => parse(item, `${field}[${i}]`));
}

const parseRoot = (raw: unknown, where: string): CatalogRoot => {
  const r = record(raw, where);
  return { url: url(r, where), title: text(r, 'title', where)! };
};

const parsePage = (raw: unknown, where: string): CatalogPage => {
  const r = record(raw, where);
  const description = text(r, 'description', where, true);
  const section = text(r, 'section', where, true);
  return { url: url(r, where), title: text(r, 'title', where)!, ...(description ? { description } : {}), ...(section ? { section } : {}), ...date(r, where) };
};

const parseSection = (raw: unknown, where: string): CatalogSection => {
  const r = record(raw, where);
  if (!Number.isInteger(r.pages) || (r.pages as number) < 0) fail(`${where}: "pages" must be a whole number`);
  return { url: url(r, where), title: text(r, 'title', where)!, pages: r.pages as number, ...date(r, where) };
};

const parseResource = (raw: unknown, where: string): CatalogResource => {
  const r = record(raw, where);
  if (r.kind !== 'pdf') fail(`${where}: "kind" must be "pdf"`);
  if (!Number.isInteger(r.bytes) || (r.bytes as number) < 0) fail(`${where}: "bytes" must be a whole number`);
  return { url: url(r, where), title: text(r, 'title', where)!, kind: 'pdf', bytes: r.bytes as number };
};

export function parseCatalog(raw: string): Catalog {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    fail('not valid JSON');
  }
  const c = record(data, 'the catalog');
  if (c.version !== CATALOG_VERSION) fail(`unsupported version ${JSON.stringify(c.version)} (expected ${CATALOG_VERSION})`);
  return {
    version: CATALOG_VERSION,
    roots: list(c.roots, 'roots', parseRoot),
    sections: list(c.sections, 'sections', parseSection),
    pages: list(c.pages, 'pages', parsePage),
    resources: list(c.resources, 'resources', parseResource),
  };
}

/** The top-level entry a file URL lives in: "/handbook.pdf" → "handbook.pdf". */
const topEntry = (u: string) => u.split('/')[1] ?? '';

export function catalogFor(catalog: Catalog, bundle: BundleDef, config: BundleConfig): Catalog {
  const own = (u: string) => urlInRoutes(u, bundle.routes);
  return {
    version: CATALOG_VERSION,
    roots: catalog.roots.filter((r) => own(r.url)),
    sections: catalog.sections.filter((s) => own(s.url)),
    pages: catalog.pages.filter((p) => own(p.url)),
    resources: catalog.resources.filter((r) => ownerOf(config, topEntry(r.url)) === bundle.id),
  };
}

/** URLs in a catalog that do not belong to the bundle, for checkBundle. */
export function foreignCatalogEntries(catalog: Catalog, bundle: BundleDef, config: BundleConfig): string[] {
  const own = catalogFor(catalog, bundle, config);
  const kept = new Set([...own.roots, ...own.sections, ...own.pages, ...own.resources]);
  return [...catalog.roots, ...catalog.sections, ...catalog.pages, ...catalog.resources].filter((e) => !kept.has(e)).map((e) => e.url);
}

export function splitCatalog(raw: string, config: BundleConfig): Map<string, { text: string; pages: number }> {
  const catalog = parseCatalog(raw);
  return new Map(config.bundles.map((b) => {
    const part = catalogFor(catalog, b, config);
    return [b.id, { text: JSON.stringify(part), pages: part.pages.length }];
  }));
}
