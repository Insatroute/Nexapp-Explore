---
title: WAN
description: Connect an Ethernet internet port over IPv6, and pass a delegated prefix on to the LAN.
menu: IPV6 > WAN
---

This page sets IPv6 on an Ethernet port that is an internet link in mode wan-dhcp or wan-static on
[Ethernet](@network/ethernet); ports in wan-pppoe mode are not offered. The port can take its IPv6
address from the provider or use a fixed one, and it can ask the provider for a prefix to use on the
LAN.

For the cellular link, IPv6 is set with **Protocol Type** on [Modem](@network/modem), not here.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **WAN Port** | The Ethernet port to set. Only ports in wan-dhcp or wan-static mode are listed, by their number: `1` is ETH1, and so on. Choosing a port loads its settings. | A port number. If no port is in one of these modes, the page says so: set one on **Network > Ethernet** first. |
| **IPv6 Mode** | Disable: no IPv6 on the port. DHCPv6 / SLAAC: take the address, gateway and DNS servers from the provider. Static: enter them yourself. | Disable (default), DHCPv6 / SLAAC, Static. |
| **Prefix Delegation** | Asks the provider for a prefix and puts its first /64 on the LAN, where the DHCPv6 server announces it. Shown for DHCPv6 / SLAAC. | A switch: **Enabled**, **Disabled** (default). |
| **IPv6 Address** | The port's address with its prefix length. Shown for Static. | For example `2001:db8:100::2/64`. Prefix length 1–128. Required. |
| **IPv6 Gateway** | The provider's IPv6 gateway. Shown for Static. | An IPv6 address. Optional. |
| **IPv6 DNS 1**, **IPv6 DNS 2** | The IPv6 DNS servers. Shown for Static. | IPv6 addresses. Optional. IPv6 DNS 2 needs IPv6 DNS 1. |

Link-local, multicast and loopback addresses are not accepted. Saving restarts the port, so its
connection drops for a moment.

**Save** applies the settings. **Refresh** reloads the page.

**IPv6 Status** shows the port's **Global Addresses**, **Gateway**, **DNS Servers**,
**Delegated Prefix** and **LAN Address from Prefix**. The last two are filled in only for the port that
holds the delegated prefix.

## Get IPv6 from the provider and use it on the LAN

1. Set the port to **wan-dhcp** on [Ethernet](@network/ethernet) and connect it.
2. Go to **IPV6 > WAN** and choose the port in **WAN Port**.
3. Set **IPv6 Mode** to **DHCPv6 / SLAAC** and turn on the **Prefix Delegation** switch.
4. Click **Save**.
5. Check **IPv6 Status**: **Global Addresses** and **Delegated Prefix** are filled in, and
   **LAN Address from Prefix** shows the LAN's new IPv6 address.
6. On [IPv6 LAN](@ipv6/lan), set **Address Assignment** to **Stateless (SLAAC, DNS by DHCPv6)** and
   click **Save**.

## Related

- [IPv6 LAN](@ipv6/lan): the LAN's IPv6 address and DHCPv6 server.
- [IPv6 Routing](@forward/ipv6-routing): static IPv6 routes.
