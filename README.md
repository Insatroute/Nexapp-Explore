# Nexapp Explore

The knowledge base for **SDWAN Lite**, the Nexapp router management platform.

Almost none of this documentation is written by hand. The pages are generated
from the platform itself, so they cannot quietly fall out of date:

| What | Where it comes from |
|---|---|
| Menu structure, tabs, sub-tabs | Captured from the **running console's DOM** |
| Routes, permissions, columns, actions, filters | The platform's Vue source |
| API reference (700+ endpoints) | The OpenAPI document the backend generates |
| Explanatory prose | `nexapp-rms2/docs/kb/`, beside the code it describes |

## Why the structure is read from the DOM

Reading it from the Vue source was tried first, and was wrong four times over:
12 menu items where the console shows 16, 25 device tabs where it shows 8, and no
sub-tabs under Analytics where it has ten.

The cause is not fixable by better parsing. In source, a tab and a dropdown
filter are the same `{ key, label }` shape — the distinction simply is not in the
text. In the rendered page it is obvious: a tab is a tab because it renders as
one. So `scripts/crawl-nav.py` signs in and reads the real thing.

It is strictly read-only. It navigates and expands menus; it never clicks a
control that creates, edits, deletes, reboots, rotates or pushes anything.

## Running it

```bash
npm install

export KB_USER=<console user>
export KB_PASSWORD=<password>       # never committed

npm run capture      # read the live console  -> nav-manifest.json
npm run spec         # dump the platform's OpenAPI document
npm run generate     # rebuild every page from those two
npm run build        # generate + link check + static export
```

`npm run sync` does all of it in one go. `npm run publish` also rsyncs the result
to the host, where the console's nginx serves it at `/kb`.

## What it guarantees

The build fails rather than publishing something wrong:

- **A broken internal link fails the build** (`scripts/check-links.ts`), because a
  dead link found by a reader is found too late.
- **A menu entry with no description renders a visible gap marker**, never
  invented prose. A knowledge base people rely on must not blur "verified" into
  "plausible".
- **A page whose menu entry disappeared is deleted**, and an orphaned doc is
  reported by name. A stale page is worse than a missing one, because it still
  reads as current.

## Nexapp TrustIQ handbook

The third handbook, at `/trustiq`, documents Nexapp TrustIQ (network access control). It is generated the same way: from the console itself, never by hand.

| What | Where it comes from |
|---|---|
| Sections and pages, in menu order | The console's own menu |
| Page descriptions, tabs, lists and their columns, buttons | Each page as the console draws it (demo data) |
| Settings and what each one does | The console's setting cards: label, help text, choices |
| Forms behind Add and New | Opened, read and closed; nothing is ever saved |
| Screenshots | `public/img/trustiq/<page>.png`, taken from a console serving demo data |

The console source sits beside this folder, like the controller's: `../Nexapp-TrustIQ-NAC` (or set `TRUSTIQ_REPO`).

```bash
npm run trustiq            # build the console, export what every page shows, generate content/trustiq/
npm run build              # runs it too, as part of generate
```

Screenshots, after a console change that alters how pages look (needs a console serving demo data and Edge or Chrome started with `--remote-debugging-port=9333`):

```bash
node ../Nexapp-TrustIQ-NAC/tools/manual-shots.js --out public/img/trustiq --url http://127.0.0.1:8092/
```

**How it stays current, without anyone remembering to update it:**

1. Every build of this site pulls the console source first (`git pull --ff-only`; `TRUSTIQ_NO_PULL=1` to build from a local checkout as it is), then regenerates every TrustIQ page from it.
2. Every push to the console's `main` runs the console's *User manual* workflow (`.github/workflows/manual.yml` in Nexapp-TrustIQ-NAC). It rebuilds the export, retakes every screenshot from demo data, proves this handbook still generates, and pushes the new screenshots here.
3. The task guides are written beside the console code (`docs/manual/guides/` in that repository), so a feature and its guide change in the same commit. The export fails when a guide links a page the console no longer has, or names a button, tab or field the console no longer shows. A console change that would leave a guide out of date fails the console's own check.
4. The published copy is only as fresh as its last build. Rebuild it on a schedule on the publishing host, for example nightly: `npm run publish`.

The same guarantees hold: a page with no description in the console shows a gap marker, a broken link fails the build, and the build stops if the console source is missing (set `TRUSTIQ_SKIP=1` to build the other handbooks without it). The handbook names only Nexapp TrustIQ; an engine vendor name in the export fails the build.

## Nexapp 5G Router manual

The fifth handbook, at `/5g-router`, is the customer manual for the Nexapp 5G Router (IRX100-5G). Its
menu is read from the router's firmware (`nexapp-5g/menu-manifest.json`, from the web interface's own
menu table and labels); the text of each page is in `nexapp-5g/manual/`, one Markdown file per section.
The build fails when a section names a page the router does not have, links to a page that does not
exist, or contains anything internal (the software the firmware is built from, file paths, internal
interface names). See [nexapp-5g/README.md](nexapp-5g/README.md).

```bash
npm run 5g:check       # the checks alone
npm run 5g:generate    # content/5g-router
```

## Layout

```
scripts/
  crawl-nav.py                  read the running console (structure)
  generate-console-reference.ts one page per menu entry
  generate-docs.ts              API reference from the OpenAPI spec
  check-links.ts                fails the build on a dead link
  console-descriptions.ts       descriptions written by reading each page's API calls
  publish.sh                    refresh and publish
app/ components/ lib/           the Fumadocs renderer
```

`content/docs/` is generated and intentionally not committed — run the generators.

Built on [Fumadocs](https://fumadocs.dev).
