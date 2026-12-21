/**
 * Generates the Console reference — one page per menu entry, documenting its
 * route, the permission it needs, and the controls actually on it.
 *
 * EVERYTHING HERE IS EXTRACTED FROM THE CONTROLLER SOURCE. Nothing is written
 * from memory or inferred. Each page states where its description came from, and
 * an entry with no grounded description gets an explicit gap marker rather than
 * invented prose.
 *
 * Sources, in order of preference for a page's description:
 *   1. console-descriptions.ts  — written by reading the page's own API calls,
 *                                 each entry recording that evidence
 *   2. (none) — emit a gap marker
 *
 * Separately, a note authored in the NAV array is rendered under "Why it sits
 * here". It is NOT used as the description: those comments explain menu
 * PLACEMENT ("top level, not under Overlay Networks, because…"), which is a
 * different claim from what the page does. Printing rationale under a heading
 * that promises function would be the exact "plausible presented as verified"
 * failure this generator exists to avoid.
 *
 * Run: npm run generate:console
 */
import { writeFile, mkdir, readdir, readFile, rm, access, copyFile } from 'node:fs/promises';
import * as path from 'node:path';
import { readNav, navComments, type NavSection, type NavLeaf } from './extract-nav.ts';
import { readRouteTable, type RouteRec, type RouteTable } from './extract-routes.ts';
import { factsForFile, type PageFacts } from './extract-page-facts.ts';
import { readCpeMenu } from './extract-cpe.ts';
import { CPE_NOTES } from './cpe-field-notes.ts';
import {
  readCpeApplyFacts,
  readCpePageDetail,
  readCpeSubPages,
  readSlaHealthFacts,
} from './extract-cpe-page.ts';
import {
  cpeOverviewGuide,
  cpePageGuide,
  cpeSubPagesGuide,
  screenshotSection,
  shotsFor,
    notesKeyFor,
  stagesUci,
  unmatchedCpeShots,
} from './guide-cpe.ts';
import { statusTabGuide } from './guide-status-tab.ts';
import { trafficGuide } from './guide-traffic.ts';
import { tabsGuide } from './guide-tabs.ts';
import { checksGuide } from './guide-checks.ts';
import { registrationGuide } from './guide-registration.ts';
import { onboardingGuide } from './guide-onboarding.ts';
import { panelGuides } from './guide-panel.ts';
import { readReportCatalog } from './extract-report-catalog.ts';
import { readFirmwareFacts } from './extract-firmware.ts';
import { policyGuide } from './guide-policy.ts';
import { shotSection, stepFigures, type Shot } from './shots.ts';
import { vpnGuide } from './guide-vpn.ts';
import { templatesGuide } from './guide-templates.ts';
import { devicesGuide } from './guide-devices.ts';
import { deviceDetailGuide } from './guide-device-detail.ts';
import { adminGuide } from './guide-admin.ts';
import { ipamGuide } from './guide-ipam.ts';
import { topologyGuide } from './guide-topology.ts';
import { settingsGuide } from './guide-settings.ts';
import { configCompareGuide } from './guide-config-compare.ts';
import {
  integrationGuide, integrationsOverview, terraformGuide, INTEGRATION_SUMMARY,
} from './guide-integrations.ts';
import { CURATED, COMMON_NOTES } from './console-descriptions.ts';
import { APP_ROOT, CONTROLLER, KB, OUT, URL_BASE, requireController } from './config.ts';
import { unescapedMdx } from './mdx.ts';

const slug = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
/**
 * Escape MDX-significant characters — but NOT inside code spans.
 *
 * A backslash is literal inside backticks: MDX prints it rather than consuming
 * it. Escaping blindly rendered `?subnet=<cidr>` as a visible `?subnet=\<cidr>`,
 * so the split below keeps the odd-indexed (code-span) parts untouched.
 */
const esc = (s: string) =>
  s
    .split(/(`[^`]*`)/g)
    .map((part, i) =>
      i % 2 === 1
        ? part
        : part.replace(/</g, '\\<').replace(/\{/g, '\\{').replace(/\}/g, '\\}'),
    )
    .join('');
const exists = (p: string) => access(p).then(() => true, () => false);

/** Every .mdx under a directory, recursively. */
async function walkMdx(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walkMdx(full)));
    else if (entry.name.endsWith('.mdx')) out.push(full);
  }
  return out;
}

/**
 * Text safe to put in a JSX attribute: no markdown, no quote that would end it.
 * Card's `description` prop is a plain string — backticks would render literally.
 */
const plain = (s: string) => s.replace(/`/g, '').replace(/"/g, '\u201d').trim();

/**
 * Text safe inside a markdown table cell.
 *
 * A pipe would end the column and a newline would end the row, so both are
 * neutralised before the MDX escaping runs.
 */
const cell = (s: string) => esc(s.replace(/\s*\n\s*/g, ' ')).replace(/\|/g, '\\|').trim();

/**
 * Which heading an operation sits under.
 *
 * Fourteen alphabetical bullets is a wall: "Delete device" and "Browse and search
 * organizations" are very different things, and sorting by verb put the six
 * picker loads in among the four that change something. Grouping is derived from
 * the verb the operation already carries, so it stays mechanical.
 */
function groupOf(verb: string): 'Actions' | 'Bulk actions' | 'Reading and lookups' {
  if (/\(in bulk\)/.test(verb)) return 'Bulk actions';
  if (/^(Browse and search|View|Search|Count|Preview)\b/.test(verb)) return 'Reading and lookups';
  return 'Actions';
}
const GROUP_ORDER = ['Actions', 'Bulk actions', 'Reading and lookups'] as const;

/** Notes in console-descriptions.ts whose key matches no real operation. */
const orphanNotes: string[] = [];

interface Entry {
  section: string | null;
  parent?: string;
  leaf: NavLeaf;
}

/** One menu entry's page body. */
function entryBody(
  e: Entry,
  route: RouteRec | undefined,
  facts: PageFacts | undefined,
  note: string | undefined,
  permLine: string,
): { md: string; grounded: boolean; summary?: string } {
  const L: string[] = [];

  // --- where it is and who can open it, as a scannable band rather than a
  // sentence: these are the two questions asked most often about any page.
  const cards: string[] = [];
  if (e.leaf.to) cards.push(`  <Card title="Path" description="${plain(e.leaf.to)}" />`);
  if (e.leaf.href) cards.push(`  <Card title="Opens" description="${plain(e.leaf.href)} (Django admin)" />`);
  cards.push(`  <Card title="Who can open it" description="${plain(permLine)}" />`);
  L.push('<Cards>', ...cards, '</Cards>', '');

  // --- description
  const curated = e.leaf.to ? CURATED[e.leaf.to] : undefined;
  let grounded = false;
  if (curated) {
    L.push(esc(curated.text), '');
    grounded = true;
  } else if (e.leaf.href) {
    // A hand-off to the Django admin is fully described by where it goes. There
    // is no React page to read, so this is not a gap — it is the whole story.
    L.push(
      `This entry is a hand-off: it leaves the new UI and opens the existing Django admin at \`${e.leaf.href}\`. It has not been ported to a React page yet.`,
      '',
    );
    grounded = true;
  }
  // No else-branch marker here, deliberately.
  //
  // A warning above the content made every undescribed page read as BROKEN, when
  // in fact its path, permission, operations and columns are all extracted and
  // correct — only the prose summary is absent. So the facts lead, and the note
  // that prose is still to come sits quietly in the footer beside the provenance
  // line. Same statement, no false alarm.
  const needsOverview = !curated && !e.leaf.href;

  // --- authored placement note, labelled for what it is
  if (note) {
    L.push('## Why it sits here', '', `${esc(note)}`, '');
    L.push(`<Callout type="info">Authored note, from the \`NAV\` array in \`Sidebar.jsx\`.</Callout>`, '');
  }

  // --- a hub component serves many tabs; its facts are the hub's, not this
  // entry's, so say which route actually matched rather than implying the whole
  // call surface below belongs to this one page.
  if (route?.viaPattern) {
    L.push(
      `<Callout type="info">Served by the shared \`${route.component}\` component via the \`${route.viaPattern}\` route. Facts below describe that component, which renders several tabs.</Callout>`,
      '',
    );
  }

  // --- what the page can do, from its own call surface
  if (facts?.operations.length) {
    L.push('## What you can do here', '');
    const byGroup = new Map<string, typeof facts.operations>();
    for (const op of facts.operations) {
      const g = groupOf(op.verb);
      if (!byGroup.has(g)) byGroup.set(g, []);
      byGroup.get(g)!.push(op);
    }
    const used = GROUP_ORDER.filter((g) => byGroup.has(g));
    for (const g of used) {
      // One group means the heading says nothing the section above did not.
      if (used.length > 1) L.push(`### ${g}`, '');
      for (const op of byGroup.get(g)!) {
        // A page's own note wins; COMMON_NOTES is the fallback for operations
        // that mean the same thing wherever they appear.
        const note = curated?.notes?.[op.verb] ?? COMMON_NOTES[op.verb];
        L.push(note ? `- **${esc(op.verb)}** — ${esc(note)}` : `- ${esc(op.verb)}`);
      }
      L.push('');
    }
  }

  // A note keyed to an operation that no longer exists is a silent hole: the
  // explanation stops rendering and nothing says so. Collect it for the run's
  // report instead.
  if (curated?.notes) {
    const real = new Set(facts?.operations.map((o) => o.verb) ?? []);
    for (const key of Object.keys(curated.notes)) {
      if (!real.has(key)) orphanNotes.push(`${e.leaf.to ?? e.leaf.label}: note "${key}"`);
    }
  }
  if (curated?.tabs) {
    const realTabs = new Set(facts?.tabs ?? []);
    for (const key of Object.keys(curated.tabs)) {
      if (!realTabs.has(key)) orphanNotes.push(`${e.leaf.to ?? e.leaf.label}: tab "${key}"`);
    }
  }
  // Actions with no call of their own — see CuratedDescription.alsoOnPage.
  if (curated?.alsoOnPage && Object.keys(curated.alsoOnPage).length) {
    L.push('## Also on the page', '');
    for (const [label, text] of Object.entries(curated.alsoOnPage)) {
      L.push(`- **${esc(label)}** — ${esc(text)}`);
    }
    L.push(
      '',
      '<Callout type="info">These make no API call of their own, so they do not appear above: the list of operations is derived from the page’s call surface.</Callout>',
      '',
    );
  }

  if (facts?.unmapped.length) {
    L.push(
      `**Also calls:** ${facts.unmapped.map((u) => `\`${u}\``).join(' · ')} — listed verbatim because the name does not match a known verb.`,
      '',
    );
  }
  if (facts?.opens.length) {
    L.push(
      `**Opens:** ${facts.opens.map((o) => `\`${o}\``).join(' · ')} — some actions above are performed in ${facts.opens.length === 1 ? 'it' : 'these'}.`,
      '',
    );
  }
  // Tabs get a section of their own once they are described — a page with
  // fourteen of them is mostly ITS TABS, and listing the names on one line says
  // nothing about what any of them is for.
  const describedTabs = curated?.tabs && facts?.tabs.length ? curated.tabs : undefined;
  if (describedTabs && facts?.tabs.length) {
    L.push('## The tabs', '', `The page has ${facts.tabs.length}, in this order:`, '');
    for (const t of facts.tabs) {
      const d = describedTabs[t];
      L.push(d ? `- **${esc(t)}** — ${esc(d)}` : `- **${esc(t)}**`);
    }
    L.push('');
  }

  if ((facts?.tabs.length && !describedTabs) || facts?.columns.length) {
    L.push('## What the page shows', '');
    if (facts?.tabs.length && !describedTabs) {
      L.push(`**Tabs** — ${facts.tabs.map((t) => `\`${t}\``).join(' · ')}`, '');
    }
    if (facts?.columns.length) {
      L.push(`**Columns** — ${facts.columns.map((c) => `\`${c}\``).join(' · ')}`, '');
    }
  }

  // --- footer: what is still missing, then where the facts came from
  const prov: string[] = [];
  if (route?.component) prov.push(`component \`${route.component}\``);
  if (curated) prov.push(`description from \`${curated.from}\``);

  if (needsOverview || prov.length) {
    L.push('---', '');
    if (needsOverview) {
      L.push(
        '<small>A written overview of this page is still to come. Everything above is read from the controller source.</small>',
        '',
      );
    }
    if (prov.length) L.push(`<small>Read from: ${esc(prov.join('; '))}.</small>`, '');
  }

  // The page's own one-line summary, for the frontmatter description.
  //
  // That slot used to hold "Administration › Device Groups" — which is exactly
  // what the breadcrumb above the title now says, so the top of every nested
  // page read the same thing twice. The curated sentence says something the
  // breadcrumb cannot; where there is none, the page is better with no
  // description than with its own position repeated back to it.
  const first = curated ? /^[^]*?[.!?](?=\s|$)/.exec(curated.text.trim())?.[0] : undefined;
  return { md: L.join('\n'), grounded, summary: first ?? curated?.text.trim() };
}

