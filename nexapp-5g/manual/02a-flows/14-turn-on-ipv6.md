---
title: Turn on IPv6
description: Get IPv6 on the internet link and give the devices on the LAN IPv6 addresses.
menu: IPV6 > WAN; IPV6 > LAN; Network > Modem; Status > IPv6 Neighbours
who: Administrators.
---

IPv6 needs two things: IPv6 on the internet link, and an IPv6 prefix on the LAN that devices build their addresses from. On an Ethernet line whose provider delegates a prefix, the router takes the prefix and puts it on the LAN by itself. On the cellular link, you turn IPv6 on in the modem profile, and the LAN uses the address set on **IPV6 > LAN**. In both cases you also turn on **Address Assignment**, which is off in the factory settings.

## Who can do it

Administrators. (Guest accounts can open the pages but cannot save.)

## Before you start

- For an Ethernet line: the port must be in **wan-dhcp** or **wan-static** mode. Ports in **wan-pppoe** mode are not offered. See [Use an Ethernet port as the internet link](@flows/use-an-ethernet-internet-link).
- For an Ethernet line: ask your provider whether it delegates a prefix (DHCPv6 prefix delegation), or gives you a fixed prefix for the LAN.
- For the cellular link: ask your operator whether your SIM and APN offer IPv6.
- Saving **IPV6 > WAN** restarts the port, so its connection drops for a moment.

## Steps

**Ethernet line**

1. Go to **IPV6 > WAN** and choose the port in **WAN Port**: `1` is ETH1, and so on.
2. Set **IPv6 Mode** to **DHCPv6 / SLAAC** and turn on the **Prefix Delegation** switch.
3. Click **Save**. The port restarts.
4. Check **IPv6 Status**: **Global Addresses** and **Delegated Prefix** are filled in, and **LAN Address from Prefix** shows the LAN's new IPv6 address.
5. Go to **IPV6 > LAN**. **Delegated Prefix (WAN)** shows the prefix and the LAN address made from it. If your provider gives a fixed prefix instead, enter the LAN address in **IPV6**, for example `2001:db8:1::1/64`.
6. Set **Address Assignment** to **Stateless (SLAAC, DNS by DHCPv6)**. Leave the other boxes empty to use the defaults.
7. Click **Save**.

**Cellular link**

1. Go to **Network > Modem** and click **Mod** on the profile.
2. Set **Protocol Type** to **ipv4v6** (or **ipv6**, if your operator gives IPv6 only). Click **Save**.
3. Go to **IPV6 > LAN**. Keep the factory address in **IPV6**, or enter your own, for example `2001:db8:1::1/64`. The box must not be empty.
4. Set **Address Assignment** to **Stateless (SLAAC, DNS by DHCPv6)** and click **Save**.

> [!NOTE]
> Over the cellular link, the router does not put a delegated prefix from the operator on the LAN: the LAN uses the address in **IPV6**. The router translates the IPv6 addresses of the LAN devices to its own cellular IPv6 address, as it does for IPv4. The devices reach the internet over IPv6 this way, so the LAN prefix does not have to be one your operator gave you. On the internet, they all appear with the router's cellular IPv6 address.

## What you see after

- **Success:** on **Status > LAN**, **IPV6** shows the router's IPv6 address on the LAN, and the **IPV6 Client List** lists the devices that have an IPv6 address.
- **Status > IPv6 Neighbours** lists the devices with their **IPv6 Address**, **MAC Address** and **State**.
- On **System > Network Test**, **Ping6** to a name that has an IPv6 address, for example `www.google.com`, shows replies.

## Common errors

- **Error:** “No Ethernet port is in WAN mode (wan-dhcp / wan-static). Set a port to WAN first.”: set the port's mode on **Network > Ethernet** first.
- **Delegated Prefix** stays empty: the provider does not delegate a prefix on this line. Ask for a fixed prefix and enter it on **IPV6 > LAN**.
- **Error:** “Set the LAN IPv6 address before turning on the DHCPv6 server.”: enter **IPV6**, or wait until **Delegated Prefix (WAN)** shows a prefix.
- **Error:** “IPV6 value is illegal.”: enter the address with its prefix length from 1 to 128, for example `2001:db8:1::1/64`.
- **Error:** “Lease Time value is illegal.”: enter 120 to 86400 seconds, or leave it empty for 86400.
- **Error:** “DNS Server 1 can not be empty.”: **DNS Server 2** needs **DNS Server 1**.
- **Error:** “IPv6 Address can not be empty.”: with **IPv6 Mode** **Static** on **IPV6 > WAN**, enter the port's address with its prefix length.
- Android phones get no IPv6 address: **Address Assignment** is **Stateful (DHCPv6 address pool)**, which Android does not support. Use **Stateless (SLAAC, DNS by DHCPv6)**.
- No device on the LAN gets an IPv6 address while the guest portal runs on the LAN: the portal blocks IPv6 on the networks it guards. See [Captive Portal](@applications/captive-portal).

## Reference

See [IPv6 WAN](@ipv6/wan) and [IPv6 LAN](@ipv6/lan) for every IPv6 setting, and [Modem](@network/modem#ipv6-over-the-cellular-link) for the cellular link.
