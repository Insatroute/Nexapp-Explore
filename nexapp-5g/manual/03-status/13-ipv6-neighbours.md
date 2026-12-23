---
title: IPv6 Neighbours
description: See the IPv6 devices the router has found on its networks, with their hardware address and state.
menu: Status > IPv6 Neighbours
---

This page shows the router's **IPv6 Neighbour Table**: the IPv6 devices the router has found on the networks it is connected to. Use it to check that an IPv6 device on the LAN, or the IPv6 gateway on the WAN, can be reached.

## Columns

| Column | What it shows |
|---|---|
| **IPv6 Address** | The neighbour's IPv6 address. |
| **MAC Address** | The neighbour's hardware address. |
| **Interface** | The router's name for the network the neighbour is on. |
| **Router** | Whether the neighbour is a router. |
| **State** | Whether the router can reach the neighbour now (its reachability state). |

## Buttons

**Refresh** reads the table again.

## Check an IPv6 device on the LAN

1. Go to **Status > IPv6 Neighbours**.
2. Find the device by its **MAC Address**.
3. Read its **IPv6 Address** and check its **State**.

If the device is not listed, check that IPv6 is set up on [IPV6 > LAN](@ipv6/lan), then ping the device from [Network Test](@system/network-test) with **Ping6**.

## Related

- [LAN](@ipv6/lan) and [WAN](@ipv6/wan): IPv6 settings.
- [LAN](@status/lan): the **IPV6 Client List**.
