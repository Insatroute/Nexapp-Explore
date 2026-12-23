---
title: RIP
description: Exchange routes with neighbouring routers using RIP.
menu: Forward > RIP
---

RIP (Routing Information Protocol) lets the router learn routes from its neighbours and tell them
its own. It suits small networks. For larger networks use [OSPF](@forward/ospf).

## Settings

| Setting | What it does | Values |
|---|---|---|
| **RIP Service** | A switch that turns RIP on (**Enabled**) or off (**Disabled**). It takes effect at once. While RIP is off, the other settings and the tables are greyed out, and **Save** stores nothing. | A switch: **Enabled**, **Disabled** (default). |
| **Redistribute Connected** | Announces the router's own networks over RIP. | Enable, Disable (default) |
| **Redistribute Static** | Announces the static routes from [Routing](@forward/routing) over RIP. | Enable, Disable (default) |
| The third **Redistribute** setting | Announces routes that other parts of the router add to its routing table, for example the routes of VPN links. | Enable, Disable (default) |

### Neighbour

A table of neighbour addresses. RIP exchanges updates directly, router to router, with each
neighbour. Click **+** to add a row, type the address as `A.B.C.D`, and click **Del** to remove one.

### Network

A table of networks as `A.B.C.D/M`. Only interfaces inside a listed network send and receive RIP
updates. Click **+** to add a row and **Del** to remove one.

Buttons: **Save** applies the settings and tables. **Refresh** reloads the page.

## Share routes with a neighbour router

1. Go to **Forward > RIP**.
2. Turn on the **RIP Service** switch. The page reloads with the settings ready to edit.
3. Under **Network**, click **+** and enter the network that links you to the neighbour, for example
   `192.168.6.0/24`.
4. If the neighbour needs updates sent straight to it, click **+** under **Neighbour** and enter its
   address, for example `192.168.6.254`.
5. Set **Redistribute Connected** to **Enable** to announce your own networks.
6. Click **Save**.
7. After a minute, check [Routing Table](@status/routing-table) for routes learned from the neighbour.

## Related

- [OSPF](@forward/ospf), [BGP](@forward/bgp): other routing protocols.
- [Routing Table](@status/routing-table): the routes in use.
