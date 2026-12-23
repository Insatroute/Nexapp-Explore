# Platform integration: registering platforms and Integration Keys

The KB can serve documentation to several platforms, such as the Controller
(`controller.nexapp.co.in`) and RMS (`rms.instaroute.co.in`). Each platform gets its own
**Integration Key**, which its backend uses to talk to the KB.

This page covers:

- registering platforms and managing their keys
- building one documentation bundle per platform
- the **gateway**, which serves each platform's users their own bundle after the platform
  signs them in. This is the API a platform integrates with.

There is no database. Platforms live in one JSON file on the KB server, managed with the
`kb:platform` command.

## Setup

Set these on the KB server (for example in the service's environment file):

| Variable | Meaning | Default |
|---|---|---|
| `KB_ENV` | `development`, `test` or `production` | `development` |
| `KB_KEY_PEPPER` | Server secret that keys are hashed with. **Required in production**, at least 32 characters. Generate it with `openssl rand -base64 48`. Changing it makes every existing key invalid. | a fixed development value |
| `KB_PUBLIC_URL` | Where platforms reach the KB. **Required and https in production.** | `http://localhost:3001` |
| `KB_INTEGRATIONS_FILE` | The platform registry | `./kb-integrations.json` |
| `KB_AUDIT_LOG` | Append-only audit log | `./logs/kb-integration-audit.log` |
| `KB_KEY_GRACE_HOURS` | How long a rotated-out key keeps working (0 = stops at once) | `24` |
| `KB_MAX_ACTIVE_KEYS` | Usable keys allowed per platform | `2` |
| `KB_ADMIN` | Your name, as recorded in the audit log | your login name |

Keep `KB_KEY_PEPPER` out of git and out of the registry file. Anyone who has both the file
and the pepper can test guesses offline, though keys are 256-bit random values.

## Register a platform

**Quickest:** one command registers a new platform, or gives an existing one a new key. It
prints exactly what to paste into the platform's Knowledge Base settings:

```sh
npm run kb:connect -- controller --name "Nexapp Controller" --domain controller.nexapp.co.in
npm run kb:connect -- controller          # already registered: new key, old one has a grace period
```

The scripts need Node.js 22. When the `node` on your PATH is older, they use Node 22 from nvm.

Step by step instead:

```sh
npm run kb:platform -- add controller --name "Nexapp Controller" --domain controller.nexapp.co.in
```

```
Platform:         controller (Nexapp Controller)
Integration URL:  https://kb.nexapp.co.in/kb/api/v1/
Integration Key:  nxkb_3f9a1b2c4d5e_…
```

The key is shown **once**. Put it in the platform's backend secrets straight away (for
example `KB_INTEGRATION_KEY`). The KB keeps only a hash of it and cannot show it again. If
it is lost, rotate.

The platform needs three values: its platform id (`controller`), the Integration URL and
the Integration Key. The key belongs only in the platform's **backend**: never in frontend
JavaScript, browser storage, URLs or client-side configuration.

Options:

- `--domain` can be given more than once. Give the host name only, optionally with a port
  (`localhost:4001`), with no `https://` and no path. A domain can belong to one platform only.
- `--bundle <name>` sets which documentation bundle the platform's users may read. It
  defaults to the platform id.
- `--json` prints machine-readable output for scripts.

## Everyday commands

```sh
npm run kb:platform -- list                                   # all platforms
npm run kb:platform -- show controller                        # settings and keys (masked)
npm run kb:platform -- disable controller                     # stop all its keys at once
npm run kb:platform -- enable controller
npm run kb:platform -- domain add controller kb.controller.nexapp.co.in
npm run kb:platform -- domain remove controller controller.nexapp.co.in
npm run kb:platform -- --help
```

## Keys

```sh
npm run kb:platform -- key rotate controller                   # new key; old one works for KB_KEY_GRACE_HOURS
npm run kb:platform -- key rotate controller --grace-hours 0   # new key; old one stops now (suspected leak)
npm run kb:platform -- key revoke controller 3f9a1b2c4d5e      # stop one key at once, by prefix
npm run kb:platform -- key create controller                   # an extra key, up to KB_MAX_ACTIVE_KEYS
printenv KB_INTEGRATION_KEY | npm run kb:platform -- verify    # which platform a key belongs to, and its state
```

A key looks like `nxkb_<12 hex prefix>_<43-character secret>`. The prefix is not secret.
It identifies the key in `show`, the audit log and `revoke`.