async function main() {
  await requireController();

  const nav = await readNav();
  const notes = await navComments();
  const table = await readRouteTable();
  const routes = table.routes;
  const navTargets = new Set<string>();
  for (const s of nav) {
    for (const i of s.items) {
      if (i.to) navTargets.add(i.to);
      for (const k of i.children ?? []) if (k.to) navTargets.add(k.to);
    }
  }

  await mkdir(OUT, { recursive: true });

  const sectionDirs: string[] = [];
  const rootOrder: string[] = [];
  const topLevel: string[] = [];
  // Collected as we go, so the handbook's front page is the menu — not a second
  // list of sections that has to be remembered when the console gains one.
  const topLinks: IndexLink[] = [];
  const toc: { section: string; links: IndexLink[] }[] = [];
  let total = 0;
  let grounded = 0;
  const gaps: string[] = [];

  for (const section of nav) {
    // `section: null` is NOT a group — it is an ungrouped entry that renders at
    // the sidebar's top level, and there are two of them (Dashboard, Firmware).
    // Folding both into a synthetic "Overview" folder collided them: the second
    // overwrote the first's meta.json and then deleted its page as stale.
    if (section.section === null) {
      for (const item of section.items) {
        const r = item.to ? table.match(item.to) : undefined;
        const facts = r?.file ? await factsForFile(r.file) : undefined;
        const body = entryBody(
          { section: null, leaf: item },
          r, facts, notes.get(item.label),
          item.to ? table.permSentence(item.to, navTargets.has(item.to)) : 'Not a routed entry.',
        );
        const s = slug(item.label);
        // Top-level entries are written here rather than in the section loop
        // below, so the extras hook has to be applied in both places — Firmware
        // is top-level, and its section was silently dropped when it was not.
        await writeFile(
          path.join(OUT, `${s}.mdx`),
          `${frontmatter(item.label, item.label)}${body.md}\n${await extrasFor(item.to)}`,
        );
        rootOrder.push(s);
        topLevel.push(s);
        topLinks.push({ label: item.label, href: `${URL_BASE}/${s}`, path: item.to, guide: body.grounded });
        total++;
        if (body.grounded) grounded++; else gaps.push(item.to ?? item.label);
      }
      continue;
    }

    const label = section.section;
    const sslug = slug(label);
    const dir = path.join(OUT, sslug);
    await mkdir(dir, { recursive: true });

    const pageOrder: string[] = [];
    const links: IndexLink[] = [];

    for (const item of section.items) {
      // A disclosure becomes a folder; its children become the pages inside it.
      const kids = item.children ?? [];
      if (kids.length) {
        const gdir = path.join(dir, slug(item.label));
        await mkdir(gdir, { recursive: true });
        const kidOrder: string[] = [];

        for (const kid of kids) {
          const r = kid.to ? table.match(kid.to) : undefined;
          const facts = r?.file ? await factsForFile(r.file) : undefined;
          const body = entryBody(
            { section: label, parent: item.label, leaf: kid },
            r, facts, notes.get(kid.label),
            kid.to ? table.permSentence(kid.to, navTargets.has(kid.to)) : 'Not a routed entry.',
          );
          const fm = frontmatter(kid.label, `${label} › ${item.label} › ${kid.label}`);
          // Third of the three places a page is written — top level, a
          // disclosure's children, and a section's own leaves. The extras hook
          // has to be on all of them; VPN Servers is a disclosure child, and its
          // guide was silently dropped when this one was missed.
          await writeFile(
            path.join(gdir, `${slug(kid.label)}.mdx`),
            `${fm}${body.md}\n${await extrasFor(kid.to)}`,
          );
          kidOrder.push(slug(kid.label));
          total++;
          if (body.grounded) grounded++; else gaps.push(kid.to ?? kid.label);
        }

        // The disclosure itself is not a page in the console — it only opens.
        // So its index does not invent one. It carries the authored note that
        // explains why these entries were grouped, then the two facts the reader
        // is actually choosing on — where each child goes, and whether they may
        // open it — and finally each child's own one-line summary.
        //
        // Repeating path and permission here duplicates the child pages, which is
        // the point: without it, choosing between three entries means opening all
        // three. The duplication is generated from the same source on every run,
        // so it cannot drift from the page it summarises.
        const groupNote = notes.get(item.label);
        const idx: string[] = [frontmatter(item.label, `${label} › ${item.label}`)];
        if (groupNote) idx.push(esc(groupNote), '');
        idx.push(
          `\`${item.label}\` is a disclosure in the sidebar — it opens, it does not navigate. It covers:`,
          '',
        );
        idx.push('| Page | Path | Who can open it |', '| --- | --- | --- |');
        for (const k of kids) {
          const href = `${URL_BASE}/${sslug}/${slug(item.label)}/${slug(k.label)}`;
          const where = k.to
            ? `\`${k.to}\``
            : k.href
              ? `\`${k.href}\` (Django admin)`
              : '—';
          const perm = k.to
            ? table.permSentence(k.to, navTargets.has(k.to))
            : 'Not a routed entry.';
          idx.push(`| [${cell(k.label)}](${href}) | ${where} | ${cell(perm)} |`);
        }
        idx.push('');

        // First sentence of each child's own description — one line, not a copy
        // of the whole page.
        for (const k of kids) {
          const kt = k.to ? CURATED[k.to]?.text : undefined;
          const first = kt ? kt.split('\n')[0].split(/(?<=\.)\s/)[0].trim() : '';
          if (first) idx.push(`**${esc(k.label)}** — ${esc(first)}`, '');
        }
        if (groupNote) {
          idx.push(
            '',
            '<Callout type="info">The note above is authored, from the `NAV` array in `Sidebar.jsx`.</Callout>',
          );
        }
        await writeFile(path.join(gdir, 'index.mdx'), idx.join('\n') + '\n');
        await writeFile(
          path.join(gdir, 'meta.json'),
          // No 'index' in the list: listed, the group's overview showed up as
          // a child carrying the group's own name ("Monitoring › Monitoring").
          // Unlisted, it is what opens when the group itself is clicked —
          // which matches the controller, whose groups have no such entry.
          JSON.stringify({ title: item.label, pages: kidOrder }, null, 2),
        );
        pageOrder.push(slug(item.label));
        links.push({ label: item.label, href: `${URL_BASE}/${sslug}/${slug(item.label)}`, pages: kidOrder.length });
        continue;
      }

      // Integrations are read by customers' integrators: their pages are the
      // customer guide alone, without the extracted facts (endpoints, files,
      // permission codenames) every other page carries.
      const customer = integrationGuide(item.to);
      if (customer) {
        await writeFile(
          path.join(dir, `${slug(item.label)}.mdx`),
          `${frontmatter(item.label, INTEGRATION_SUMMARY[item.to!] ?? '')}${customer}\n`,
        );
        pageOrder.push(slug(item.label));
        links.push({ label: item.label, href: `${URL_BASE}/${sslug}/${slug(item.label)}`, path: item.to, guide: true });
        total++;
        grounded++;
        continue;
      }

      const r = item.to ? table.match(item.to) : undefined;
      const facts = r?.file ? await factsForFile(r.file) : undefined;
      const body = entryBody(
        { section: label, leaf: item },
        r, facts, notes.get(item.label),
        item.to ? table.permSentence(item.to, navTargets.has(item.to)) : 'Not a routed entry.',
      );
      await writeFile(
        path.join(dir, `${slug(item.label)}.mdx`),
        `${frontmatter(item.label, body.summary ?? '')}${body.md}\n${await extrasFor(item.to)}`,
      );
      pageOrder.push(slug(item.label));
      links.push({ label: item.label, href: `${URL_BASE}/${sslug}/${slug(item.label)}`, path: item.to, guide: body.grounded });
      total++;
      if (body.grounded) grounded++; else gaps.push(item.to ?? item.label);
    }

    // Terraform is not a screen, so the sidebar cannot place it; it belongs with
    // the other integrations. The section also gets a landing page (index.mdx,
    // unlisted: it opens when the section itself is clicked).
    if (label === 'Integrations') {
      await writeFile(
        path.join(dir, 'terraform.mdx'),
        `${frontmatter('Terraform', INTEGRATION_SUMMARY.terraform)}${terraformGuide()}\n`,
      );
      pageOrder.push('terraform');
      links.push({ label: 'Terraform', href: `${URL_BASE}/${sslug}/terraform`, guide: true });
      const overview = links.map((l) => ({
        label: l.label,
        href: l.href,
        key: l.path ?? slug(l.label),
      }));
      await writeFile(
        path.join(dir, 'index.mdx'),
        `${frontmatter('Integrations', 'Connect the controller to your own systems.')}${integrationsOverview(overview)}`,
      );
    }

    // Drop pages this section no longer has an entry for. A renamed entry writes
    // a new page and leaves the old one behind, still served and now wrong.
    const owned = new Set(pageOrder);
    for (const f of await readdir(dir)) {
      const base = f.replace(/\.mdx$/, '');
      if (f.endsWith('.mdx') && !owned.has(base) && base !== 'index') {
        await rm(path.join(dir, f), { force: true });
        console.log(`  removed stale page: ${sslug}/${f}`);
      }
    }

    await writeFile(
      path.join(dir, 'meta.json'),
      JSON.stringify({ title: label, pages: pageOrder }, null, 2),
    );
    sectionDirs.push(sslug);
    rootOrder.push(sslug);
    toc.push({ section: label, links });
  }

  await emitIndex(topLinks, toc, gaps.length, total);
  // Registration has no screen of its own, so it gets a page of its own rather
  // than a paragraph on Devices, which assumes it has already happened.
  const registration = await registrationGuide();
  if (registration) {
    await writeFile(
      path.join(OUT, 'registering-a-device.mdx'),
      `${frontmatter('Registering a device', 'How a device gets into the controller.')}${registration}`,
    );
    total++;
    grounded++;
  }

  // The order the first four things have to be made in. No page that documents
  // one of them can say it, because each only knows about itself.
  const onboarding = await onboardingGuide();
  if (onboarding) {
    await writeFile(
      path.join(OUT, 'setting-up-a-site.mdx'),
      `${frontmatter('Setting up a site', 'Organization, VPN server, template, device — in the order they have to be made.')}${onboarding}`,
    );
    total++;
    grounded++;
  }

  const detail = await emitDeviceDetail(table);
  const cpe = await emitCpe();
  total += detail + cpe;
  grounded += detail + cpe;

  const orphans = await emitOrphans(table);
  total += orphans.total;
  grounded += orphans.grounded;
  gaps.push(...orphans.gaps);

  await copyAuthoredPages();
  await removeOrphanSections(sectionDirs);
  await removeStaleTopLevel(topLevel);
  await writeRootMeta(rootOrder);

  console.log(
    `console reference: ${sectionDirs.length} sections, ${total} pages ` +
      `(${grounded} grounded, ${gaps.length} gaps)`,
  );
  for (const f of unmatchedCpeShots()) console.warn(`  ! ${f} is on disk but matched no step or screenshot entry`);
  if (orphanNotes.length) {
    console.warn(
      `\n  ${orphanNotes.length} note(s) in console-descriptions.ts no longer match an operation —\n` +
        orphanNotes.map((o) => `    ${o}`).join('\n') +
        `\n  The verb was renamed or the call removed. Fix the key or drop the note.\n`,
    );
  }
  // MDX reads `{` as an expression, so text lifted from a component that still
  // carries one stops being text. The build does catch it — with
  // "Could not parse expression with acorn", several steps from the cause — so
  // this says it here instead, naming the page and the line.
  const unsafe: { page: string; line: string }[] = [];
  for (const file of await walkMdx(OUT)) {
    // The API reference is generated by fumadocs-openapi, which writes real
    // components with real expressions. Only this generator's own pages are
    // expected to be free of them.
    if (file.includes(`${path.sep}api${path.sep}`)) continue;
    const { readFile: rf } = await import('node:fs/promises');
    for (const line of unescapedMdx(await rf(file, 'utf8'))) {
      unsafe.push({ page: path.relative(OUT, file), line });
    }
  }
  if (unsafe.length) {
    console.log(`\n  ${unsafe.length} line(s) carry an unescaped brace — MDX will read these as code:`);
    for (const u of unsafe.slice(0, 10)) console.log(`    ${u.page}: ${u.line}`);
    if (unsafe.length > 10) console.log(`    …and ${unsafe.length - 10} more`);
    console.log('');
  }

  if (gaps.length) {
    console.log(`\n  ${gaps.length} page(s) still need a description in scripts/console-descriptions.ts:`);
    for (const g of gaps) console.log(`    ${g}`);
    console.log('');
  }
}

