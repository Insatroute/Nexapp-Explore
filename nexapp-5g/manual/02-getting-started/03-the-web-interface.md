---
title: The web interface
description: The parts of every page: the top bar, the menu, the tabs, the buttons and how pages refresh.
---

Every page of the web interface has the same layout. Once you know it, you can find any setting from the menu path this manual gives, such as **Network > LAN**.

## Page layout

| Part | Where | What it holds |
|---|---|---|
| Top bar | Across the top | The logo, the **NXP-CLI** button, the router's clock and your account menu. |
| Menu | Down the left side | The menu groups: **Status**, **Network**, **IPV6**, **Applications**, **VPN**, **Forward**, **Security** and **System**. |
| Tabs | Above the page | The pages of the menu group you chose, in groups of related pages. |
| Page | In the middle | The settings or status of the page you chose. |
| Footer | At the bottom | The copyright line. |

## The top bar

| Item | What it does |
|---|---|
| **NXP-CLI** | Opens the **NXP-CLI Console**, a command-line window over the current page. Press Enter in it to start. An administrator is signed in at once; other accounts are asked for a user name and password. See [Opening the command line](@command-line/opening-the-command-line). |
| Clock | The router's date and time, for example **Time: Tue Dec 22 10:15:02 IST 2026**. It moves on every second. You set the time and time zone on [System > Clock](@system/clock). |
| Account menu | Shows your user name. Click it for **Account settings** (opens [System > Account](@system/account)), **Toggle theme** and **Sign out**. |

The console window has two buttons: **–** makes it small, and **×** (or the Esc key) closes it. It stays open when you move to another page or reload the page, and shows the same command-line session again. Closing it clears the window.

## The menu and the tabs

1. Click a group in the left menu, for example **Network**.
2. The group's pages appear as tabs above the page. Related tabs are grouped together.
3. Click a tab, for example **LAN**, to open the page.

| Menu group | What it holds | Chapter |
|---|---|---|
| **Status** | What the router is doing now | [Status](@status) |
| **Network** | Ports, LAN, VLANs, Wi-Fi, the modem, failover, DHCP, QoS | [Network](@network) |
| **IPV6** | IPv6 on the LAN and the WAN | [IPv6](@ipv6) |
| **Applications** | Services such as SNMP, SMS, RADIUS, the captive portal and DDNS | [Applications](@applications) |
| **VPN** | VPN tunnels and servers | [VPN](@vpn) |
| **Forward** | NAT and routing | [Forward](@forward) |
| **Security** | Filters, the firewall and management access | [Security](@security) |
| **System** | Logs, clock, accounts, tests, firmware and backups | [System](@system) |

## Common buttons

| Button | What it does |
|---|---|
| **Save** | Stores the page's settings and applies them. The router keeps them after a restart: there is no separate step to save the configuration. |
| **Refresh** | Reads the page's values from the router again. Changes you have not saved are lost. |
| **Add** | Opens a form for a new entry in a list. |
| **Mod** | Opens the form of that row, to change it. |
| **Del** | Deletes that row. |
| Row switch | Turns that row on (**Enabled**) or off (**Disabled**) without deleting it. |
| **Return** | Leaves an add or change form and goes back to the list. |

## How pages update

- A Status page reloads itself every 15 seconds while the browser tab is in front, you are not typing and the NXP-CLI console is closed.
- [Basic Information](@status/basic-information), [Traffic Statistics](@status/traffic-statistics), [User Sessions](@status/user-sessions), [Wi-Fi Clients](@status/wi-fi-clients), [Client Trace](@status/client-trace) and [Wi-Fi Sniffer](@status/wi-fi-sniffer) update their figures live, without reloading.
- A settings page shows the values it had when you opened it. Click **Refresh** to read them again.

## Light and dark theme

Click your user name, then **Toggle theme**, to switch between a light and a dark page. Until you choose, the web interface follows your computer's light or dark setting. Your choice is remembered in that browser.

## Guest accounts

A guest account sees the same menu. Fields are greyed out and cannot be changed, and action buttons are disabled or hidden. A guest account cannot use the pages this manual marks "Administrators only."

## Related

- [Signing in](@getting-started/signing-in).
- [Signing out and sessions](@getting-started/signing-out-and-sessions).
- [About this manual](@introduction/about-this-manual): how the manual names pages and buttons.
