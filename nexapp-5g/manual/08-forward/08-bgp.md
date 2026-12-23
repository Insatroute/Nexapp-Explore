---
title: BGP
description: Exchange routes with BGP neighbours, such as a provider or a data centre, in the router's main routing table.
menu: Forward > BGP
---

BGP (Border Gateway Protocol) exchanges routes between networks, for example with a service
provider, a data centre or another site. This page runs BGP in the router's main routing table. For
BGP inside a VRF, see [VRF](@forward/vrf).

Neighbours with an IPv4 address exchange IPv4 routes; neighbours with an IPv6 address exchange IPv6
routes. To set communities, local preference or AS-path prepending, use route maps on
[Route Filters](@forward/route-filters).

## BGP (main routing table)

The first box of the page holds the configuration.

| Setting | What it does | Values |
|---|---|---|
| **BGP** | A switch that turns BGP on or off. **Disabled** stops BGP and keeps its settings. Takes effect when you click **Save**. | A switch: **Enabled**, **Disabled** (default). |
| **Local AS** | This router's AS number. Required while BGP is on. | 1–4294967295 |
| **Router ID** | Optional. The router's BGP identifier. | IPv4 address. Empty: chosen automatically. |

To remove BGP completely: turn **BGP** off (**Disabled**), empty **Local AS**, and click **Save**.

### Neighbors

Up to 16 neighbours. The first row is always shown; click **Add Neighbor** for another row and
**Remove** to delete one.

| Column | What it does | Values |
|---|---|---|
| **Neighbor Address** | The address the neighbour connects from: its interface address, not its router ID. | IPv4 or IPv6 address. |
| **Remote AS** | The neighbour's AS number. | 1–4294967295 |
| **Keepalive (s)** | Optional. Time between keepalive messages. | Seconds. Fill in both timers or neither. Empty: 60. |
| **Hold Time (s)** | Optional. Time without messages before the neighbour counts as down. | Seconds. Empty: 180. |
| **State** | The session's current state, or **No session yet**. **Not running** means BGP itself is not running. | |

### Networks Announced

The networks this router announces. Click **Add Network** for another row and **Remove** to delete
one.

| Column | Values |
|---|---|
| **Prefix** | IPv4 or IPv6 prefix, for example `192.168.6.0/24` or `2001:db8:1::/48`. The route must already be in the routing table. |

### Aggregates

Summary routes that stand for several more specific routes. Click **Add Aggregate** for another row
and **Remove** to delete one.

| Column | What it does |
|---|---|
| **Prefix** | The summary prefix. |
| **Summary Only** | Announce the aggregate instead of the more specific routes. |
| **AS Set** | Announce the aggregate with the AS set of the routes it covers. |

### Redistribute into BGP

Tick the route sources to announce over BGP:

- **IPv4**: **Connected**, **Static**, **OSPF**.
- **IPv6**: **Connected**, **Static**.

Buttons: **Save** applies the configuration. If a value is not valid, the page says which one and
saves nothing. **Refresh** reloads the page and the status.

> [!NOTE]
> BGP needs extra routing software. If the router does not have it yet, it fetches it from the Nexapp
> controller the first time BGP is turned on, and tries again every 10 minutes. Until then, **State**
> shows **Not running**.

## BGP Status

Shows a summary (**Router ID**, **Local AS**, **Neighbors Established**, **IPv4 Prefixes**, **IPv6
Prefixes**), then the neighbours with their state, how long the session has been up or down, and the
prefixes received and sent, followed by the BGP routes. When BGP is off it says "BGP is off."; when it is
disabled, it reminds you that the settings are kept.

## Peer with a provider

The provider gives you AS `64500` and peers from `198.51.100.1` with AS `64496`. You announce
`203.0.113.0/24`.

1. Go to **Forward > BGP**.
2. Turn on **BGP** and enter **Local AS** `64500`.
3. In the first row under **Neighbors**, enter **Neighbor Address** `198.51.100.1` and **Remote AS**
   `64496`.
4. In the first row under **Networks Announced**, enter **Prefix** `203.0.113.0/24`. Check that this
   route is in the routing table first, for example as a static route on [Routing](@forward/routing).
5. Click **Save**.
6. Click **Refresh** until, under **BGP Status**, the neighbour's **State** shows Established and
   prefixes are received.

## Related

- [Route Filters](@forward/route-filters): prefix lists and route maps for the neighbours.
- [VRF](@forward/vrf): BGP inside a VRF.
- [Routing Table](@status/routing-table): the routes BGP added.
