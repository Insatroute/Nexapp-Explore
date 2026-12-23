---
title: Routing Table
description: See every route the router uses, in the main table and in each VRF, with the protocol that made it.
menu: Status > Routing Table
---

This page shows the routes the router uses to forward traffic. The **Default routing table** comes first. Then each VRF set up on [VRF](@forward/vrf) has its own table, headed with **VRF**, its name and its table number.

## Columns

| Column | What it shows |
|---|---|
| **Network** | The destination network. |
| **Subnet Mask** | The destination's subnet mask. |
| **Gateway** | The next router on the way. A network the router is directly connected to has no gateway. |
| **Interface** | The router's name for the network the route uses. |
| **Metric** | The route's cost. When two routes to the same network exist, the one with the lower metric is used. |
| **Protocol** | Where the route comes from, for example **Connected**, **Static**, **DHCP** or **OSPF**. |

A table with many routes ends with "... more routes not shown". A table without routes shows "No routes".

## Buttons

**Refresh** reads the routes again.

## Check the route to the internet

1. Go to **Status > Routing Table**.
2. In the **Default routing table**, find the row with **Network** `0.0.0.0` and **Subnet Mask** `0.0.0.0`: the default route.
3. Check its **Gateway** and **Interface**. They show which link carries internet traffic now.

If the default route is missing, check the internet link on [Status > Modem](@status/modem), and the **Default Route** on [Network Type](@network/network-type).

## Check that a route was learned

1. Find the remote network in **Network**.
2. Check **Protocol**: for example **OSPF** for a route learned from an OSPF neighbour, **Static** for a route you added.

## Related

- [Routing](@forward/routing): add static routes.
- [Policy Routing](@forward/policy-routing): route by source or other rules.
- [OSPF](@forward/ospf), [BGP](@forward/bgp), [RIP](@forward/rip): routing protocols.
- [Basic Information](@status/basic-information): the **Route** tab.