`verify` reads the key from stdin, never from the command line, so the key stays out of
your shell history.

**Rotating without downtime:** run `key rotate` and put the new key in the platform. Restart
the platform within the grace period. The old key then stops on its own.

## The registry file

`kb-integrations.json` holds, for each platform:

- its id, name, domains, bundle and enabled flag
- its keys, as **prefix + HMAC-SHA256 hash** only

The file:

- is written atomically with mode `0600`. The command warns if it is readable by others.
- is locked while a command changes it, so two admins can't overwrite each other's changes.
- is validated on every read. A hand edit that breaks it (a duplicate domain, a plaintext
  key in place of a hash, an unknown version) is refused with a message naming the problem.

The file and `logs/` are git-ignored. Back them up with the server's other configuration.

## Audit log

Each change appends one JSON line: who did it, when, to which platform, and the key prefix.
Failed `verify` attempts are logged as `key_auth_failed`. Keys and hashes are never written.
As a second guard, anything shaped like a full key is masked before it is written.

```sh
jq -c 'select(.platform == "controller")' logs/kb-integration-audit.log
```

## Documentation bundles

Each platform may read exactly one **bundle**: a copy of the site holding only that platform's
handbook. The KB serves a platform's users from its bundle alone, so the other handbooks are
not on hand to be served, whatever URL someone tries.

```sh
npm run build          # the full site, into out/ (unchanged)
npm run bundles        # split out/ into dist/<bundle>/ and check every bundle
npm run bundles:check  # check dist/ again without rebuilding
```

```
Built bundles:
  controller       134 pages   17928 search records
  rms               1 pages       3 search records
```

Bundles are defined in `kb-bundles.json` (checked in):

```json
{
  "version": 1,
  "basePath": "/kb",
  "shared": ["_next", "404", "404.html", "_not-found"],
  "bundles": [
    { "id": "controller", "title": "Nexapp Controller handbook",
      "names": ["Nexapp Controller"],
      "routes": ["controller"], "files": ["img", "nexapp-controller-handbook.pdf"] },
    { "id": "rms", "title": "SDWAN Lite handbook",
      "names": ["SDWAN Lite", "SD-WAN Lite"], "routes": ["docs"] }
  ]
}
```

- `routes` are the bundle's documentation roots (`controller` → `/kb/controller/`).
- `files` are other top-level files of the export that belong to this bundle only.
- `names` (optional) are the platform's display names. No other bundle may contain them
  anywhere, matched without regard to case. Give every new platform its names.
- `shared` lists what every bundle needs: the site's scripts, styles and error pages.

Every top-level entry of `out/` must be claimed by one of these. If a new file appears in
`public/` and nobody claims it, `npm run bundles` **fails** and names the file. That way a
platform's PDF or screenshots can't slip into every bundle.

Each bundle gets:

- its own routes and files, plus the shared assets
- a **search index built from only its own pages**. Other platforms' pages are absent from
  search, and so are the words they use.
- a landing page that opens its handbook

The split first checks that it can rebuild the site's search index byte for byte, so the
search options in `lib/bundles/search.ts` must match `app/api/search/route.ts`. If someone
changes one without the other, the split fails and says so.

After splitting, every bundle is checked. Any finding is an error, and the gateway refuses
to serve a bundle that has one (`503 bundle_unavailable`). It never falls back to another
bundle. A bundle fails when it holds:

- another bundle's routes or files
- a search record outside its own routes
- a link into another bundle, in a page (`href="/kb/docs/"`) or in the page data Next loads
  during navigation (`"href":"/docs"`)
- another platform's name (its `names` and `title`), anywhere: pages, page data, search
  text or the shared scripts

So a Controller user never sees SDWAN Lite's pages, search results, links or name, and the
reverse. The same holds for every platform added later.

**A platform's bundle:** a platform reads the bundle with its own ID (`controller` →
`controller`, `rms` → `rms`), so its users see its own documentation with nothing to
choose. `add` and `show` warn when no bundle has that ID in `kb-bundles.json`
(`KB_BUNDLES_FILE`). Until one does, the platform's users have no documentation.

**Adding documentation for a new platform:**

1. Add its handbook to the site as a new documentation root.
2. Add a bundle for it to `kb-bundles.json`, with the platform's ID and its `names`.
3. Register the platform (admin page or `kb:connect`) with that same ID.

No integration code changes.

## Gateway

