# Nexapp SSE Explore

The handbook for **Nexapp SSE** (ZTNA and browser access), served at `/kb/sse` beside the
SDWAN Lite and Nexapp Controller handbooks.

As with the other two, nothing in it is written by hand:

| What | Where it comes from |
|---|---|
| Menu: groups, sub-headings, screens, who sees each | `rbac/nav-definitions.ts` in the console, **imported** as data with the console's own visibility rule (no SSE-only or developer-only entries) |
| Each screen: title, its "?" text, views, tabs, sections, column names | The running console, read by `crawl-console.ts` — strictly read-only, never clicks a control, never reads table rows |
| Messages and error codes | The console's own catalogues (`ClientErrorCodes.tsx`, `ConsoleErrorCodes.tsx`) |
| Guides | The Markdown files `config.ts` lists, written beside the code in the Nexapp SSE repository |

A screen with no "?" text in the console shows a visible "No description yet" marker — the
fix is to add the text in the console, not here. The organisation the crawler reads in is
replaced by "your organisation" before anything is written, so no customer name is stored.

## Running it

```bash
npm install
export NXS_SRC=/path/to/Nexapp-SSE          # the repository root; defaults to ../Nexapp-SSE

npm run sse:nav        # the menu as the generator sees it
npm run sse:generate   # rebuild content/sse from the source and console-manifest.json
npm run build          # every handbook, link check, static export
```

Refreshing what the console shows (after a release):

```bash
export KB_SSE_URL=https://auth.example.com/sse   # the console's sign-in, ends in /sse
export KB_SSE_USER=<an administrator>
export KB_SSE_PASSWORD=<password>                # never committed
export KB_SSE_ORG=<organisation id>              # read the screens inside one organisation
npm run sse:capture                              # -> nexapp-sse/console-manifest.json (committed)
```

The manifest is committed, so a build needs the source tree but no console and no credentials.

## Never out of date

`scripts/refresh-sse.sh`, from cron on the knowledge-base host, keeps it current:

```
*/30 * * * * cd /path/to/Nexapp-Explore && KB_SSE_ENV=/etc/nexapp-kb/sse.env bash scripts/refresh-sse.sh >> refresh-sse.log 2>&1
```

Each run pulls this repo and the Nexapp SSE checkout, re-reads the console (when
`KB_SSE_URL`, `KB_SSE_USER` and `KB_SSE_PASSWORD_FILE` are set; a failed read keeps the
last good capture), and stops when neither changed. Otherwise it regenerates and hands over
to `scripts/publish.sh`, which builds every handbook, checks every link, and refuses to
publish one that came out nearly empty. A screen added to the console since the last
capture is marked "Not read from the console yet" and named in the generator's output.

Without the Nexapp SSE source the generator skips this handbook (and leaves its pages as
they were) instead of failing the build for the other two.
