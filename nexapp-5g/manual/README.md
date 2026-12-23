# Writing the Nexapp 5G Router User Manual

This folder is the manual's text. `nexapp-5g/generate.ts` turns it into the pages under
`/kb/5g-router`: it numbers the chapters and sections, adds the menu line and the picture of the page,
builds the chapter cards and the cover, and fails the build when something is wrong.

```bash
npm run 5g:check      # the checks alone (fast, writes nothing)
npm run 5g:generate   # write content/5g-router
```

## Who reads it

Customers: the network administrator or installer who sets up and looks after the router. They
know networking (IP addresses, VLANs, VPNs, RADIUS); they do not know how the router is built
inside, and the manual never tells them.

## Layout

```
manual/
  04-network/              one folder per chapter: NN-slug
    _chapter.md            the chapter: title, description, icon, optional intro text
    01-lan.md              one file per section: NN-slug.md, in reading order
    02-ethernet.md
```

The number in a file name only sets the order; the generator numbers the pages itself
(`4.1 LAN`). Never write a number in a title.

A folder with a letter after its number, such as `02a-flows`, is a chapter numbered after the one
before it: `2A`, between chapters 2 and 3. Its sections are numbered `2A.1`, `2A.2` and so on. The
other chapters keep their numbers.

### A chapter: `_chapter.md`

```markdown
---
title: Network
description: Ports, the local network, Wi-Fi, the cellular modem and how the router picks its internet link.
icon: Network
---

Optional text shown above the list of sections.
```

`icon` is one of: Info, Rocket, Activity, Network, Globe, AppWindow, Lock, Route, Shield, Settings,
Terminal, LifeBuoy, BookOpen, Wifi, Router, ListChecks, CircleHelp, BookA.

`kind: flows` in `_chapter.md` makes every section of that chapter a flow: its "where" line reads
**Who can do it** instead of **Who can change it**. Only `02a-flows` uses it.

### A section: `NN-slug.md`

```markdown
---
title: Remote Log
description: Send the router's log to a syslog server on your network.
menu: System > Remote Log
who: Administrators. Guest accounts can look but not change.
---

The router keeps its log in memory. To keep it for longer, or to collect the logs of many routers
in one place, send it to a syslog server.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Log Status** | Turns sending on or off. Takes effect as soon as you click it. | Enable, Disable (default) |
| **Remote IP or Domain** | The syslog server. | An IP address or a domain name. Required. |
| **Remote Port** | The server's port. | 1–65535. Default 514. |

## Send the log to a syslog server

1. Go to **System > Remote Log**.
2. Enter the server in **Remote IP or Domain**, for example `192.168.6.100`.
3. Leave **Remote Port** at `514` unless your server uses another port.
4. Click **Save**, then set **Log Status** to **Enable**.

> [!NOTE]
> The router's clock stamps every line. Set the time zone first: see [Clock](@system/clock).

## Related

- [Local Log](@system/local-log): read the log on the router.
```

Front matter:

- `title`: the page's name, as the router's menu shows it for a menu page.
- `description`: one sentence: what the reader can do here. Shown under the title and on the chapter's cards.
- `menu`: for a page of the web interface, where it is: `Group > Page`, exactly as in
  `nexapp-5g/menu-manifest.json` (`label` fields). Several, separated by `;`:
  `Status > Modem; Status > Modem2`. Leave it out for a topic that is not one page (Quick start).
- `who`: optional. The default is "Administrators. Guest accounts can look but not change."
  Write `Administrators only.` for a page a guest cannot open or use.

Body: plain Markdown (GitHub style: tables, lists, `code`, fenced code blocks). Start headings at `##`.

- **Notes**: `> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]`, each on its own
  line, with the text on the `>` lines under it.
- **Something not yet confirmed** that a customer still needs (where a button is on the case, what a
  light means): `> [!GAP]` with what is missing. It shows as "To be confirmed". Prefer leaving a
  detail out to marking it; never guess.
- **Links between pages**: `[Clock](@system/clock)`, `[the VPN chapter](@vpn)`, with an anchor:
  `(@security/zone-firewall#schedules)`. A link to a page that does not exist fails the build.
- No HTML, no `{` `}` outside code (they are escaped anyway), no images (pictures of the pages are added
  by the generator).
- A `|` inside a table cell is written `\|`.

## How it reads

- Plain English, short sentences, active voice, "you". No idioms.
- Name what is on the screen exactly as the screen shows it, in bold: **Save**, **Network > LAN**,
  **Session Timeout**. Values the reader types go in `code`.
- Every page of the web interface gets: what it is for (one to three sentences); its settings
  (a table: Setting, What it does, Values with the default); its buttons when they are not obvious;
  one or more tasks as numbered steps ("How to …" or a verb: "Block a website"); notes and warnings
  where a reader could lose access or break something; related pages.
- Give a default only when it is known. Give ranges and limits (maximum rules, character limits).
- Example addresses: the router's own LAN is `192.168.6.1/24` (factory setting). For other private
  networks use `10.x.x.x` or `172.16.x.x`; for public addresses use `203.0.113.x` or `198.51.100.x`.

## What never goes in

The generator fails on these (the list is private to Nexapp), but write so it never has to:

- The software the router is built from, open-source project or package names, service and program
  names, file paths, the names of the router's internal interfaces (the screen sometimes shows them:
  describe them instead, e.g. "the 2.4 GHz radio", "LAN port 2", "the LAN"), chip or operating-system names.
