---
title: VRF
description: Give some interfaces a routing table of their own, so that networks on the same router stay apart.
menu: Forward > VRF
---

A VRF (virtual routing and forwarding) is a separate routing table. Interfaces you put in a VRF leave
the router's global (main) routing table: their own networks, and the traffic that arrives on them,
use the VRF's table only. Interfaces in no VRF stay in the global table, as before.

Nothing crosses from one VRF to another, or between a VRF and the global table, unless a route says
so. Use VRFs, for example, to keep customer networks apart on one router.

OSPF (IPv4) and BGP (IPv4 and IPv6) can run inside each VRF.

> [!CAUTION]
> An interface that joins a VRF leaves the global routing table. If you move the LAN or the interface
> you manage the router through, you may lose access to the router. When you tick the LAN, the
> management port or the interface you are connected through, the page warns you and asks you to
> confirm before it saves.

The page has four tabs: **VRFs & Routes**, **OSPF**, **BGP** and **Diagnostics**. At the top,
the **VRF Routing** switch turns VRF routing on (**Enabled**) or off (**Disabled**) at once, and shows when your last change was applied
(**Applied:** and the time). If the page refuses a change, it shows **Nothing was changed** and the
reason. Every **Del** on the page asks you to confirm.

## VRFs & Routes

### VRFs

The **VRFs** table lists each VRF with its **Name**, **Routing Table** number, **Member Interfaces**,
number of **Routes** and any **Problems**, with **Mod** and **Del**. Click **Add VRF**, at the bottom of
the page, to add one. **Save** stores the VRF; **Return** goes back without saving.

| Setting | What it does | Values |
|---|---|---|
| **Name** | Names the VRF. | 1–15 letters, digits, `_` or `-`. Not `global`, `default`, `main`, `local`, `all` or `lo`. |
| **Routing Table** | The number of the VRF's table. Chosen when the VRF is added; each VRF has its own. The page fills in the next free number. | 1001–1999 |
| **Member Interfaces** | The interfaces in the VRF. Tick them in their groups: **LAN & VLANs**, **WAN & 5G**, **Tunnels**, **Wi-Fi**, **Management** and **Other**. An interface that is in another VRF is greyed out, with that VRF's name. To add an interface that is not listed, type its name in the box under the groups. If you tick the interface you are connected through, the page names it. | Up to 16 interfaces. |

A member that no longer exists, for example a deleted VLAN, stays listed as missing until you untick
it. A VRF that routes of another VRF point to is marked as used by routes, and cannot be deleted.

### Routes of a VRF

Static IPv4 routes inside a VRF. Fill in the last row of the table and click **Add**; **Del** removes a
route. A route with the same prefix in the same VRF replaces the old one.

| Column | What it does | Values |
|---|---|---|
| **VRF** | The VRF the route belongs to. | |
| **Prefix** | The destination network. | IPv4 network, for example `10.10.0.0/16`. |
| **Type** | **Next hop**: through a router's address, optionally out of an interface. **Interface**: straight out of an interface. **Other VRF**: routed by another VRF's table. **Global**: routed by the global table. | Next hop, Interface, Other VRF, Global |
| **Next Hop** | With Next hop: the router's address. | IPv4 address, for example `192.168.7.254`. |
| **Interface** | With Next hop (optional) or Interface: the interface name. | 1–15 letters, digits, `_`, `.` or `-`. |
| **Target VRF** | With Other VRF: the VRF whose table routes the prefix. | Another VRF. |
| **Metric** | With Next hop or Interface: the route's metric. | 1–65535, or empty. |

### Global Routes

The opposite direction: traffic that the global routing table sends to a prefix is routed in a VRF
instead. Each row has a **Prefix** and a **Target VRF**; add one in the last row with **Add**.

> [!IMPORTANT]
> Routes between VRFs, and between a VRF and the global table, work one way only. The answers need a
> route of their own back: in the other VRF, or a route of type Global, or a global route.

## OSPF

OSPF in VRFs runs OSPF inside each VRF, on the VRF's interfaces.

The first table has one row per VRF:

| Column | What it does | Values |
|---|---|---|
| **Router ID** | The VRF's OSPF router ID. | IPv4 address. Empty: chosen automatically. |
| **Redistribute** | Routes passed into OSPF. **Static** means the VRF's own routes (Routes of a VRF). | Connected, Static, BGP |
| **State** | The OSPF neighbors and how many are Full. | |

