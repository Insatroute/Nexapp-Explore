---
title: Show commands
description: Check the router's state from the command line: version, clock, load, interfaces, routes, the modem and connected clients.
---

Type these in privileged mode (prompt ending in `#`; type `enable` first). They only read: they change nothing.

| Command | What it shows |
|---|---|
| `show version` | Version information. |
| `show date` | The router's date and time. |
| `show ntp status` | The state of network time (NTP). |
| `show cpu utilization` | How busy the processor is. |
| `show memory` | Memory statistics. |
| `show interface` | The state of the router's interfaces. |
| `show ip route` | The routing table. |
| `show modem-information` | Information about the cellular modem. |
| `show users` | Connected clients, wired and Wi-Fi, with their health. |
| `show wifi clients` | Clients connected to the router's Wi-Fi radios. |
| `show systemlog` | The system log. |
| `show running-config` | The configuration in use. See [Modes and saving](@command-line/modes-and-saving). |
| `show startup-config` | The saved configuration. |
| `show history` | The commands you typed in this session. |
| `list` | Every command of the current mode. |

> [!TIP]
> Type `show ?` to list everything you can show, and the first letters of a word followed by Tab to complete it.

## Check the router after an installation

1. Open the command line and type `enable`.
2. Type `show version` and note the version.
3. Type `show date` and check the time. If it is wrong, see [Clock](@system/clock).
4. Type `show modem-information` to look at the cellular modem. For the full picture with signal quality, use [Status > Modem](@status/modem).
5. Type `show ip route` and check that there is a default route.
6. Type `show users` to see the connected clients.

## Related

- [Diagnostics](@command-line/diagnostics): ping, traceroute and the client check.
- The router's state in the web interface: [Basic Information](@status/basic-information), [Modem](@status/modem), [User Sessions](@status/user-sessions), [Routing Table](@status/routing-table).