/**
 * Page-specific sections that come from somewhere the facts extractor cannot see.
 *
 * The extractor reads a page's own component and the API calls it makes. Some
 * pages are governed by rules that live in the BACKEND instead, and are invisible
 * to it — the report catalogue is decided in `controller_reports/catalog.py`, not
 * in `ReportsHub.jsx`.
 *
 * Generated rather than written into a description, deliberately. A description
 * is pinned to the frontend files it was read from, so backend rules copied into
 * one would drift with nothing to notice. Read on every run, they cannot.
 */
async function extrasFor(route: string | undefined): Promise<string> {
  // The catalogue section is generated; the task guide (reports-notes.ts) follows it.
  if (route === '/reports') return `${await reportExtras()}${await adminGuide(route)}`;
  if (route === '/firmware') return firmwareExtras();
  if (route === '/vpn') return vpnGuide();
  if (route === '/templates') return templatesGuide();
  if (route === '/config-compare') return configCompareGuide();
  if (route === '/devices') return devicesGuide();
  // Administration: fields read from each form, guidance from admin-notes.ts.
  const admin = route
    ? (await adminGuide(route)) || (await ipamGuide(route)) || (await topologyGuide(route))
      || (await settingsGuide(route))
    : '';
  if (admin) return admin;
  // Policy Engine protocols share one form, one save path and one verification
  // route, so they share one guide, filled from each protocol's own field table.
  const policy = /^\/policy-engine\/([a-z0-9-]+)$/.exec(route ?? '');
  if (policy) return policyGuide(policy[1]);
  return '';
}

