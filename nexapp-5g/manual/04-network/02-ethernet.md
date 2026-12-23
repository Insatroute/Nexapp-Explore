---
title: Ethernet
description: Choose what each Ethernet port does: part of the LAN, a separate LAN, a VLAN or an internet (WAN) link.
menu: Network > Ethernet
---

The router has five Ethernet ports, ETH0 to ETH4. On the case, ETH0 is marked WAN, and ETH1 to
ETH4 are marked LAN1 to LAN4. Each port works in one mode. By default a
port is in **bridge** mode: it is part of the LAN. Change the mode to connect a port to an internet
line (fibre, cable or DSL modem), or to give the port a network of its own.

## The port list

| Column | Shows |
|---|---|
| **Ethernet Name** | The port: ETH0 (marked WAN on the case), or ETH1 to ETH4 (marked LAN1 to LAN4). |
| **Interface Name** | The router's own name for the port. Other pages list the port under this name. A port in bridge mode has none (---). |
| **Mode** | The port's mode (see below). |
| **IP Address** | The port's address: the one you set, or for wan-dhcp and wan-pppoe the one the provider gave. |
| **Detail** | lan mode: whether DHCP is on. vlan mode: the VLAN type and ID, and DHCP. wan-static: the gateway and DNS server. |
| **Status** | Whether the port has a link (up or down). |
| **Operation** | **Mod** opens the port's settings. |

## Modes

| Mode | What the port does |
|---|---|
| **bridge** | Part of the LAN, with the router's LAN address. The default. Saving a port in this mode clears its IP and DHCP settings. |
| **lan** | A separate LAN with its own subnet and its own DHCP server. The router keeps it apart from the main LAN by itself: you do not set a VLAN ID. **Zone** is set to LAN for you. |
| **vlan** | Carries one VLAN, tagged or untagged, with its own address. |
| **wan-static** | An internet link with a fixed address from your provider. |
| **wan-dhcp** | An internet link that gets its address from your provider automatically. |
| **wan-pppoe** | An internet link that signs in with a PPPoE user name and password. |

## Settings

Click **Mod** on a port. The form shows only the settings its mode uses.

**Basic Settings**

| Setting | What it does | Values |
|---|---|---|
| **ID** | The port number (0 for ETH0, 1 for ETH1, and so on). | Read-only. |
| **Mode** | What the port does. | bridge (default), lan, vlan, wan-static, wan-dhcp, wan-pppoe. |
| **Zone** | The firewall zone of the port. See [Zone Firewall](@security/zone-firewall). | NONE (default), LAN, WAN, DMZ, GUEST. |
| **Sla Check** | Turns the SLA check of this port on or off. | disable (default), enable. |
| **Description** | Your note about the port. | Up to 128 characters. |
| **IP** | The port's address. Modes lan, vlan and wan-static. | An address/prefix, for example `203.0.113.10/24`. Required. |
| **Gateway** | Your provider's gateway. Mode wan-static. | An IPv4 address. Required. |
| **DNS** | Your provider's DNS server. Mode wan-static. | An IPv4 address. Required. |
| **DNS2** | A second DNS server. Mode wan-static. | An IPv4 address. Optional. |

**VLAN** (mode vlan)

| Setting | What it does | Values |
|---|---|---|
| **Type** | untagged: the port's frames carry no VLAN tag. tagged: the frames carry the VLAN tag, for a link to a switch that expects it. | untagged (default), tagged. |
| **VID** | The VLAN ID. It must not be used on **Network > VLANs**. | 2–4089. Required. |

**DHCP** (modes lan and vlan)

| Setting | What it does | Values |
|---|---|---|
| **DHCP** | enable: the router hands out addresses on this port. relay: the router passes DHCP requests to another server. | enable, disable (default), relay. |
| **DHCP Pool Start**, **DHCP Pool End** | The first and last address handed out. | IPv4 addresses in the port's subnet. Required when DHCP is enable. |
| **DHCP Gateway** | The gateway given to devices. Usually the port's own address. | An IPv4 address. Required when DHCP is enable. |
| **DHCP DNS** | The DNS server given to devices. | An IPv4 address. Required when DHCP is enable. |
| **DHCP Relay Interface** | The interface through which the DHCP server is reached. | A router interface. When DHCP is relay. |
| **DHCP Relay Server** | The DHCP server's address. | An IPv4 address. When DHCP is relay. |

**PPPoE Setting** (mode wan-pppoe)

| Setting | What it does | Values |
|---|---|---|
| **Service Name** | The PPPoE service name. Enter it only if your provider gives you one. | Up to 64 characters. Optional. |
| **Username**, **Password** | Your PPPoE login from your provider. | Up to 64 characters each. Required. |

**Other Options**

| Setting | What it does | Values |
|---|---|---|
| **MTU** | The largest packet the port sends. Not shown in bridge mode. | 1–1500. Default 1500. |

> [!WARNING]
> Do not change the mode of the port your computer is connected to. As soon as you save, the port
> leaves the LAN and you lose the connection to the web interface. Connect through another LAN port
> first.

## Use a port as an internet link (automatic address)

1. Go to **Network > Ethernet** and click **Mod** on the port, for example ETH1.
2. Set **Mode** to **wan-dhcp** and **Zone** to **WAN**.
3. Click **Save**.
4. Connect the port to your provider's modem or fibre terminal.
5. Check the port's row: **Status** shows up and **IP Address** shows the address from your provider.

For a fixed address, choose **wan-static** instead and enter **IP** (for example `203.0.113.10/24`),
**Gateway** (for example `203.0.113.1`) and **DNS** from your provider. For a PPPoE line, choose
**wan-pppoe** and enter **Username** and **Password**.

> [!IMPORTANT]
> A new internet port does not carry internet traffic by itself: the router keeps using the
> **Default Route** set on [Network Type](@network/network-type), which is the cellular modem at the
> factory. Make the port the default route there, or use it with
> [Link Backup](@network/link-backup) or [Load Balance](@network/load-balance).

## Make a port a separate LAN

1. Go to **Network > Ethernet** and click **Mod** on the port, for example ETH4.
2. Set **Mode** to **lan**.
3. Enter **IP**, for example `172.16.20.1/24`.
4. Set **DHCP** to **enable**. Enter **DHCP Pool Start** `172.16.20.100`, **DHCP Pool End**
   `172.16.20.199`, **DHCP Gateway** `172.16.20.1` and **DHCP DNS** `172.16.20.1`.
5. Click **Save**.

Devices on that port now get addresses in `172.16.20.0/24`. To control traffic between this network
and the main LAN, use [Zone Firewall](@security/zone-firewall).

## Related

- [VLANs](@network/vlans): put several ports and SSIDs in one VLAN.
- [Network Type](@network/network-type): choose the internet link.
- [IPv6 WAN](@ipv6/wan): IPv6 on an Ethernet internet port.
