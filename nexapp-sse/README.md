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
| Screenshots | Taken by the same crawler, after a privacy pass (below); `public/img/sse/`, not committed |

## How it reads

Laid out like the SDWAN Lite console's own manual: numbered chapters (the console's menu groups,
then Troubleshooting and Guides) and numbered sections (`2.1 Users`), a cover with the version,
issue date and counts, and on each screen's page a "Sidebar › … · Who sees it · route" line, a
zoomable picture of the screen, its views (as tabs), parts, columns and buttons. Fumadocs'
own pieces do the rest: Cards with chapter icons, Callouts for gaps, the page actions (copy the
page as Markdown, open it in an assistant; each page has a plain-Markdown twin under
`/kb/md/sse/`), "Last updated" (the capture day for a screen, the last commit for a guide),
and **Print / PDF** (`/kb/sse/print/`, the whole manual on one page for the print dialog).

## Pictures without anyone's data

Before each screenshot the crawler, in its own browser tab only: replaces the organisation's
name with "Your organisation" and every email address with `user@example.com`, and blurs
table cells, list rows, filled-in fields and the header's account chip. Nothing is clicked,
so the pictures show each screen as it first opens. `KB_SSE_SHOTS=0` reads without
photographing; `KB_SSE_ONLY=/sase/users,/sase/devices` re-reads just those screens.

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

Every change to what a manual is made from reaches the published manual on its own:

| When | What happens |
|---|---|
| A push to Nexapp-SSE changes the console, its messages or a guide | Its `user-manual.yml` sends `repository_dispatch` to this repository; `sse-manual.yml` here regenerates the manual from that commit, checks every link and type-checks. A change that breaks the manual fails that day. |
| A Nexapp SSE release is deployed | `deploy-release.sh` starts `/opt/nexapp/kb/refresh-hook` in the background once the release is healthy; it runs `scripts/refresh.sh`, which re-reads the console now on the new release and republishes. The hook can never fail or slow a deploy. |
| Anything else (a push to Explore, the controller's or SDWAN Lite's source, a missed hook) | cron runs `scripts/refresh.sh` every 15 minutes. |

`scripts/refresh.sh` covers all three manuals. Each run pulls this repository and every
source checkout on the server (`NXS_SRC`, `NXC_SRC`, `KB_SDWAN_SRC`), re-reads the SSE
console when its sign-in is configured (a failed read keeps the last good capture), and
stops when nothing changed. Otherwise `scripts/publish.sh --only-built` regenerates and
builds, checks every link, and replaces only the manuals that came out whole; a manual
this server cannot build (its source is not here) stays on the site as it was. A screen
added since the last capture is marked "Not read from the console yet"; one the console
read sends elsewhere is marked "Not on the console this manual was read from".

Setting it up on the knowledge-base server, once:

```bash
git clone https://github.com/Insatroute/Nexapp-Explore.git /opt/nexapp/kb/Nexapp-Explore
git clone -b Nexapp_SSE.v1 https://github.com/Insatroute/Nexapp-SSE.git /opt/nexapp/kb/Nexapp-SSE
cd /opt/nexapp/kb/Nexapp-Explore && npm ci && npx playwright install chromium

# /etc/nexapp-kb/kb.env (mode 600)
NXS_SRC=/opt/nexapp/kb/Nexapp-SSE
KB_HOST=local
KB_REMOTE_DIR=/opt/nexapp/controller/kb           # where the controller serves /kb
KB_SSE_URL=https://auth.example.com/sse
KB_SSE_USER=<a read-only administrator>
KB_SSE_PASSWORD_FILE=/etc/nexapp-kb/sse.password  # mode 600
KB_SSE_ORG=<organisation id>

# the hook deploy-release.sh starts after each release
cat > /opt/nexapp/kb/refresh-hook <<'EOF'
#!/bin/sh
cd /opt/nexapp/kb/Nexapp-Explore && KB_ENV=/etc/nexapp-kb/kb.env exec bash scripts/refresh.sh "$1" >> /var/log/nexapp-kb-refresh.log 2>&1
EOF
chmod 755 /opt/nexapp/kb/refresh-hook

# the timer
echo '*/15 * * * * root /opt/nexapp/kb/refresh-hook timer' > /etc/cron.d/nexapp-kb
```

GitHub secrets: `EXPLORE_DISPATCH_TOKEN` in Nexapp-SSE (Contents read/write on
Nexapp-Explore) and `SSE_READ_TOKEN` here (Contents read on Nexapp-SSE). Without them
the CI half is skipped and the server half still keeps the manual current.

`bash scripts/test-publish.sh` checks the publishing rules (a partial build is refused
without `--only-built`; with it, only the built manuals are replaced).

Without the Nexapp SSE source the generator skips this handbook (and leaves its pages as
they were) instead of failing the build for the other two.
