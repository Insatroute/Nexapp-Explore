---
title: Basic Information
description: The router's overview: internet connection, system health, clients, VLANs, routes, sessions and traffic.
menu: Status > Basic Information
---

This is the page that opens after you sign in. It gives a live overview of the router on six tabs: **System**, **LAN**, **VLAN**, **Route**, **Session** and **Traffic**.

At the top right:

- **Live**: the dot is green while new data is arriving from the router.
- **Refresh**: reads every figure again at once.

The page opens on the tab you used last in that browser tab.

## System tab

The figures on this tab update every 3 seconds.

| Card | Field | What it shows |
|---|---|---|
| **Connectivity** | Internet state | **Internet** / **Connected** when the router reaches the internet; **No Uplink** / **No Internet** when it does not. |
| | **WLAN Clients** | The number of devices connected over Wi-Fi. |
| | **LAN Clients** | The number of devices on the LAN. |
| **System Information** | **CPU**, **RAM** | How busy the processor is and how much memory is in use, as rings. |
| | **Host Name** | The router's name, set on [Network > LAN](@network/lan). |
| | **Router SN** | The router's serial number. |
| | **Model** | The model, IRX100-5G. |
| | **Hardware Version** | The hardware version. |
| | **Software Version** | The firmware version the router runs. |
| | **Uptime** | How long the router has run since it last started. |
| **LAN** | **IP Address**, **Subnet Mask** | The router's main LAN address. |
| **Wi-Fi** | **SSID**, **Mode** | The 2.4 GHz radio's Wi-Fi network name, and its mode: **AP** or **Station**. The card always shows the 2.4 GHz radio, also when the 5 GHz radio is on. |

## LAN tab

The **LAN Clients** table lists the devices on the router's networks.

| Column | What it shows |
|---|---|
| **Hostname** | The name the device gave, if any. |
| **IP Address** | The device's address. |
| **MAC Address** | The device's hardware address. |
| **Network** | Where the device is: **LAN**, a VLAN (for example **VLAN 10**), or **EoGRE**. |

## VLAN tab

The **VLANs** table has one row for each VLAN set up on [Network > VLANs](@network/vlans).

| Column | What it shows |
|---|---|
| **VLAN** | The VLAN ID. |
| **Status** | **Up**, **Up (switched only)** (the ports have a link and pass traffic between them, but the router itself does not route on the VLAN), **Down**, **No link** (no member port has a link) or **No ports** (the VLAN has no member port). Under it, how many of the VLAN's ports have a link, for example "2 of 3 ports linked". |
| **Router IP** | The router's address on the VLAN. |
| **Ports** | The member ports, each marked **T** (tagged) or **U** (untagged), with the port's link speed. |
| **DHCP** | **On** when the router gives out addresses on this VLAN, otherwise **Off**. |
| **Clients** | The number of devices on the VLAN. |
| **Rx Rate**, **Tx Rate** | The current receive and send rates. |
| **Rx / Tx Total** | The data received and sent. |
| **Errors / Drops** | Errors and dropped packets. |

The **VLAN Clients** table below it lists the devices on each VLAN.

## Route tab

The main routes the router uses now.

| Column | What it shows |
|---|---|
| **Destination** | The destination network. |
| **Genmask** | The destination's subnet mask. |
| **Gateway** | The next router on the way, if any. |
| **Interface** | The router's name for the network the route uses. |
| **Metric** | The route's cost. When two routes match, the lower metric wins. |
| **Flags** | The route's flags. |

For every routing table, with its protocol, see [Routing Table](@status/routing-table).

## Session tab

The connections passing through the router now.

- **Active Sessions**: the number of connections, and the most the router can track.
- The filter box: type a protocol, an IP address, a port or a state to show only matching connections.

| Column | What it shows |
|---|---|
| **Proto** | The protocol, for example TCP or UDP. |
| **Source** | The address and port that opened the connection. |
| **Destination** | The address and port it goes to. |
| **State** | The connection's state. |
| **Bytes** | The data the connection has carried. |

## Traffic tab

- **WAN Upload**, **WAN Download**: the current rates on the internet side.
- **LAN Upload**, **LAN Download**: the current rates on the LAN.
- A chart for the WAN and one for the LAN, over the range you choose: 5 min, 10 min, 15 min, 1 h, 24 h or 7 d. On the 1 h, 24 h and 7 d ranges, a dotted line shows the peak, the highest 3-second rate. The range you choose is remembered in that browser.
- **Per interface ›** opens [Traffic Statistics](@status/traffic-statistics), with a chart for each interface.

## Check that the router is online

1. Go to **Status > Basic Information** and open the **System** tab.
2. Check that **Connectivity** shows **Internet** and **Connected**.
3. If it shows **No Uplink**, check the cellular link on [Status > Modem](@status/modem), or see [No internet](@troubleshooting/no-internet).

## Find the details Nexapp support asks for

1. Open the **System** tab.
2. Note **Model**, **Router SN**, **Hardware Version** and **Software Version**.

## Find a device's address

1. Open the **LAN** tab.
2. Find the device by its **Hostname** or **MAC Address**, and read its **IP Address**.

## Related

- [Traffic Statistics](@status/traffic-statistics): traffic for each interface.
- [User Sessions](@status/user-sessions): every device and its access.
- [LAN](@status/lan): the LAN address and client list.