async function reportExtras(): Promise<string> {
  const c = await readReportCatalog();
  if (!c) return '';

  const L: string[] = ['', '## How the catalogue is put together', ''];
  L.push(
    'The reports themselves are database rows — migrations seed them and an operator can add, rename or remove one — so they are not listed here. What decides how they are presented does not vary, and is read from `controller_reports/catalog.py`.',
    '',
    '### Which category a report lands in',
    '',
    'Taken from the report\u2019s slug: the first keyword below that appears in it wins. The order is the rule, not a presentation choice \u2014 `wan_uplink` has to be tried before `wan`. A slug matching nothing falls to Other.',
    '',
    '| Category | Shown as | Keywords, in match order |',
    '| --- | --- | --- |',
  );
  for (const k of c.categories) {
    L.push(`| \`${cell(k.key)}\` | ${cell(k.label)} | ${k.keywords.map((w) => `\`${w}\``).join(', ')} |`);
  }
  if (c.unreachable.length) {
    L.push(
      '',
      `<Callout type="warn">\`${c.unreachable.join('`, `')}\` ${c.unreachable.length === 1 ? 'is a chip the catalogue offers' : 'are chips the catalogue offers'} that no keyword selects, so ${c.unreachable.length === 1 ? 'it can never match a report' : 'they can never match a report'}. The file notes the opposite direction \u2014 that a category cannot be left unfilterable \u2014 but not this one.</Callout>`,
    );
  }

  if (c.hideSlugs.length) {
    L.push('', '### Reports no listing shows', '', esc(c.hideNote), '');
    L.push(c.hideSlugs.map((x) => `\`${x}\``).join(' \u00b7 '), '');
    if (c.hideTitles.length) {
      L.push(`Matched by title as well as slug: ${c.hideTitles.map((x) => `\u201c${x}\u201d`).join(', ')}.`, '');
    }
  }

  if (c.noCustomize.length) {
    L.push('### Visible, but not offered in Customize', '', esc(c.noCustomizeNote), '');
    L.push(c.noCustomize.map((x) => `\`${x}\``).join(' \u00b7 '), '');
  }

  if (c.accessNote) {
    L.push('### Who can see a report', '', esc(c.accessNote), '');
  }

  L.push(
    '---',
    '',
    '<small>Read from: `controller_reports/catalog.py` \u2014 its `SLUG_CATEGORY_MAP`, `CATEGORY_ORDER`, `CATEGORY_LABELS`, `HIDE_SLUGS`, `HIDE_TITLES`, `HIDDEN_FROM_CUSTOMIZE` and the docstring of `visible_templates`.</small>',
    '',
  );
  return L.join('\n');
}

/**
 * How an upgrade runs — the part of firmware that is not on the firmware page.
 *
 * The screen lists builds, categories and batches. What an operator needs is the
 * flags a flash is sent with, what each status means, and what the router
 * reports back — and three of those four sources are Django, which the facts
 * extractor never reads.
 */
/**
 * Firmware screenshots. The guide above them is read from source; these are
 * not, so they are declared here and shown only once the file is on disk.
 */
const FIRMWARE_SHOTS: Shot[] = [
  {
    file: 'build-new.png', alt: 'A new build before saving', step: 'Add the build',
    what: 'A build before saving — **Category**, **Version**, **Upgrade type**, **OS identifier** and **Changelog**. The **Firmware images** panel says “Save the build first”, and the button reads **Create build & add images**: this is the half of the form that exists before the build does.',
  },
  {
    file: 'build-images.png', alt: 'The same build after saving, with its image list', step: 'Upload one image per board type',
    what: 'The same build after saving — its image list with download and delete, and the upload row: **Choose file**, the board type (**Auto-detect type** by default) and **Upload image**. **Mass upgrade** is at the top right. None of this existed a moment ago, which is why the form is two steps.',
  },
  {
    file: 'mass-upgrade.png', alt: 'The mass upgrade dry run', step: 'Read the dry run before committing',
    what: '**Mass upgrade** opened on a build. The dry run counts devices on older firmware and matching devices with no firmware record at all, before **Upgrade N matching** or **Upgrade all** — the second number is the one worth reading twice.',
  },
  {
    file: 'device-upgrade.png', alt: 'A single device’s Firmware tab', step: 'Or upgrade a single device',
    what: 'One device’s **Firmware** tab. The image list shows only images for its board type and organization, with **Force re-install**, **Flash even if the backup fails**, an optional schedule, and the upgrade history below.',
  },
  {
    file: 'builds.png', alt: 'The Builds tab',
    what: 'The **Builds** tab. Each row is one firmware version for one category, with the **OS identifier** that decides which hardware it will be offered to — the row reading a dash there is the one that will not auto-match anything.',
  },
  {
    file: 'categories.png', alt: 'The Categories tab',
    what: 'The **Categories** tab. **Shared** means every organization can use it; the **Devices** count is the scope, and a category reading “all” is one with no device restriction rather than one with none attached.',
  },
  {
    file: 'form-build.png', alt: 'The New build form',
    what: 'Creating a build. **Category** and **Version** are required, and the **Firmware images** panel says “Save the build first” — images attach to a saved build, so this is a two-step form whether or not you expected one.',
  },
  {
    file: 'form-category.png', alt: 'The New category form',
    what: 'Creating a category. **Scope** is a checkbox per device and is optional: left empty a mass upgrade targets **all** devices in the category, so ticking nothing is the widest setting rather than the narrowest.',
  },
  {
    file: 'mass-upgrades.png', alt: 'The Mass upgrades tab',
    what: 'The **Mass upgrades** tab — one row per batch, with its build, category, status and start time. Open a row to see how far each device got.',
  },
];