The gateway is one small Node process (`npm run gateway`), with no dependencies beyond Node.
It serves `dist/<bundle>/` under `/kb/` and enforces these rules:

- Every request for documentation needs a valid KB session.
- A session belongs to one user of one platform, and only ever sees that platform's bundle.
  The gateway decides the bundle from the Integration Key, never from anything in the request.
- On every request, the gateway re-checks the session, its key and its platform. Revoking
  the key or disabling the platform ends existing sessions at once.
- It only serves bundles that pass the bundle check.

```sh
npm run bundles                          # build dist/<bundle>/
KB_PUBLIC_URL=https://kb.nexapp.co.in \
KB_KEY_PEPPER=… npm run gateway          # listens on 127.0.0.1:3001
```

| Variable | Meaning | Default |
|---|---|---|
| `KB_HOST`, `KB_PORT` | Where it listens: the documentation, the integration API and the admin page, all on this one port | `127.0.0.1`, `3001` |
| `KB_ADMIN_PAGE` | `on` turns on the admin page at `/kb/admin/`; while it is off, keys come from `npm run kb:platform` | `off` |
| `KB_DIST_DIR` | The bundles | `./dist` |
| `KB_TOKEN_TTL_SECONDS` | Life of a KB session | `600` |
| `KB_TRUST_PROXY` | `true` behind nginx: the client IP comes from `X-Forwarded-For` | `false` |
| `KB_TLS_CERT`, `KB_TLS_KEY` | Serve HTTPS directly instead of behind a proxy | unset |

