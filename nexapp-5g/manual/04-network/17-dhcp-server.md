---
title: DHCP Server
description: Hand out addresses, gateway and DNS servers to devices on the LAN, reserve fixed addresses, or relay requests to another server.
menu: Network > DHCP Server
---

The router's DHCP server gives each device on the LAN an address, the gateway and the DNS servers. It
is on at the factory and hands out addresses in `192.168.6.0/24` with a lease of one hour. VLANs and
ports with their own LAN have their own DHCP settings, on [VLANs](@network/vlans) and
[Ethernet](@network/ethernet).

## Settings

| Setting | What it does | Values |
|---|---|---|
| **DHCP Server** | Turns the DHCP server on or off. Takes effect when you flip it. While it is off, the settings below are greyed out. | A switch: **Enabled** (factory setting), **Disabled**. |
| **DHCP Mode** | server: the router hands out addresses. relay: the router passes requests to another DHCP server. | server (default), relay. |
| **DHCP Relay Server** | The other DHCP server. Shown in relay mode. | An IPv4 address. Required. |
| **DHCP Relay Interface** | The interface through which that server is reached. Shown in relay mode. | A router interface or VPN tunnel. |

**Basic Settings** (server mode):

| Setting | What it does | Values |
|---|---|---|
| **Domain Name** | The domain given to devices. | Up to 32 letters, digits, `-`, `.`, `_` and `/`, starting with a letter. Optional. |
| **IP Pool** | The addresses handed out. The first choice, labelled with the LAN's internal name, uses the LAN's subnet. custom: only the range from **Start** to **End**. | The LAN, custom. |
| **Start**, **End** | The first and last address of a custom pool. Shown when **IP Pool** is custom. They must be in the LAN's subnet, must not be the router's LAN address or the broadcast address, and **End** must not be lower than **Start**. | IPv4 addresses. Required for custom. |
| **Gateway Type** | The gateway given to devices. default: the router chooses. An interface: that interface's address. custom: the **Gateway** you enter. | default (factory setting), an interface, custom. |
| **Gateway** | The gateway for custom. Shown when **Gateway Type** is custom. | An IPv4 address. Required for custom. |
| **DNS Type** | The DNS servers given to devices. default: the router chooses. An interface: that interface's DNS servers. custom: **DNS1** and **DNS2**. | default (factory setting), an interface, custom. |
| **DNS1**, **DNS2** | The DNS servers for custom. Shown when **DNS Type** is custom. Make sure they can be reached. | IPv4 addresses. DNS1 required, DNS2 optional. |
| **Lease Time** | How long a device keeps its address before it must renew it. | 120–86400 s. Required. Factory setting 3600 (one hour). |

**Save** applies the settings. **Refresh** reloads the page.

## Fixed addresses (static leases)

A static lease always gives the same address to one device, identified by its MAC address. This
section is hidden in relay mode. Enter:

| Setting | What it does | Values |
|---|---|---|
| **IP** | The address the device always gets. | An IPv4 address in the LAN's subnet, not the router's LAN address or the broadcast address. Each address can be listed once. Required. |
| **MAC** | The device's MAC address. | For example `00:1A:4D:34:B1:8E`. Each MAC can be listed once. Required. |
| **Name** | A name to recognise the entry. | Up to 32 characters. Optional. |

Click **Add** to add the entry to the table, which shows the **IP**, **MAC** and **Name** of each
entry. **Delete** on a row removes it. The table holds up to 10 entries.

## Give a printer a fixed address

1. Find the printer's MAC address on its label or settings page.
2. Go to **Network > DHCP Server**.
3. Enter **IP** `192.168.6.20`, the printer's **MAC**, and **Name** `printer`.
4. Click **Add**.
5. Restart the printer, or renew its address, so that it takes the new address.

## Hand out only part of the subnet

1. Go to **Network > DHCP Server**.
2. Set **IP Pool** to **custom**.
3. Enter **Start** `192.168.6.100` and **End** `192.168.6.200`.
4. Click **Save**.

Addresses outside the pool, such as `192.168.6.2` to `192.168.6.99`, are free for devices with a fixed
address.

## Use a central DHCP server

1. Go to **Network > DHCP Server**.
2. Set **DHCP Mode** to **relay**.
3. Enter **DHCP Relay Server**, for example `10.1.1.10`, and choose the **DHCP Relay Interface** that
   leads to it, for example a VPN tunnel to the head office.
4. Click **Save**.

> [!NOTE]
> The IPv6 DHCP server on [IPv6 LAN](@ipv6/lan) works only while this DHCP server is on.

## Related

- [LAN](@network/lan): the LAN's address and subnet.
- [Static DNS](@network/static-dns): names for your devices.
- [Status > LAN](@status/lan): the devices that have an address.