async function firmwareExtras(): Promise<string> {
  const f = await readFirmwareFacts();
  const figures = await stepFigures('firmware', '', FIRMWARE_SHOTS,
    (m) => console.log(`  firmware: ${m}`));
  /** The picture for a step, if one was captured for it. */
  const fig = (title: string) => figures.get(title) ?? [];
  if (!f) return '';
  const L: string[] = [];

  // ---- the three things people actually come here to do, in the order they
  // have to happen: a build needs a category, and a mass upgrade needs a build.
  L.push('', '## Rolling out firmware', '');
  if (f.buildAbout) L.push(cell(f.buildAbout), '');
  L.push(
    'Three things, and they nest: a **category** groups builds, a **build** is one version within a category, and an **image** is the file for one board type. Nothing can be flashed until all three exist.',
    '',
  );

  L.push('### 1. Create a category', '', '<Steps>', '');
  L.push(
    '<Step>', '', '### Open Categories', '',
    'On **Firmware**, choose the **Categories** tab, then add one.', '',
    '</Step>', '',
    '<Step>', '', '### Name it and set its scope', '',
    f.categoryFields.length
      ? `The form asks for ${f.categoryFields.map((x) => `**${cell(x.label)}**`).join(', ')}.`
      : 'Give it a name.',
    '',
  );
  for (const h of f.categoryFields.flatMap((x) => x.hints.map((y) => y.text))) {
    L.push(`- ${cell(h)}`);
  }
  L.push('', '</Step>', '', '</Steps>', '');

  L.push('### 2. Create a build and upload its images', '', '<Steps>', '');
  L.push(
    '<Step>', '', '### Add the build', '',
    `On **Firmware › Builds**, choose **Add build**.` +
      (f.buildFields.length
        ? ` It asks for ${f.buildFields.map((x) => `**${cell(x.label)}**`).join(', ')}.`
        : ''),
    '',
  );
  for (const h of f.buildFields.flatMap((x) => x.hints.map((y) => y.text))) {
    if (/auto-recognise/i.test(h)) L.push(`The **OS identifier** matters beyond this form: ${cell(h.charAt(0).toLowerCase() + h.slice(1))}`, '');
  }
  L.push(
    ...fig('Add the build'),
    '</Step>', '',
    '<Step>', '', '### Upload one image per board type', '',
    'Images are added after the build is saved, not while creating it. Each image carries the board types it fits, which is what stops it being offered to hardware it does not suit — pick the board, or let it be detected from the file name.',
    '',
    ...fig('Upload one image per board type'),
    '</Step>', '', '</Steps>', '',
  );

  L.push('### 3. Upgrade the fleet, or one device', '', '<Steps>', '');
  L.push(
    '<Step>', '', '### Open the build and choose Mass upgrade', '',
    'Mass upgrade starts from a **build**, not from a list of devices. Open the build you want everything on.',
    '',
    '</Step>', '',
    '<Step>', '', '### Read the dry run before committing', '',
    'Nothing is flashed yet. The controller counts who would be affected, in two groups:',
    '',
  );
  if (f.massCounts.length) {
    L.push('| Group | What it means |', '| --- | --- |');
    const why = [
      'Devices already running an older build in this category. These are the ones a mass upgrade is for.',
      'Devices whose board type matches one of the images but which have no firmware record yet. Included only if you choose to.',
    ];
    f.massCounts.forEach((c, i) => L.push(`| ${cell(c)} | ${why[i] ?? ''} |`));
    L.push('');
  }
  L.push(
    'That gives you two choices: upgrade only the matching devices, or upgrade all of them including the ones with no firmware record. Both counts are shown on the buttons, so you can see the blast radius before choosing.',
    '',
    ...fig('Read the dry run before committing'),
    '</Step>', '',
    '<Step>', '', '### Watch it run', '',
    f.massNote ? cell(f.massNote) : 'Each device is flashed and reboots.',
    '',
    `The batch appears under **Firmware › Mass upgrades** with a status per device.`,
    '',
    '</Step>', '',
    '<Step>', '', '### Or upgrade a single device', '',
    `For one device, skip all of this: open it from **Network › Devices** and use its **Firmware** tab. Same images, same flags, one device.`,
    '',
    ...fig('Or upgrade a single device'),
    '</Step>', '', '</Steps>', '',
  );

  L.push(
    '<Callout type="warn">A mass upgrade is scoped by **category**, not by a selection. Every device running an older build in that category is in range — which is what makes categories worth setting up carefully before the first rollout.</Callout>',
    '',
  );

  L.push('', '## How an upgrade runs', '');

  L.push(
    'Every controller-driven flash goes through one entry point \u2014 a single device, a mass upgrade, a scheduled one, the Django admin form and the REST API all arrive there. That entry point takes a configuration backup of the device first and decides from its outcome whether the flash may proceed at all, so a device whose config could not be captured is not reflashed.',
    '',
    'The image itself is written by `sysupgrade` on the router, and the controller passes it the flags below.',
    '',
  );

  if (f.flags.length) {
    L.push('### Upgrade options', '', '| Flag | Default | What it does |', '| --- | --- | --- |');
    for (const x of f.flags) {
      L.push(
        // The upgrader's own label for `-F` already ends in "dangerous", so the
        // note is added only when the label does not say so itself.
        `| \`${x.flag}\` | ${x.on ? '**on**' : 'off'} | ${cell(x.label)}` +
          `${x.danger && !/danger/i.test(x.label) ? ' \u2014 the upgrader marks this one dangerous' : ''} |`,
      );
    }
    const on = f.flags.filter((x) => x.on).map((x) => `\`${x.flag}\``);
    L.push(
      '',
      on.length
        ? `Only ${on.join(', ')} ${on.length === 1 ? 'is' : 'are'} on by default \u2014 keeping \`/etc/\` is what the daemon itself does, so the safe case needs no decision.`
        : 'None is on by default.',
      '',
    );
  }

  if (f.deviceStatuses.length || f.batchStatuses.length) {
    L.push('### What a status means', '');
    if (f.deviceStatuses.length) {
      L.push('One device\u2019s upgrade:', '', '| Status | Reads as |', '| --- | --- |');
      for (const x of f.deviceStatuses) L.push(`| \`${x.value}\` | ${cell(x.label)} |`);
      L.push('');
    }
    if (f.batchStatuses.length) {
      L.push('A mass upgrade, over the whole batch:', '', '| Status | Reads as |', '| --- | --- |');
      for (const x of f.batchStatuses) L.push(`| \`${x.value}\` | ${cell(x.label)} |`);
      L.push(
        '',
        'A batch has no `aborted`: it finishes either way, and `failed` means some of its devices did not \u2014 not that the batch stopped.',
        '',
      );
    }
  }

  if (f.events.length) {
    L.push(
      '### What the router reports, and what it raises',
      '',
      'The router keeps its own upgrade audit trail and the controller pulls it per device. These events raise an alert; the rest are recorded without one.',
      '',
      '| Event | Severity | Alert |',
      '| --- | --- | --- |',
    );
    for (const e of f.events) {
      L.push(`| \`${e.event}\` | ${cell(e.severity)} | ${cell(f.signalLabels[e.signal] ?? e.signal)} |`);
    }
    L.push('');
  }

  if (f.successEvents.length || f.failedEvents.length) {
    L.push(
      '### What the firmware log counts as an outcome',
      '',
      'The log mixes availability checks, mid-flight progress and terminal results. Its Outcome filter is these sets:',
      '',
      '| Filter | Events |',
      '| --- | --- |',
      `| Success | ${f.successEvents.map((x) => `\`${x}\``).join(', ')} |`,
      `| Failed | ${f.failedEvents.map((x) => `\`${x}\``).join(', ')} |`,
    );
    if (f.checkEvents.length) {
      L.push(`| Checks | ${f.checkEvents.map((x) => `\`${x}\``).join(', ')} |`);
    }
    L.push('');
    const rolled = f.events.find((e) => e.event === 'upgrade_auto_rolled_back');
    if (rolled && !f.failedEvents.includes('upgrade_auto_rolled_back')) {
      L.push(
        `<Callout type="info">\`upgrade_auto_rolled_back\` raises an alert but is **not** counted as a failure in the log. A device that reverted itself after a bad flash has already reported the failure that caused it, and the log was asked for clean success and failed rows rather than both halves of the same event.</Callout>`,
        '',
      );
    }
    if (f.checkEvents.length) {
      L.push(
        `The \`system_update_check_*\` events fire every few seconds and are not upgrades, so the log hides them unless asked for.`,
        '',
      );
    }
  }

  if (f.firstPullGuard) {
    L.push(
      `A device\u2019s first pull is also guarded: an event more than ${Math.round(f.firstPullGuard / 60)} minutes older than the sync that found it raises nothing, so onboarding a router does not deliver its whole history as alerts.`,
      '',
    );
  }

  L.push(...(await shotSection('firmware', '', FIRMWARE_SHOTS,
    (m) => console.log(`  firmware: ${m}`), '##')));

  L.push(
    '---',
    '',
    '<small>Read from: `UPGRADE_FLAGS` in `DeviceFirmwarePanel.jsx`; `STATUS_CHOICES` on `AbstractUpgradeOperation` and `AbstractBatchUpgradeOperation`; `EVENT_TO_SIGNAL_NAME`, the outcome frozensets and `FIRST_PULL_GUARD_SECONDS` in `nexapp_firmware/constants.py`; `SIGNAL_CHOICES` in `nexapp_firmware/models.py`.</small>',
    '',
  );
  return L.join('\n');
}

/**
 * The handbook's front page, built from the same menu everything else is.
 *
 * Hand-keeping it would be one more thing to forget when the console gains a
 * section — the failure this whole generator exists to remove.
 */
/**
 * One card on the front page.
 *
 * `path` is the route the console itself uses. It is the reason a card beats a
 * bullet here: a reader looking at `/policy-engine/qos` can match the card
 * without knowing we call it Adaptive QoS.
 */
interface IndexLink {
  label: string;
  href: string;
  /** The console route, where the entry has one. */
  path?: string;
  /** Set on a folder, so it does not read as an empty page. */
  pages?: number;
  /** Whether the page carries a written overview, not just read facts. */
  guide?: boolean;
}

/**
 * The controller version this handbook describes.
 *
 * Read from the controller's own package.json so it cannot drift: a version
 * typed into the generator would keep claiming 2.0.0.0 long after the console
 * had moved on, and nothing would report it.
 */
async function controllerVersion(): Promise<string | undefined> {
  const raw = await readFile(path.join(CONTROLLER, 'frontend', 'package.json'), 'utf8').catch(() => '');
  if (!raw) return undefined;
  try {
    const pkg = JSON.parse(raw) as { controllerVersion?: string; version?: string };
    return pkg.controllerVersion ?? pkg.version;
  } catch {
    return undefined;
  }
}

/**
 * The built manual, if there is one.
 *
 * Read off disk rather than assumed: the button is only offered when the file
 * is actually there, and it states the size and page count from the file
 * itself so the figures cannot drift from what downloads.
 */
async function manual(): Promise<{ href: string; pages: number; size: string } | undefined> {
  const rel = 'nexapp-controller-handbook.pdf';
  const file = path.join(APP_ROOT, 'public', rel);
  const buf = await readFile(file).catch(() => undefined);
  if (!buf) return undefined;
  // The page tree's /Count, which is written uncompressed in the trailer area
  // even when the page objects themselves are in object streams.
  const counts = [...buf.toString('latin1').matchAll(/\/Count\s+(\d+)/g)].map((m) => Number(m[1]));
  const pages = counts.length ? Math.max(...counts) : 0;
  return { href: `/${rel}`, pages, size: `${(buf.length / 1024 / 1024).toFixed(1)} MB` };
}

/** How many screenshots the handbook carries, counted rather than claimed. */
async function countShots(): Promise<number> {
  const root = path.join(APP_ROOT, 'public', 'img');
  let n = 0;
  const walk = async (d: string): Promise<void> => {
    for (const e of await readdir(d, { withFileTypes: true }).catch(() => [])) {
      if (e.isDirectory()) await walk(path.join(d, e.name));
      else if (e.name.endsWith('.png')) n++;
    }
  };
  await walk(root);
  return n;
}

