---
title: "Forward: routing and NAT"
description: Forward ports, translate addresses, and control how the router routes traffic, from static routes to OSPF and BGP.
icon: Route
---

The **Forward** menu decides where traffic goes once it reaches the router:

| You want to | Use |
|---|---|
| Open a port to a camera or server on the LAN, or translate addresses | [NAT](@forward/nat) |
| Reach a network through a gateway or a tunnel | [Routing](@forward/routing), [IPv6 Routing](@forward/ipv6-routing) |
| Send some traffic another way, by source, port or interface | [Policy Routing](@forward/policy-routing) |
| Keep networks apart, each with its own routing table | [VRF](@forward/vrf) |
| Learn and share routes with other routers | [RIP](@forward/rip), [OSPF](@forward/ospf), [BGP](@forward/bgp) |
| Control which routes OSPF and BGP accept and announce | [Route Filters](@forward/route-filters) |

To see the routes the router uses now, go to [Routing Table](@status/routing-table).
