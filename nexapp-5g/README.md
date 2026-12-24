# Nexapp 5G Router User Manual

The customer manual for the **Nexapp 5G Router** (IRX100-5G, NexappOS 5G firmware), served at
`/kb/5g-router` beside the SDWAN Lite, Controller, SSE and TrustIQ handbooks, in the same layout as
the SSE manual: a cover with the model, firmware and issue date, numbered chapters and sections, a
"Menu › … · Who can change it" line on every page of the web interface, search, page tools, and
**Print / PDF** (`/kb/5g-router/print/`, the whole manual on one page for the print dialog).

| What | Where it comes from |
|---|---|
| The menu: groups and pages, in order, with the names the router shows | The router's web interface, read into `menu-manifest.json` (committed) by a private Nexapp script |
| What each page does, its settings, limits and defaults, and the tasks | `manual/`: one Markdown file per section, written from the firmware's page source |
| Pictures of the pages | `public/img/5g-router/<chapter>/<section>.png`, when taken (none yet) |

## Running it

```bash
npm run 5g:check       # the checks alone: nothing written
npm run 5g:generate    # content/5g-router and the pages' Markdown twins
npm run dev            # http://localhost:3001/kb/5g-router/
```

The PDF is the browser's own Save as PDF of the print page (design: `app/5g-router/print/print.css`). The
page numbers in its contents are measured, so after any change to the text or to that design, with the
site running:

```bash
npm run 5g:pages       # writes print-pages.json: commit it
```

Until then the contents print without page numbers, never with wrong ones.

After a firmware change that touches the menu (needs the private script):

```bash
FW_SRC=/path/to/NexappOS_5G-Firmware FW_VERSION=09.02.48 npm run 5g:menu
npm run 5g:check       # lists any menu page no section covers yet
```

## What it guarantees

The build fails rather than publish something wrong:

- **Nothing internal reaches a customer.** The names of the software the firmware is built from,
  services, file paths, the router's internal interface names and anything from Nexapp's test setup
  fail the build, with the file and line (the list is private: `forbidden.private.ts`, not committed;
  without it this check is skipped with a warning).
- **Every page it describes is on the router.** A section's `menu:` must name a page in the
  firmware's menu; a menu page that no section covers is listed (an error with `--strict`).
- **No dead links.** A link to a section that does not exist fails the build.
- **No guessing.** A detail not yet confirmed shows as "To be confirmed" (`> [!GAP]`), never as
  invented prose.

How to write a section: [manual/README.md](manual/README.md).

## Files

```
nexapp-5g/
  config.ts            paths, the product's name
  *.private.ts         Nexapp only, not committed: the forbidden words, the menu reader
  menu-manifest.json   the router's menu (committed)
  generate.ts          manual/ + manifest -> content/5g-router (not committed)
  manual/              the text
app/5g-router/         the pages, their layout and styles, the print page
components/router-*    the manual's cover, chapter tiles, menu line, reading tools and page tools
lib/router-source.ts   the content source (search: lib/source.ts, lib/search-tags.ts)
```