async function emitIndex(
  topLinks: IndexLink[],
  toc: { section: string; links: IndexLink[] }[],
  gaps: number,
  total: number,
): Promise<void> {
  /** An attribute whose value may carry quotes or an ampersand. */
  const attr = (v: string) => JSON.stringify(v);
  const card = (l: IndexLink) =>
    `  <DocCard title=${attr(l.label)} href=${attr(l.href)}` +
    (l.path ? ` path=${attr(l.path)}` : '') +
    (l.pages ? ` pages={${l.pages}}` : '') +
    (l.guide ? ' guide' : '') +
    ' />';

  const shots = await countShots();
  const version = await controllerVersion();
  const pdf = await manual();
  const title = 'Nexapp Controller handbook';
  const desc = 'Every page in the console: what it is for, who can open it, and what is on it.';
  const L = [
    frontmatter(title, desc),
    ...(version
      ? [
          `<DocHero title=${attr(title)} description=${attr(desc)} version=${attr(version)} versions={[${attr(version)}]}` +
            (pdf ? ` pdf={{ href: ${attr(pdf.href)}, pages: ${pdf.pages}, size: ${attr(pdf.size)} }}` : '') +
            ' />',
          '',
        ]
      : []),
    'Every page below is generated from the controller source — the sidebar it mirrors,',
    'the route table, the permission map, and the API calls each page makes.',
    '',
    '<DocStats items={[',
    `  ['console screens', '${total}'],`,
    `  ['of them with a task guide', '${total - gaps}'],`,
    `  ['screenshots', '${shots}'],`,
    `  ['sections', '${toc.filter((t) => t.links.length).length}'],`,
    ']} />',
    '',
    '<DocLookup placeholder="Search the handbook — a screen name, a route, a field" />',
    '',
  ];

  if (topLinks.length) {
    L.push('## Start here', '', '<DocGrid>');
    for (const t of topLinks) L.push(card(t));
    L.push('</DocGrid>', '');
  }

  for (const { section, links } of toc) {
    if (!links.length) continue;
    L.push(`## ${section}`, '', '<DocGrid>');
    for (const l of links) L.push(card(l));
    L.push('</DocGrid>', '');
  }

  await writeFile(path.join(OUT, 'index.mdx'), L.join('\n'));
}

function frontmatter(title: string, description: string): string {
  // Quoted, because a title containing ':' ("TACACS+: servers") is invalid YAML
  // unquoted and would fail the MDX parse at build time rather than here.
  return ['---', `title: ${JSON.stringify(title)}`, `description: ${JSON.stringify(description)}`, '---', '', ''].join('\n');
}

/**
 * The device detail page — the deepest surface in the console and the one with
 * its own tab bar. TABS is a plain literal in DeviceDetail.jsx, so unlike the
 * SDWAN Lite equivalent this needs no browser to enumerate correctly.
 */
/**
 * Screens the sidebar never points at.
 *
 * `NAV` is this generator's map of the console, so a page reached only by a
 * button on another page is invisible to it. Six were, and the handbook
 * described a console that did not have them.
 *
 * The list is written out because nothing in the source enumerates it — a route
 * being absent from `NAV` is the only thing these have in common. Everything
 * ABOUT them is still read: the label and the placement are the app's own, from
 * the `TITLES` map in `layouts/AppLayout.jsx`, which names each route and gives
 * the breadcrumb it sits under.
 *
 * `/reports/custom/:id` is deliberately not here. It renders the same component
 * in custom mode, so it is described on the Report page rather than given a
 * second page saying the same things.
 */
const ORPHANS: {
  to: string;
  label: string;
  /** Folder under content/controller, from the route's crumbs in AppLayout. */
  dir: string;
  crumbs: string;
  /** The page it is placed after in that folder's meta.json. */
  after: string;
  /**
   * Leave it out of the sidebar. The controller reaches it from inside its
   * parent page, not from the menu, so listing it promoted a sub-page to a
   * sibling; the parent page's guide links to it instead.
   */
  hidden?: boolean;
}[] = [
  { to: '/devices/map', label: 'Fleet map', dir: 'network', crumbs: 'Network › Devices › Map', after: 'device-detail' },
  { to: '/devices/:id/sdlan', label: 'SDLAN Access', dir: 'network', crumbs: 'Network › Devices › SDLAN Access', after: 'fleet-map' },
  { to: '/device-groups/tree', label: 'Device group tree', dir: 'administration', crumbs: 'Administration › Device Groups › Tree', after: 'device-groups' },
  { to: '/network-topology/topologies/:id/graph', label: 'Topology graph', dir: 'network-topology', crumbs: 'Network Topology › Topologies › Graph', after: 'topologies' },
  { to: '/monitoring/metrics/recover', label: 'Recover deleted metrics', dir: 'intelligence/monitoring', crumbs: 'Intelligence › Monitoring › Metrics › Recover', after: 'metrics', hidden: true },
  { to: '/reports/:slug', label: 'Report', dir: 'reports-logs', crumbs: 'Reports & Logs › Reports › one report', after: 'reports' },
];

/** Put `page` after `after` in a folder's meta.json, without disturbing the rest. */
async function placeInMeta(dir: string, page: string, after: string): Promise<void> {
  const metaPath = path.join(dir, 'meta.json');
  if (!(await exists(metaPath))) return;
  const { readFile: rf } = await import('node:fs/promises');
  const meta = JSON.parse(await rf(metaPath, 'utf8')) as { pages: string[] };
  if (meta.pages.includes(page)) return;
  const at = meta.pages.indexOf(after);
  meta.pages.splice(at < 0 ? meta.pages.length : at + 1, 0, page);
  await writeFile(metaPath, JSON.stringify(meta, null, 2));
}

async function emitOrphans(table: RouteTable): Promise<{ total: number; grounded: number; gaps: string[] }> {
  let total = 0;
  let grounded = 0;
  const gaps: string[] = [];

  for (const o of ORPHANS) {
    const r = table.match(o.to);
    if (!r?.file) {
      // The route is gone from App.jsx. Say so rather than quietly emitting
      // nothing — a screen that has been removed should be removed here too.
      gaps.push(`${o.to} (no longer in App.jsx)`);
      continue;
    }
    const facts = await factsForFile(r.file);
    const body = entryBody(
      { section: o.crumbs, leaf: { label: o.label, to: o.to } },
      r,
      facts,
      undefined,
      // Not a menu entry: `ROUTE_PERM` does not govern it, and permSentence
      // says exactly that when told the route is not a nav target.
      table.permSentence(o.to, false),
    );

    const dir = path.join(OUT, ...o.dir.split('/'));
    await mkdir(dir, { recursive: true });
    await writeFile(
      path.join(dir, `${slug(o.label)}.mdx`),
      `${frontmatter(o.label, o.crumbs)}${body.md}\n${await extrasFor(o.to)}`,
    );
    if (!o.hidden) await placeInMeta(dir, slug(o.label), o.after);

    total++;
    if (body.grounded) grounded++;
    else gaps.push(o.to);
  }
  return { total, grounded, gaps };
}

async function emitDeviceDetail(table: RouteTable): Promise<number> {
  const r = table.match('/devices/:id');
  if (!r?.file) return 0;
  const facts = await factsForFile(r.file);
  if (!facts?.tabs.length) return 0;

  // Rendered through entryBody like every other page rather than by a private
  // emitter: it was the one page that missed the cards, the grouped operations
  // and the curated notes, purely because it had grown its own code path.
  const body = entryBody(
    { section: 'Network', leaf: { label: 'Device detail', to: '/devices/:id' } },
    r,
    facts,
    undefined,
    // Not a menu entry — it is reached by opening a row.
    table.permSentence('/devices/:id', false),
  );

  // --- what each tab actually puts on screen.
  //
  // The tab list above says what each tab is FOR in a sentence. That left the
  // largest page in the console describing fourteen tabs without naming a single
  // thing any of them shows, while the page itself shows dozens.
  //
  // The readings are listed; the values are not. `8.2 GB` and `4d 17h 51m` come
  // from the device's own check-in, so writing one down freezes a snapshot that
  // is wrong by the next one — the failure this generator exists to avoid.
  // The Status tab's own guide: what it shows, how fresh it is, and why it
  // looks different on different devices. Its own module because it is shaped
  // for a read-only view rather than forced into the shape a form gets.
  const statusGuide = await statusTabGuide();
  const trafficSection = await trafficGuide();
  const everyTab = await tabsGuide();
  const checksSection = await checksGuide();
  // The other tabs that change something. Checks keeps its own module:
  // it was written first, and its prose is tailored in a way the generic
  // renderer would flatten.
  const panelSections = await panelGuides([
    'alerts', 'configuration', 'firmware', 'credentials', 'diagnostics', 'map',
  ]);

  const dir = path.join(OUT, 'network');
  await mkdir(dir, { recursive: true });
  await writeFile(
    path.join(dir, 'device-detail.mdx'),
    `${frontmatter('Device detail', 'Network › Devices › a single device — every tab on the page.')}` +
      `${body.md}\n${await deviceDetailGuide()}\n${statusGuide}\n${trafficSection}\n${checksSection}\n${panelSections}\n${everyTab}\n`,
  );

  // Keep it beside Devices in the section order rather than letting it sort away.
  const metaPath = path.join(dir, 'meta.json');
  if (await exists(metaPath)) {
    const { readFile: rf } = await import('node:fs/promises');
    const meta = JSON.parse(await rf(metaPath, 'utf8'));
    if (!meta.pages.includes('device-detail')) {
      const at = meta.pages.indexOf('devices');
      meta.pages.splice(at < 0 ? meta.pages.length : at + 1, 0, 'device-detail');
      await writeFile(metaPath, JSON.stringify(meta, null, 2));
    }
  }
  return 1;
}

