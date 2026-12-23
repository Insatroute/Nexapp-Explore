---
title: LAN
description: Set the router's host name and its addresses on the local network.
menu: Network > LAN
---

The LAN is the router's local network: every Ethernet port in bridge mode and every SSID that is not in
a VLAN. On this page you set the router's address on the LAN, which LAN devices use as their gateway
and to open the web interface.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Host Name** | The router's name. | Up to 32 characters. Must start with a letter. Letters, digits and `- _ / @ . :` are allowed. Required. Factory setting `IRX100-5G`. |
| **IP1** | The router's main LAN address, with its prefix length. | An address/prefix, for example `192.168.6.1/24`. Required. Factory setting `192.168.6.1/24`. |
| **IP2**, **IP3**, **IP4** | Extra router addresses on the LAN, for devices that use another subnet on the same ports. | An address/prefix. Optional. IP1 to IP4 must all be in different subnets, otherwise the page does not save. |
| **Loopback Address** | An address of the router that does not belong to any port. | An address/prefix, for example `10.1.1.1/24`. Optional. |

**Save** stores the settings. **Refresh** reloads the page and discards changes you have not saved.

> [!NOTE]
> An account with more rights than a guest but fewer than an administrator can change the addresses
> but not the **Host Name**. A guest account can only look.

## Change the router's LAN address

1. Go to **Network > LAN**.
2. Enter the new address in **IP1**, for example `172.16.50.1/24`.
3. Click **Save**. If your browser is connected through the old address, it moves to the new address
   after a moment.
4. Make your computer take an address in the new subnet: unplug and replug its cable, or renew its
   address. A computer with a fixed address needs a new fixed address in the new subnet.
5. Sign in again at the new address, for example `http://172.16.50.1`.
6. If the DHCP server uses a custom pool, change its **Start** and **End** to the new subnet:
   see [DHCP Server](@network/dhcp-server).

> [!WARNING]
> The LAN address is the address you use to reach the web interface. Write down the new address before
> you save. Settings that name addresses in the old subnet (custom DHCP pool, static leases, firewall
> rules) are not changed for you: update them too.

## Add a second subnet to the LAN

1. Go to **Network > LAN**.
2. Enter a router address in another subnet in **IP2**, for example `172.16.60.1/24`.
3. Click **Save**.

Devices with a fixed address in that subnet can now use `172.16.60.1` as their gateway. To give a group
of ports or an SSID a network of its own, use [VLANs](@network/vlans) instead.

## Related

- [DHCP Server](@network/dhcp-server): the addresses the router hands out on the LAN.
- [Ethernet](@network/ethernet): take a port out of the LAN.
- [IPv6 LAN](@ipv6/lan): the LAN's IPv6 address.
