---
title: Proxy ARP
description: Let the router answer ARP requests for hosts it reaches through another interface.
menu: Network > Proxy ARP
---

With proxy ARP on an interface, the router answers ARP requests that arrive there for addresses it can
route to through a different interface. Use it when hosts with a wide netmask, or in different subnets,
must reach each other through the router.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Interfaces** | One tick box per interface, listed under the router's own interface names. An Ethernet port has the name in the **Interface Name** column of [Ethernet](@network/ethernet). The LAN has the name of the first **IP Pool** choice on [DHCP Server](@network/dhcp-server). The list also shows the router's other internal links, for example one box for each Ethernet port under a short name of its own. Tick an interface to turn proxy ARP on there. | Ticked, not ticked. |

**Save** applies the choice. **Refresh** reloads the page.

## Turn on proxy ARP

1. Go to **Network > Proxy ARP**.
2. Tick the interface on which the hosts ask, for example the LAN.
3. Click **Save**.

> [!CAUTION]
> Turn proxy ARP on only where you need it. On an interface towards a network you do not control, the
> router may answer for addresses that belong to other devices.

## Related

- [Routing](@forward/routing): routes to the other networks.
