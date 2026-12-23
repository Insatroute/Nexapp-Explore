---
title: Route Filters
description: Build prefix lists and route maps, and apply them to BGP neighbours and to route redistribution.
menu: Forward > Route Filters
---

Route filters control which routes OSPF and BGP accept, announce and redistribute, and can change
their attributes. You build them in two steps:

1. Define **prefix lists** (which networks) and **route maps** (what to do with them).
2. Apply them to a BGP neighbour, or to the redistribution of routes into OSPF or BGP.

The filters work for BGP in the main routing table and for OSPF and BGP inside the VRFs.

Each table has an **Add row** button and a **Remove** button on each row. **Save** applies all four
tables and replaces the filters saved before; **Refresh** reloads the page. If a row is not valid, the
page names the table, the row and the reason, for example **Prefix lists, row 2: seq**, and saves
nothing.

## Prefix lists

Entries with the same **Name** form one list. The router checks them in order of **Seq**.

| Column | What it does | Values |
|---|---|---|
| **Name** | The list's name. | Up to 31 characters. |
| **Seq** | The entry's order in the list. | A number, for example `10`. |
| **Action** | Whether a matching route passes. | permit, deny |
| **Prefix** | The network to match. | `A.B.C.D/M`. Empty: any. |
| **ge** | Optional. Also match longer prefixes, with at least this length. Only with a prefix. | Prefix length. |
| **le** | Optional. Also match longer prefixes, up to this length. Only with a prefix. | Prefix length. |

## Route maps

Clauses with the same **Name** form one map. The router checks them in order of **Seq**. Fields you
leave empty are not set.

| Column | What it does | Values |
|---|---|---|
| **Name** | The map's name. | Up to 31 characters. |
| **Action** | Whether a matching route passes. | permit, deny |
| **Seq** | The clause's order in the map. | A number, for example `10`. |
| **Match prefix list** | The prefix list a route must match. Empty: every route. | The name of a list above. |
| **Local pref** | Sets the BGP local preference. | A number. |
| **Metric** | Sets the metric. | A number. |
| **Community** | Sets the BGP community. | `AA:NN`, for example `65001:100`. |
| **Prepend AS** | Adds this AS number to the AS path. | An AS number. |
| **Times (1-5)** | How many times to add it. Only with **Prepend AS**. | 1–5 |

## BGP neighbor filters

Apply a route map or prefix list to a BGP neighbour.

| Column | What it does | Values |
|---|---|---|
| **VRF** | Where the BGP session runs. **global** is the main routing table. | global, or a VRF |
| **Neighbor** | The neighbour's address. | IPv4 address, for example `10.1.0.2`. |
| **Direction** | **in**: routes received from the neighbour. **out**: routes sent to it. | in, out |
| **Type** | What to apply. | route-map, prefix-list |
| **List / map name** | The name of the map or list. | A name defined above. |

## Redistribution filters

Apply a route map when routes of another source are redistributed into OSPF or BGP.

| Column | What it does | Values |
|---|---|---|
| **Protocol** | The protocol that receives the routes. | bgp, ospf |
| **VRF** | Where the protocol runs. OSPF needs a VRF, not global. | global, or a VRF |
| **Redistribute** | The source of the routes. | connected, static, ospf, bgp |
| **Route map** | The map to apply. | A name defined above. |

## Announce only your own network to a provider

You peer with a provider at `198.51.100.1` and must announce only `203.0.113.0/24`.

1. Go to **Forward > Route Filters**.
2. Under **Prefix lists**, fill in an empty row (click **Add row** if there is none): **Name** `OWN`,
   **Seq** `10`, **Action** permit, **Prefix** `203.0.113.0/24`.
3. Under **Route maps**, fill in a row the same way: **Name** `TO-ISP`, **Action** permit, **Seq** `10`,
   **Match prefix list** `OWN`.
4. Under **BGP neighbor filters**, fill in a row: **VRF** global, **Neighbor** `198.51.100.1`,
   **Direction** out, **Type** route-map, **List / map name** `TO-ISP`.
5. Click **Save**.

Routes that no clause permits are not announced.

## Related

- [BGP](@forward/bgp): BGP in the main routing table.
- [VRF](@forward/vrf): OSPF and BGP inside VRFs.
