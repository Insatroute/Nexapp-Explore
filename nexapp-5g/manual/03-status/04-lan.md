---
title: LAN
description: See the router's LAN addresses and the devices on the LAN.
menu: Status > LAN
---

This page shows the router's own addresses on the LAN and lists the devices connected to it.

## LAN Status

| Field | What it shows |
|---|---|
| **IP** | The router's IPv4 address on the LAN. |
| **IPV6** | The router's IPv6 address on the LAN, if one is set. |
| **Subnet Mask** | The LAN's subnet mask. |
| **MAC** | The router's hardware address on the LAN. |

You change these addresses on [Network > LAN](@network/lan) and [IPV6 > LAN](@ipv6/lan).

## Client List

The devices that have an IPv4 address on the LAN, on a VLAN or on an EoGRE tunnel.

| Column | What it shows |
|---|---|
| **Client Name** | The name the device gave, if any. |
| **IP Address** | The device's IPv4 address. |
| **MAC Address** | The device's hardware address. |

## IPV6 Client List

The devices on the LAN that have an IPv6 address.

## Buttons

**Refresh** reads the page again.

## Find a device on the LAN

1. Go to **Status > LAN**.
2. Find the device in **Client List** by its **Client Name** or **MAC Address**.
3. Read its **IP Address**.

To give a device the same address every time, add a static lease on [DHCP Server](@network/dhcp-server).

## Related

- [Basic Information](@status/basic-information): the **LAN** tab lists clients on the LAN and on VLANs.
- [User Sessions](@status/user-sessions): every device, with its access and health.
- [IPv6 Neighbours](@status/ipv6-neighbours): the IPv6 devices the router knows.
