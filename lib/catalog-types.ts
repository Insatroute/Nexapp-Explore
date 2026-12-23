/**
 * The documentation catalog: what the landing dashboard shows about a handbook.
 *
 * app/api/catalog/route.ts writes it for the whole site at build time (from the
 * same page trees the sidebars use); lib/bundles/catalog.ts splits it so each
 * platform's bundle holds only its own pages, sections and resources; the
 * dashboard (components/home) reads the bundle's copy. Every number the
 * dashboard shows is counted from this file: nothing is typed in by hand.
 *
 * No dependencies, so the Node scripts and the Next app share it.
 */
export const CATALOG_VERSION = 1;

/** A handbook's home page: the root of one documentation route. */
export interface CatalogRoot {
  readonly url: string;
  readonly title: string;
}

export interface CatalogPage {
  readonly url: string;
  readonly title: string;
  readonly description?: string;
  /** Title of the top-level sidebar section the page sits in; absent for a handbook's home page. */
  readonly section?: string;
  /** When the page's source file last changed (ISO 8601), when known. */
  readonly updated?: string;
}

/** A top-level section of a handbook's sidebar. */
export interface CatalogSection {
  readonly title: string;
  readonly url: string;
  readonly pages: number;
  readonly updated?: string;
}

/** A downloadable file that belongs to a handbook, e.g. its PDF manual. */
export interface CatalogResource {
  readonly title: string;
  readonly url: string;
  readonly kind: 'pdf';
  readonly bytes: number;
}

export interface Catalog {
  readonly version: typeof CATALOG_VERSION;
  readonly roots: readonly CatalogRoot[];
  readonly sections: readonly CatalogSection[];
  readonly pages: readonly CatalogPage[];
  readonly resources: readonly CatalogResource[];
}
