import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import type { MDXComponents } from 'mdx/types';
import { DocCard, DocGrid, DocHero, DocStats } from './doclib';
import { DocLookup } from './doclib-search';
import { ChapterIcon, ManualCover, ScreenMeta, Shot } from './manual';

// The generated pages are reference AND task guides, and the two read very
// differently. A guide is a sequence of things to do, with long field tables
// hanging off it; as plain markdown that is a wall of prose and pipes.
//
// These are registered globally rather than imported per page because the pages
// are generated — there is nowhere to put an import statement, and an MDX file
// that names a component nobody registered fails the build rather than degrading.
export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Steps,
    Step,
    Accordions,
    Accordion,
    Tabs,
    Tab,
    // The handbook's front page is a document library rather than a list of
    // links; these render it. Registered here with the rest because that page
    // is generated too, and a generated file has nowhere to put an import.
    DocGrid,
    DocHero,
    DocCard,
    DocStats,
    DocLookup,
    // The Nexapp SSE manual (components/manual.tsx): cover, screen line, screenshot, chapter icon.
    ManualCover,
    ScreenMeta,
    Shot,
    ChapterIcon,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