- Anything from Nexapp's own test setup: addresses, names, customers, keys.
- Maintenance access meant for Nexapp support: say it exists and to keep it off, nothing more.
- The inner workings of a feature (how a login is checked, which messages are exchanged) beyond what
  a customer needs to set it up. The captive portal's external-portal protocol is in a separate
  integration note: refer to it ("ask Nexapp support for the captive portal integration note").
- Faults found in the web interface. Report them to the team instead; the manual describes the
  router as it is meant to work.

## Contents

Folder, then each section's file slug and its `menu:`. Link to any of them with `@chapter/section`.

| Chapter folder | Sections (slug: menu) |
|---|---|
| `01-introduction` (Info) | about-this-manual; the-router; key-concepts; factory-settings; accounts-and-access |
| `02-getting-started` (Rocket) | connecting-the-router; signing-in; the-web-interface; quick-start; signing-out-and-sessions |
| `02a-flows` (ListChecks, `kind: flows`) | first-sign-in; connect-over-5g; switch-to-the-second-sim; use-an-ethernet-internet-link; set-up-a-backup-link; share-traffic-over-two-links; turn-on-wi-fi; add-a-guest-wi-fi-network; use-wi-fi-as-the-internet-link; allow-only-known-wi-fi-devices; change-the-lan-address; give-a-device-a-fixed-address; create-a-separate-network; turn-on-ipv6; give-important-traffic-priority; open-a-port-to-a-device; add-a-static-route; reach-the-router-by-name; connect-two-sites-with-ipsec; set-up-a-wireguard-tunnel; connect-to-an-openvpn-server; let-remote-users-connect; set-up-a-guest-portal; sign-portal-users-in-with-radius; block-websites; block-a-device; manage-the-router-from-the-internet; turn-off-access-you-do-not-use; add-a-user-account; change-your-password; set-the-time; send-logs-to-a-log-server; monitor-with-snmp; connect-to-sd-wan-lite; back-up-and-restore-the-configuration; upgrade-the-firmware; restore-the-factory-settings; restart-on-a-schedule; capture-traffic-for-support; test-a-connection; run-commands-and-save-them. Each flow uses the template: intro; Who can do it; Before you start; Steps; What you see after; Common errors; Reference. |
| `03-status` (Activity) | basic-information: Status > Basic Information; traffic-statistics: Status > Traffic Statistics; user-sessions: Status > User Sessions; lan: Status > LAN; modem: Status > Modem; Status > Modem2; serial: Status > Serial; Status > Serial2; Status > Serial3; gps: Status > GPS; wlan: Status > WLAN; wi-fi-clients: Status > Wi-Fi Clients; client-trace: Status > Client Trace; wi-fi-sniffer: Status > Wi-Fi Sniffer; routing-table: Status > Routing Table; ipv6-neighbours: Status > IPv6 Neighbours |
| `04-network` (Network) | lan; ethernet; link-aggregation; vlans; vxlan; spanning-tree; wlan; wireless-security; modem; network-type; link-backup; parameter-select; performance-sla; load-balance; packet-duplication; vrrp; dhcp-server; static-dns; proxy-arp; hardware-nat; qos; simple-queues (each `Network > <its menu name>`) |
| `05-ipv6` (Globe) | lan: IPV6 > LAN; wan: IPV6 > WAN |
| `06-applications` (AppWindow) | icmp-check; snmp; timing; smtp; sms; aaa; ldap; radius-accounting; dynamic-authorization; nac-policies; captive-portal; ddns; cloud; sd-controller; serial (Applications > Serial; Applications > Serial2; Applications > Serial3); dido; gps |
| `07-vpn` (Lock) | vpdn; ipsec; wireguard; openvpn; tunnel; eogre; dmvpn; sd-wan-fabric; l2tp-server (VPN > L2tpServer); pptp-server (VPN > PptpServer); sstp-server; pppoe-server; certificate (VPN > Certificate) |
| `08-forward` (Route) | nat; routing; ipv6-routing; vrf; policy-routing; rip; ospf; bgp; route-filters (each `Forward > <its menu name>`) |
| `09-security` (Shield) | ip-filter; ipv6-filter; mac-filter; domain-filter; application-filter; geo-blocking; zone-firewall; access-control; address-lists; raw-rules; mangle-rules; rate-limits; dhcp-snooping |
| `10-system` (Settings) | local-log; remote-log; clock; account; portal-timeouts; certificates; login-banner; network-test; packet-capture; files (each `System > <its menu name>`) |
| `11-command-line` (Terminal) | opening-the-command-line; modes-and-saving; show-commands; diagnostics; examples |
| `12-troubleshooting` (LifeBuoy, title "Common errors and troubleshooting") | how-the-router-reports-problems; cannot-reach-the-router; forgotten-password; settings-not-saved; no-internet; wi-fi; vpn; portal-users-cannot-sign-in; security-and-lock-out; firmware-backup-and-files; command-line-messages; getting-help. Topic sections start with "Full details:" links, then tables: Message or symptom, What it means, What to do. |
| `13-faq` (CircleHelp) | signing-in-and-accounts; internet-and-the-mobile-connection; wi-fi; vpn-and-remote-access; security-and-the-firewall; guest-portal-and-radius; firmware-backup-and-reset; the-command-line. One `## Question?` heading per question. |
| `14-glossary` (BookA) | terms-a-z: one table, Term and What it means, A to Z. |
