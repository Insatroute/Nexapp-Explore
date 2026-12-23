---
title: OSPF
description: Exchange routes with neighbouring routers using OSPF.
menu: Forward > OSPF
---

OSPF (Open Shortest Path First) lets the router learn routes from other OSPF routers and tell them
its own. It reacts quickly to changes and suits networks of any size. This page runs OSPF in the
router's global routing table; for OSPF inside a VRF, see [VRF](@forward/vrf).

## Settings

| Setting | What it does | Values |
|---|---|---|
| **OSPF Service** | A switch that turns OSPF on (**Enabled**) or off (**Disabled**). It takes effect at once. While OSPF is off, the other settings and the tables are greyed out, and **Save** stores nothing. | A switch: **Enabled**, **Disabled** (default). |
| **Redistribute Connected** | Announces the router's own networks over OSPF. | Enable, Disable (default) |
| **Redistribute Static** | Announces the static routes from [Routing](@forward/routing) over OSPF. | Enable, Disable (default) |
| The third **Redistribute** setting | Announces routes that other parts of the router add to its routing table, for example the routes of VPN links. | Enable, Disable (default) |

### Neighbour

A table of neighbour addresses, for neighbours that OSPF should contact directly instead of finding
them by itself. Click **+** to add a row, type the address as `A.B.C.D`, and click **Del** to remove
one. Most networks need no entries here.

### Network

A table of the networks OSPF runs on, each with its area. OSPF runs on the router's interfaces that
lie inside a listed network.

| Column | Values |
|---|---|
| **Network** | `A.B.C.D/M`, for example `192.168.6.0/24`. |
| **Area Number** | 0–65535. Area 0 is the backbone. |

Click **+** to add a row and **Del** to remove one. A row needs both a network and an area number;
**Save** drops a row that lacks one.

Buttons: **Save** applies the settings and tables. **Refresh** reloads the page.

## Join an OSPF area

1. Go to **Forward > OSPF**.
2. Turn on the **OSPF Service** switch. The page reloads with the settings ready to edit.
3. Under **Network**, click **+**. Enter the network that links you to the other OSPF routers, for
   example `10.1.1.0/30`, and **Area Number** `0`.
4. Add your LAN the same way, for example `192.168.6.0/24` in area `0`, so that the other routers
   learn it.
5. Click **Save**.
6. Check [Routing Table](@status/routing-table) for routes with the protocol OSPF.

> [!TIP]
> All routers on a link must use the same area number for that link.

## Related

- [VRF](@forward/vrf): OSPF inside a VRF, with route filters.
- [RIP](@forward/rip), [BGP](@forward/bgp): other routing protocols.
