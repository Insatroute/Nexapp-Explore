---
title: LAN
description: Set the router's IPv6 address on the LAN and how devices get their IPv6 addresses.
menu: IPV6 > LAN
---

This page gives the LAN an IPv6 prefix and runs the DHCPv6 server that tells devices how to get an
IPv6 address. You can enter the LAN address yourself, or let the router take a prefix from your
provider on an Ethernet internet port (see [IPv6 WAN](@ipv6/wan)).

Over the cellular link, the router does not put a delegated prefix from the operator on the LAN. Use
the factory **IPV6** address, or enter your own. The router translates the IPv6 addresses of the LAN devices to its own
cellular IPv6 address, so the LAN prefix does not have to come from your operator.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **IPV6** | The router's IPv6 address on the LAN, with its prefix length. It must not be in the same network as the WAN's IPv6 address. Empty removes the address. | For example `2001:db8:1::1/64`, prefix length 1–128. Factory setting `2001:d0b0:3000:3001::1/64`. |
| **Delegated Prefix (WAN)** | The prefix the router received from the provider on the WAN, and the LAN address it made from it. Shown only while the router has a delegated prefix. Read-only. | |

**DHCPv6 Server**

| Setting | What it does | Values |
|---|---|---|
| **Address Assignment** | How devices get their IPv6 address. The settings below appear when it is not Disabled. | Disabled (default), Stateless (SLAAC, DNS by DHCPv6), Stateful (DHCPv6 address pool). |
| **Pool Start Address**, **Pool End Address** | The first and last address handed out. Shown for Stateful. | Addresses inside the LAN prefix, for example `2001:db8:1::100`. Required. |
| **Advertised Prefix** | The prefix devices build their address from. Shown for Stateless. | For example `2001:db8:1::`. Optional; empty uses the prefix of the LAN IPv6 address. |
| **Lease Time** | How long a device keeps its address and settings. | 120–86400 s. Empty means 86400. |
| **DNS Server 1**, **DNS Server 2** | The IPv6 DNS servers given to devices. | IPv6 addresses. Optional; empty means the router itself. DNS Server 2 needs DNS Server 1. |

- **Stateless**: devices build their own address from the advertised prefix (SLAAC) and get the DNS
  servers by DHCPv6. It works with every device, Android phones included.
- **Stateful**: devices get an address from the pool by DHCPv6. Android devices do not support DHCPv6
  and get no IPv6 address in this mode.

**Save** applies the settings. **Refresh** reloads the page.

> [!NOTE]
> In Stateless mode, devices keep getting IPv6 addresses when the DHCP server on
> [DHCP Server](@network/dhcp-server) is off. The LAN needs an **IPV6** address, or a delegated
> prefix, before you turn on the DHCPv6 server.

## Give the LAN IPv6 addresses

1. Go to **IPV6 > LAN**.
2. Enter **IPV6**, for example `2001:db8:1::1/64`, with the prefix from your provider. If the router
   receives a delegated prefix on an Ethernet internet port, you can leave it empty.
3. Set **Address Assignment** to **Stateless (SLAAC, DNS by DHCPv6)**.
4. Leave the other boxes empty to use the defaults.
5. Click **Save**.

Devices on the LAN now get IPv6 addresses. [Status > IPv6 Neighbours](@status/ipv6-neighbours) lists
them.

## Related

- [IPv6 WAN](@ipv6/wan): IPv6 on an Ethernet internet port.
- [IPv6 Routing](@forward/ipv6-routing): static IPv6 routes.
- [IPv6 Filter](@security/ipv6-filter): firewall rules for IPv6.