It also uses the settings from [Setup](#setup). The registry is re-read when it changes, so
`kb:platform` changes take effect without a restart. So do rebuilt bundles.

**Deploying:**

- **HTTPS:** put it behind nginx (or another proxy) that terminates HTTPS, and set
  `KB_TRUST_PROXY=true`. Platforms must reach the KB over HTTPS only. In production,
  `KB_PUBLIC_URL` must be https.
- **One instance only:** run a **single instance**. The replay cache, logouts, launch links
  and rate limits are kept in memory.

### Signing a user in

The **Integration Key is the only credential.** There is no other key pair and no signing.
The platform's **backend** does this when a signed-in user opens the KB, so the browser
never sees the Integration Key.

**1. Get a KB session** with the key:

```http
POST /kb/api/v1/auth/token/
X-KB-Integration-Key: nxkb_3f9a1b2c4d5e_…
Content-Type: application/json

{"sub": "staff-7", "name": "Demo Staff", "email": "staff@example.com", "role": "Network admin", "launch": true}
```

The body is optional:

- `sub` and `name` (1–200 printable characters each), `email` (an email address) and
  `role` (1–100 printable characters) describe the user. The KB records `sub` and `name`
  in the audit log, shows all four on the dashboard, and returns them as given. The
  platform vouches for its users; the KB doesn't check them.
- `launch` asks for a one-time browser link.

Nothing in the body can choose a platform or bundle: those always come from the key.

```json
{
  "token_type": "Bearer",
  "access_token": "kbt_…",
  "expires_in": 600,
  "expires_at": "2026-12-22T10:10:00.000Z",
  "platform": { "id": "controller", "name": "Nexapp Controller" },
  "user": { "id": "staff-7", "name": "Demo Staff", "email": "staff@example.com", "role": "Network admin" },
  "bundle": "controller",
  "docs_url": "https://kb.nexapp.co.in/kb/",
  "launch_url": "https://kb.nexapp.co.in/kb/api/v1/auth/launch/?code=…"
}
```

`launch_url` is only present when `"launch": true` was sent. Without a `sub`, the user is
recorded as `unknown`. `docs_url` is the KB home, the platform's dashboard.

**2. Show the documentation**, in one of two ways:

- **Proxy mode**, as the Controller does today: the platform's backend fetches
  `/kb/<path>` from the KB for its user, with `Authorization: Bearer <access_token>`. It
  streams the response back, from the platform's own origin, so the browser never talks to
  the KB. Cache the token for the user's session, and get a new one when it expires or a
  request answers 401.
- **Redirect mode:** send the browser to `launch_url`. That link works once, within 30
  seconds. It sets an HttpOnly, SameSite=Lax `kb_session` cookie on the KB's domain and
  opens `docs_url`.

Either way, a session can reach `/kb/` plus:

- its bundle's routes (for the Controller, `/kb/controller/…`)
- `/kb/_next/…` (scripts and styles)
- `/kb/api/search` and `/kb/api/catalog` (the bundle's own search index and catalog)
- the bundle's other files (for the Controller, `/kb/img/…` and its PDF)

Anything else answers 404, including another platform's handbook.

**Who is signed in:** `GET /kb/api/v1/session/`, with the cookie or the Bearer token,
returns the reader as the dashboard shows them. It never returns the token or a key:

```json
{
  "platform": { "id": "controller", "name": "Nexapp Controller" },
  "user": { "id": "staff-7", "name": "Demo Staff", "email": "staff@example.com", "role": "Network admin" },
  "bundle": { "id": "controller", "title": "Nexapp Controller handbook" },
  "access": { "status": "active", "expires_at": "2026-12-22T10:10:00.000Z" },
  "home_url": "/kb/"
}
```

Without a session it answers 401 `not_signed_in`.

**Signing out:** `POST /kb/api/v1/auth/logout/` with the Bearer token, or from the browser
with the cookie, ends the session. It answers 204, even for a session that is already
invalid.

**Health and setup checks:**

- `GET /kb/api/v1/health/` needs no credentials.
- `GET /kb/api/v1/integration/status/` with `X-KB-Integration-Key` returns:
  - which platform the key belongs to, and the key's state
  - whether the platform's bundle is available
  - the token lifetime

Run it once after configuring a platform.

### Gateway answers

Errors are JSON, `{"error": "<code>", "message": "<what to do>"}`. Content requests from a
browser (`Accept: text/html`) get a short HTML page instead.

| Status | `error` | When |
|---|---|---|
| 400 | `invalid_request` | The body isn't a JSON object, or `sub`/`name` isn't 1–200 printable characters |
| 401 | `missing_key` | No `X-KB-Integration-Key` header |
| 401 | `invalid_key`, `key_revoked`, `key_expired` | The key is wrong, revoked, or past its rotation grace period |
| 401 | `not_signed_in`, `invalid_token` | No session, or a session that has expired, been logged out, or been tampered with |
| 401 | `launch_expired` | A launch link that was already used or is older than 30 seconds |
| 403 | `platform_disabled` | The platform is disabled |
| 404 | `not_found` | Outside the session's bundle, or not a page. Browsers get the bundle's 404 page. |
| 405 | `method_not_allowed` | Wrong HTTP method (see `Allow`) |
| 413 | `payload_too_large` | Body over 16 KB |
| 429 | `rate_limited` | Too many requests. Wait for `Retry-After` seconds. |
| 503 | `bundle_unavailable` | The platform's bundle isn't built, or failed its check |

Rate limits:

- key-authenticated calls: 30 per IP and 60 per key, in bursts, refilling at 0.5 and 1 per second
- documentation requests: 600 per session in bursts, refilling at 20 per second

**What the audit log records:**

- issued tokens, with the user and token id
- launch-link sign-ins and logouts
- failed key checks, with the key prefix and IP

It never records keys or tokens.

**Security headers:**

- Every response sends `X-Content-Type-Options: nosniff`, and `Strict-Transport-Security`
  for an https KB.
- Documentation responses also send `Content-Security-Policy: frame-ancestors`, limited to
  the platform's registered domains. So the KB can be framed by the platform, and by no one else.

## Admin page

The KB serves a small admin page for generating integration details without the CLI,
on the same port as everything else:

    http://localhost:3001/kb/admin/

What it does:

- **Generate integration details.** A new platform needs an ID, name and domain. For a
  platform already listed, its ID alone issues a new key, and the previous key keeps
  working for the grace period.
- **Documentation is automatic:** a platform reads the bundle with its own ID
  (`controller` → `controller`, `rms` → `rms`). There is nothing to choose. When no
  bundle has that ID yet, the page says so.
- **Per platform:** generate a new key, revoke a key, enable or disable the platform,
  add or remove domains.
- The new key appears once, on the page that follows Generate, with copy buttons for
  Platform ID, KB URL, Integration URL and Integration Key. The page lists keys only
  masked (`nxkb_<prefix>_••••••••`).
- Changes are audited with the actor `admin page`.

There is no login, so the page answers the KB server itself only:

- Connections from anything but a loopback address are refused, and so is any request a
  proxy forwarded (`X-Forwarded-For`, `Forwarded` or `X-Real-IP`). Behind nginx, every
  connection comes from 127.0.0.1, so this keeps the page off the public site.
- The `Host` header must be `localhost`, `127.0.0.1` or `[::1]`, otherwise it answers
  421. This blocks DNS rebinding.
- Every form carries a per-process CSRF token. `Origin` and `Sec-Fetch-Site` are
  checked too.
- Responses send `Cache-Control: no-store`, a nonce-based CSP and
  `frame-ancestors 'none'`. The key is never put in a URL.
- It is off by default: start the KB with `KB_ADMIN_PAGE=on` to use it. While it is
  off, `/kb/admin/` is not served at all and keys come from `npm run kb:connect` /
  `npm run kb:platform`.

On a remote server, open an SSH tunnel (`ssh -L 3001:127.0.0.1:3001 kb-server`) and
browse to `http://localhost:3001/kb/admin/`.

## KB home: the platform dashboard

`/kb/` is a dashboard for the signed-in reader. It is the same page in every bundle and
names no platform: in the browser it reads

- **who is signed in**, from `GET /kb/api/v1/session/` (below): user name, email and
  role as the platform sent them, the platform, and how long the session lasts
- **what the platform's handbook holds**, from `/kb/api/catalog` in the platform's own
  bundle: its pages, top-level sections, update dates and PDF

It shows:

- a header with the platform name, a search box and the profile menu (with sign-out)
- a welcome line and a button to open the handbook
- four counts: documentation pages, categories, the latest update, and platform access
- the categories, as the handbook's sidebar lists them
- recently viewed pages (kept in this browser only, as page paths, and shown only when
  they are in this platform's catalog), recently updated pages, and quick links

Every number is counted from the catalog. Nothing is typed in by hand. The catalog is
built from the handbooks' page trees at build time (`app/api/catalog/route.ts`). Each
page's date is its source file's last change. `npm run bundles` splits the catalog so each
bundle holds only its own entries, and the bundle check fails a bundle whose catalog lists
anything of another platform.

Without a session, the gateway answers `/kb/` with a page asking the reader to open the
KB from their platform. After sign-out, the dashboard says so.

## Error codes

| Code | Meaning |
|---|---|
| `invalid_input` | A bad id, name or domain |
| `conflict` | The id or a domain is already registered |
| `not_found` | No such platform, domain or key prefix |
| `invalid_state` | The change does nothing (already disabled, already revoked) or would leave a platform without a domain |
| `too_many_keys` | Limit reached: rotate or revoke first |
| `invalid_key` | Malformed key, unknown key or wrong secret. All three get the same answer. |
| `key_revoked` / `key_expired` | The key was revoked, or its grace period after rotation ended |
| `platform_disabled` | The platform is disabled |

## Code

| File | What it does |
|---|---|
| `lib/integration/keys.ts` | Key generation, hashing, masking |
| `lib/integration/registry.ts` | Platform and key rules, as pure functions over an immutable registry |
| `lib/integration/schema.ts` | Validation of the registry file |
| `lib/integration/store.ts` | Atomic file storage, locking, reload-on-change for the server |
| `lib/integration/audit.ts` | The audit log |
| `lib/integration/config.ts` | Environment settings |
| `lib/integration/cli.ts`, `scripts/kb-platform.ts` | The `kb:platform` command |
| `lib/bundles/config.ts` | Reading and validating `kb-bundles.json` |
| `lib/bundles/search.ts` | Splitting the search index |
| `lib/catalog-types.ts`, `lib/catalog-build.ts`, `app/api/catalog/route.ts` | The documentation catalog |
| `lib/bundles/catalog.ts` | Splitting and checking the catalog |
| `app/page.tsx`, `components/home/` | The KB home dashboard |
| `lib/admin/` | The admin page |
| `lib/bundles/split.ts`, `lib/bundles/check.ts` | Building and checking `dist/<bundle>/` |
| `scripts/build-bundles.ts` | `npm run bundles` |
| `lib/gateway/server.ts` | The gateway: routing, content serving, bundle checks |
| `lib/gateway/auth.ts` | Status, token, launch, logout and session endpoints; session checks |
| `lib/gateway/tokens.ts` | KB access tokens |
| `lib/gateway/static.ts` | Serving files from a bundle without ever leaving it |
| `lib/gateway/ratelimit.ts`, `lib/gateway/expiring.ts` | Rate limits; replay cache, logouts and launch links |
| `scripts/kb-gateway.ts` | `npm run gateway` |

Tests: `npm test` (Node 22).