Click **Save** on the row to apply it.

The **OSPF Network** table lists the networks OSPF runs on. OSPF runs on each VRF interface that lies
inside a listed network, in that network's area. Add a network in the last row with **Add**.

| Column | Values |
|---|---|
| **VRF** | The VRF. |
| **OSPF Network** | IPv4 network, for example `10.10.0.0/16`. |
| **Area** | 0–4294967295, or an address form such as `0.0.0.1`. |

OSPF starts in a VRF with its first network or redistribution.

## BGP

BGP in VRFs runs BGP inside each VRF. Start it with the VRF's AS number first, then add neighbors and
networks.

The first table has one row per VRF:

| Column | What it does | Values |
|---|---|---|
| **AS** | The VRF's AS number. It cannot be changed while BGP runs: to change it, click **Remove BGP**, then start BGP again. | 1–4294967295 |
| **Router ID** | The VRF's BGP router ID. | IPv4 address. Empty: chosen automatically. |
| **Redistribute** | Routes passed into BGP. **Static** means the VRF's own routes. | Connected, Static, OSPF |

**Start BGP** starts BGP with the AS number. Once it runs, the button is **Save**, and **Remove BGP**
removes BGP from the VRF after you confirm.

More tables of the BGP tab:

- **Neighbor**, **Remote AS**: the BGP neighbors of each VRF, with their **State**. A neighbor is an
  IPv4 address, or a global IPv6 address, reached in the VRF. An IPv6 neighbor exchanges IPv6 routes
  only.
- **BGP Network**: networks announced as they are. The VRF's default "unreachable" route is never
  announced.
- **Kind** and **Value**: aggregates, IPv6 and neighbor timers.

| Kind | Value |
|---|---|
| Aggregate (IPv4) | An IPv4 prefix. The options **summary-only** (announce the aggregate instead of the more specific routes) and **as-set** apply to aggregates. |
| IPv6 network | An IPv6 prefix such as `2001:db8::/32`. |
| Aggregate (IPv6) | An IPv6 prefix, with the same options. |
| IPv6 redistribute | connected or static. |
| Neighbor timers (keepalive / hold) | The neighbor's address, a keepalive of 0–65535 seconds (at most the hold time) and a hold time of 0 or 3–65535 seconds. |

## Diagnostics

Choose a VRF, or the global table, then:

- **Show routing table**, **Show OSPF** or **Show BGP**: the routes, the OSPF neighbors and routes,
  or the BGP neighbors and routes.
- Enter a **Host** (IPv4 address or host name) and click **Ping** or **Traceroute**. A test runs for
  up to 30 seconds.

Diagnostics change nothing.

> [!NOTE]
> OSPF and BGP inside VRFs need extra routing software. If the router does not have it yet, it fetches
> it from the Nexapp controller when a VRF first gets OSPF or BGP, and tries again every 10 minutes. Until then, the **State** columns show in red that the routing
> service is not running.

## Put an interface in a VRF

1. Go to **Forward > VRF**, tab **VRFs & Routes**.
2. Click **Add VRF**.
3. Enter **Name** `cust1`. Leave **Routing Table** at the number the page fills in, `1001` for the
   first VRF.
4. Under **Member Interfaces**, tick the interface, for example a customer VLAN. Do not tick the
   interface you are connected through.
5. Click **Save**. If the page asks you to confirm, you have ticked the LAN, the management port or
   the interface you are connected through: click **Cancel** unless you mean to.
6. Under **Routes of a VRF**, in the last row, choose **VRF** `cust1`, enter **Prefix** `0.0.0.0/0`,
   choose **Type** **Next hop**, enter the customer's gateway in **Next Hop**, and click **Add**.
7. On **Diagnostics**, choose `cust1` and click **Show routing table**. Then enter the gateway in
   **Host** and click **Ping**.

## Related

- [Routing Table](@status/routing-table): the global table and one table per VRF.
- [Route Filters](@forward/route-filters): filter the routes OSPF and BGP exchange in a VRF.
- [VLANs](@network/vlans): VLAN interfaces to put in VRFs.