/**
 * The CPE tab's own navigation — the largest surface in the console and the only
 * one the sidebar never reaches, because it sits two levels down: Devices → a
 * device → the CPE tab.
 *
 * The shape of what is emitted is the point: a folder per section and a page per
 * screen, in the order `CPE_MENU` lists them, so the handbook's sidebar is the
 * router's own sidebar. Seven pages each holding its section's screens as
 * headings read fine as a catalogue but did not line up with the thing being
 * documented — an operator looking at *Policy Engine › BGP* in the console had
 * to find a heading part-way down a page here.
 */
async function emitCpe(): Promise<number> {
  const menu = await readCpeMenu();
  const apply = await readCpeApplyFacts();
  const all = menu.flatMap((s) => s.pages);
  const withCalls = all.filter((p) => p.calls.length);
  const methods = withCalls.reduce((n, p) => n + p.calls.length, 0);
  // Call sites whose method is computed rather than written down. Counted, not
  // guessed: a page that has them is not fully described, and saying so is the
  // difference between a gap and a silent omission.
  const dynamic = all.reduce((n, p) => n + p.dynamicCalls, 0);

  const dir = path.join(OUT, 'network', 'cpe');
  // Rebuilt from scratch, not written over: earlier runs put each section in a
  // flat `<section>.mdx`, and a folder and a flat page of the same name are two
  // routes for one thing. Removing the tree is also what keeps a section
  // deleted upstream from lingering here.
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });

  // An earlier run emitted the whole tab as a single flat page.
  await rm(path.join(OUT, 'network', 'cpe-pages.mdx'), { force: true });

  // ---- index
  const idx = [
    frontmatter('CPE', 'Network \u203a Devices \u203a a device \u203a the CPE tab \u2014 the router\u2019s own UI, page for page.'),
    '<Cards>',
    '  <Card title="Where it is" description="Devices \u203a a device \u203a the CPE tab" />',
    `  <Card title="Size" description="${menu.length} sections, ${all.length} pages" />`,
    '</Cards>',
    '',
    'The CPE tab is the router\u2019s own web interface rebuilt inside the controller. Everything else in',
    'this handbook describes CONTROLLER state; these pages talk to the device itself, over RPCD.',
    '',
    'The sidebar under this page is the CPE tab\u2019s own sidebar: the same sections, holding the same',
    'screens, in the same order. What you see on the left in the console is what you see on the left',
    'here, so a screen can be found by the path you already know rather than by searching for it.',
    '',
    'Each screen mirrors a page the classic device form already ships and names the `(tab, subtab)` pair',
    'that page switches on \u2014 which is what lets an entry not yet rebuilt in React open the real,',
    'working classic page instead of being a dead menu row.',
    '',
    '<Callout type="warn">**Policy Engine means two different things.** The one in the controller\u2019s own',
    'sidebar is a FLEET tool \u2014 a policy there can be scoped fleet-wide, to an organization, or to one',
    'device, so a single edit reaches every router at once. The one in *this* tree is this one router,',
    'edited directly. The protocol names are identical in both, so check which sidebar you are in before',
    'following a procedure.</Callout>',
    '',
    `<Callout type="info">${all.length - all.filter((p) => !p.built).length} of ${all.length} pages are rebuilt in React. ${withCalls.length} of them name the RPCD methods they call, ${methods} in total; the remaining ${all.length - withCalls.length} reach the router another way \u2014 \`CpeSlaSettingsPage\` says so itself: \u201cThis page is NOT a straight RPCD proxy\u201d.${dynamic ? (dynamic === 1 ? ' One further call site picks its method at runtime, so it cannot be named here.' : ` A further ${dynamic} call sites pick their method at runtime, so they cannot be named here.`) : ''}</Callout>`,
    '',
  ];
  for (const sec of menu) {
    const n = sec.pages.reduce((a, p) => a + p.calls.length, 0);
    idx.push(
      `- [${sec.label}](${URL_BASE}/network/cpe/${slug(sec.label)}) \u2014 ${sec.pages.length} screen${sec.pages.length === 1 ? '' : 's'}` +
        (n ? `, ${n} RPCD method${n === 1 ? '' : 's'}` : ''),
    );
  }
  idx.push('', ...cpeOverviewGuide(apply));
  idx.push('', '---', '', '<small>Read from: the `CPE_MENU` literal in `components/cpe/cpeMenu.js`, the RPCD method names each page component calls, and `components/cpe/CpePendingBar.jsx`.</small>', '');
  await writeFile(path.join(dir, 'index.mdx'), idx.join('\n'));

  // ---- a folder per section, a page per screen
  const order: string[] = [];
  for (const sec of menu) {
    const secSlug = slug(sec.label);
    const secDir = path.join(dir, secSlug);
    await mkdir(secDir, { recursive: true });
    const n = sec.pages.reduce((a, p) => a + p.calls.length, 0);

    // Slugs are made unique within the section rather than globally: two
    // sections may legitimately hold a screen of the same name, and they are
    // different pages in different folders.
    const taken = new Set<string>(['index', 'meta']);
    const slugs = sec.pages.map((pg) => {
      let s = slug(pg.label) || 'page';
      for (let i = 2; taken.has(s); i++) s = `${slug(pg.label)}-${i}`;
      taken.add(s);
      return s;
    });

    // The section's own page: the list of its screens, in the console's order.
    const S = [
      frontmatter(sec.label, `CPE \u203a ${sec.label} \u2014 ${sec.pages.length} screen${sec.pages.length === 1 ? '' : 's'} of the router\u2019s own UI.`),
      '<Cards>',
      `  <Card title="Where it is" description="Devices \u203a a device \u203a CPE \u203a ${sec.label}" />`,
      `  <Card title="Screens" description="${sec.pages.length}" />`,
      `  <Card title="RPCD methods" description="${n}" />`,
      '</Cards>',
      '',
    ];
    let listedGroup: string | undefined;
    S.push('<Cards>');
    for (const [i, pg] of sec.pages.entries()) {
      if (pg.group && pg.group !== listedGroup) {
        S.push('</Cards>', '', `## ${esc(pg.group)}`, '', '<Cards>');
        listedGroup = pg.group;
      }
      const blurb = pg.purpose ?? (pg.calls.length
        ? `${pg.calls.length} RPCD method${pg.calls.length === 1 ? '' : 's'} on the router.`
        : 'Reaches the router without naming RPCD methods in its own source.');
      S.push(
        `  <Card title=${JSON.stringify(pg.label)} href="${URL_BASE}/network/cpe/${secSlug}/${slugs[i]}" description=${JSON.stringify(blurb)} />`,
      );
    }
    S.push('</Cards>', '', '---', '', '<small>Read from: the `CPE_MENU` literal in `components/cpe/cpeMenu.js`.</small>', '');
    await writeFile(path.join(secDir, 'index.mdx'), S.join('\n'));

    // One page per screen.
    for (const [i, pg] of sec.pages.entries()) {
      const where = `Devices \u203a a device \u203a CPE \u203a ${sec.label}${pg.group ? ` \u203a ${pg.group}` : ''} \u203a ${pg.label}`;
      const L = [
        frontmatter(pg.label, pg.purpose ?? `CPE \u203a ${sec.label} \u203a ${pg.label}`),
        '<Cards>',
        `  <Card title="Where it is" description=${JSON.stringify(where)} />`,
      ];
      // The console's own heading for the screen, when the menu calls it
      // something shorter \u2014 the menu says "Health Dashboard", the page itself
      // says "SLA Health Dashboard", and a reader matching one to the other
      // needs to be told they are the same screen.
      if (pg.heading && pg.heading !== pg.label) {
        L.push(`  <Card title="On screen" description=${JSON.stringify(pg.heading)} />`);
      }
      L.push(
        `  <Card title="RPCD methods" description="${pg.calls.length}${pg.dynamicCalls ? ` (+${pg.dynamicCalls} chosen at runtime)` : ''}" />`,
        '</Cards>',
        '',
      );

      const subs = pg.component ? await readCpeSubPages(pg.component, pg.exportName) : [];

      // The purpose is the page's `description`, which the theme already prints
      // under the title — printing it again in the body said everything twice.
      //
      // The second sentence is only true of a screen that HAS sub-tabs. Event
      // Log Settings is one card and no tabs, and was being told its missing
      // purpose would be found in sub-tabs that are not there.
      if (!pg.purpose) {
        L.push(
          subs.length
            ? '<Callout type="warn">This screen does not describe itself in its own source, so there is no one-line purpose to quote. It is divided into sub-tabs, and those describe themselves — they are listed below.</Callout>'
            : '<Callout type="warn">This screen does not describe itself in its own source, so there is no one-line purpose to quote. What it holds is below.</Callout>',
          '',
        );
      }

      if (!pg.built) {
        L.push(
          '<Callout type="warn">Not rebuilt in React yet. Opening it hands off to the router\u2019s own classic page, which is a working page rather than a dead menu row.</Callout>',
          '',
        );
      }

      const detail = pg.component ? await readCpePageDetail(pg.component, pg.exportName) : undefined;
      // One screen computes a verdict rather than listing what the router
      // returned, and needs its thresholds spelt out. `readSlaHealthFacts`
      // returns undefined for every other component, so this stays general.
      const sla = pg.component ? await readSlaHealthFacts(pg.component) : undefined;
      // Screenshots: the slot is generated, the picture is not. Whichever
      // files exist under public/img/cpe/<section>/<screen>/ are shown beside
      // the step they illustrate; the rest are listed as a capture list at the
      // end, so the gap is actionable instead of silent. See
      // public/img/cpe/README.md.
      const shotDir = `${secSlug}/${slugs[i]}`;
      const have = new Set(
        await readdir(path.join(APP_ROOT, 'public', 'img', 'cpe', shotDir)).catch(() => []),
      );
      const shots = detail ? shotsFor(detail, pg.label, stagesUci(detail, apply)) : [];
      L.push(...cpePageGuide(pg, detail, apply, sla, { dir: shotDir, have, shots }));

      // A screen whose tab strip dispatches to other components is really
      // several screens; each is read and written up separately. Empty for
      // every ordinary screen, so this costs them nothing.
      // Already read above, before the no-purpose callout, which has to know
      // whether this screen has sub-tabs at all.
      // Whether a save here stages UCI. Computed rather than imported: the same
      // test lives inside cpePageGuide, and guide-cpe.ts is shared with another
      // workstream where this helper has already moved once.
      // The console's own rule (STAGING_SERVICES), over the screen and its
      // tabs — the old every-write-stages test told DDoS's reader every save
      // was staged while the same page said ns.threatshield commits on save.
      const staged = stagesUci(detail, apply) || subs.some((sp) => stagesUci(sp.detail, apply));
      // A shell whose tabs come from inline sections has no contents of its
      // own, so cpePageGuide emits no "What is on this screen" and the page
      // opens on troubleshooting — L2TP and NAT read as though the screen had
      // nothing on it. The tab labels are known here, so say them.
      if (subs.length && !L.some((line) => line === '## What is on this screen')) {
        const at = L.indexOf('## When it does not work');
        const intro = [
          '## What is on this screen',
          '',
          `It is divided into ${subs.length} sub-tabs, which the CPE menu does not list: ${subs
            .map((sp) => `**${cell(sp.label)}**`)
            .join(' \u00b7 ')}. Each is below.`,
          '',
        ];
        L.splice(at < 0 ? L.length : at, 0, ...intro);
      }

      L.push(...cpeSubPagesGuide(subs, staged, notesKeyFor(pg) ? CPE_NOTES[notesKeyFor(pg)!] : undefined,
        { dir: shotDir, have, shots }));

      L.push('## How it reaches the router', '');
      if (pg.admin?.tab) {
        const sub = pg.admin.subtab ? `, subtab \`${pg.admin.subtab}\`` : '';
        L.push(`Mirrors the classic device form\u2019s \`${pg.admin.tab}\` tab${sub}.`, '');
      }
      if (pg.calls.length) {
        L.push(
          `Calls ${pg.calls.length} RPCD method${pg.calls.length === 1 ? '' : 's'} on the router:`,
          '',
          pg.calls.map((c) => `\`${c}\``).join(' \u00b7 '),
          '',
        );
      } else {
        L.push('Reaches the router without naming RPCD methods in its own source, so none are listed here.', '');
      }
      if (pg.dynamicCalls) {
        L.push(
          pg.dynamicCalls === 1
            ? 'One further call site on this screen picks its method at runtime, so it cannot be named here.'
            : `${pg.dynamicCalls} further call sites on this screen pick their method at runtime, so they cannot be named here.`,
          '',
        );
      }

      // Whatever was not captured, as a list to capture from.
      if (detail) L.push(...screenshotSection(shots, shotDir, have));

      L.push(
        '---',
        '',
        `<small>Read from: \`components/cpe/cpeMenu.js\`${pg.component ? ` and \`components/cpe/${pg.component}\`` : ''}${notesKeyFor(pg) && CPE_NOTES[notesKeyFor(pg)!] ? '; the protocol notes, examples and troubleshooting from `nexapp-controller/cpe-field-notes.ts`, pinned to that component' : ''}.</small>`,
        '',
      );
      await writeFile(path.join(secDir, `${slugs[i]}.mdx`), L.join('\n'));
    }

    // Explicit order, not alphabetical: this list IS the console's menu order,
    // which is the whole reason the tree is shaped this way.
    // `index` is deliberately NOT in `pages`: Fumadocs already makes a folder's
    // index.mdx the folder's own link, so listing it added a child repeating
    // the folder's name — "Performance SLA" nested inside "Performance SLA".
    await writeFile(
      path.join(secDir, 'meta.json'),
      JSON.stringify({ title: sec.label, pages: slugs }, null, 2),
    );
    order.push(secSlug);
  }
  await writeFile(path.join(dir, 'meta.json'), JSON.stringify({ title: 'CPE', pages: order }, null, 2));

  // Sits after Device detail, which is where the tab actually lives.
  const metaPath = path.join(OUT, 'network', 'meta.json');
  if (await exists(metaPath)) {
    const { readFile: rf } = await import('node:fs/promises');
    const meta = JSON.parse(await rf(metaPath, 'utf8'));
    meta.pages = meta.pages.filter((x: string) => x !== 'cpe-pages');
    if (!meta.pages.includes('cpe')) {
      const at = meta.pages.indexOf('device-detail');
      meta.pages.splice(at < 0 ? meta.pages.length : at + 1, 0, 'cpe');
    }
    await writeFile(metaPath, JSON.stringify(meta, null, 2));
  }
  // The tab's index, a page per section, and a page per screen.
  return 1 + menu.length + all.length;
}

/** Prose authored in the controller repo, if that directory exists yet. */
async function copyAuthoredPages(): Promise<void> {
  const pages = path.join(KB, '_pages');
  if (!(await exists(pages))) return;
  const walk = async (from: string, rel = ''): Promise<void> => {
    for (const e of await readdir(from, { withFileTypes: true })) {
      const p = path.join(from, e.name);
      if (e.isDirectory()) await walk(p, path.join(rel, e.name));
      else if (e.name.endsWith('.mdx')) {
        const target = path.join(OUT, rel);
        await mkdir(target, { recursive: true });
        await copyFile(p, path.join(target, e.name));
      }
    }
  };
  await walk(pages);
}

/** A section that stops existing must not stay served. */
async function removeOrphanSections(keep: string[]): Promise<void> {
  const allowed = new Set([...keep, 'api', 'concepts', 'start', 'reference']);
  for (const e of await readdir(OUT, { withFileTypes: true })) {
    if (!e.isDirectory() || allowed.has(e.name)) continue;
    await rm(path.join(OUT, e.name), { recursive: true, force: true });
    console.log(`  removed orphan section: ${e.name}/`);
  }
}

/** Root order is DERIVED from the menu, never hand-kept. */
async function writeRootMeta(menuOrder: string[]): Promise<void> {
  const ents = await readdir(OUT, { withFileTypes: true });
  const dirs = new Set(ents.filter((e) => e.isDirectory()).map((e) => e.name));
  const files = new Set(
    ents.filter((e) => e.isFile() && e.name.endsWith('.mdx')).map((e) => e.name.replace(/\.mdx$/, '')),
  );
  // menuOrder already carries the console's own ordering, with sections and
  // ungrouped items interleaved exactly as the sidebar renders them.
  const menu = menuOrder.filter((p) => dirs.has(p) || files.has(p));
  // `registering-a-device` sits here deliberately: it is the one thing a reader
  // needs before any page below, and every one of those assumes it is done.
  const before = ['index', 'setting-up-a-site', 'registering-a-device', 'start', 'concepts'].filter(
    (p) => (files.has(p) || dirs.has(p)) && !menu.includes(p),
  );
  const after = ['reference'].filter((p) => dirs.has(p));
  const root = [...before, ...menu, ...after];
  if (dirs.has('api')) root.push('---Generated---', 'api');
  await writeFile(
    path.join(OUT, 'meta.json'),
    JSON.stringify({ title: 'Handbook', pages: root }, null, 2),
  );
}

/** A top-level entry that left the menu must not stay served. */
async function removeStaleTopLevel(owned: string[]): Promise<void> {
  // `registering-a-device` is written by this generator but is not a menu
  // entry, so the sweep that removes departed menu items deleted it on the same
  // run that created it.
  const keep = new Set([...owned, 'index', 'registering-a-device', 'setting-up-a-site']);
  for (const e of await readdir(OUT, { withFileTypes: true })) {
    if (!e.isFile() || !e.name.endsWith('.mdx')) continue;
    const base = e.name.replace(/\.mdx$/, '');
    if (keep.has(base)) continue;
    await rm(path.join(OUT, e.name), { force: true });
    console.log(`  removed stale top-level page: ${e.name}`);
  }
}

await main();
