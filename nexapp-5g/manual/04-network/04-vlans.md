---
title: VLANs
description: Split the LAN into VLANs, each with its ports, its own router address and an optional DHCP server.
menu: Network > VLANs
---

A VLAN is a separate network that shares the router's ports with the LAN. Give a VLAN ports and,
if the router should route it, an address and a DHCP pool. Wi-Fi SSIDs can join a VLAN too, from the
[WLAN](@network/wlan) page; a VLAN can have SSIDs only and no Ethernet port.

- VLAN 1 is the LAN itself, and VLANs 4090 to 4094 are used by the WAN ports. A VLAN you create takes
  an ID from 2 to 4089.
- The router holds up to 14 VLANs.

## The VLAN list

| Column | Shows |
|---|---|
| **VID** | The VLAN ID. |
| **Address** | The router's address on the VLAN, if it has one. |
| **DHCPS** | The DHCP pool (start - end) when the router's DHCP server runs on the VLAN, otherwise OFF. |
| **Tagged Ports**, **Untagged Ports** | The member ports. |
| **Status** | Up, Down, or No port. |
| **Clients** | The number of devices on the VLAN. |
| **RX / TX** | Traffic received and sent. |
| **Operation** | **Mod** edits the VLAN, **Del** deletes it. |

**Add** creates a VLAN. **Refresh** reloads the list.

## Settings

**VLAN and Ports**

| Setting | What it does | Values |
|---|---|---|
| **VLAN ID** | The VLAN's number. It must not exist already, and no Ethernet port in vlan mode may use it. You cannot change it later. | 2–4089. Required. |
| **Ports** | One row per port, ETH0 to ETH4, with what the port is **Used as** now. Choose how each port joins the VLAN. | Not a member, Untagged, Tagged. |

- **Untagged**: the port's untagged traffic belongs to this VLAN. Use it for a computer or any device
  without VLAN support. The port leaves the LAN. A port can be untagged in one VLAN only.
- **Tagged**: the port carries this VLAN's frames with the VLAN tag and stays in the LAN for untagged
  traffic. Use it for a trunk to a managed switch or access point.
- Only ports in bridge mode can join a VLAN. A port that is a WAN port, has its own LAN or VLAN, or is
  disabled shows why, with a link to **Network > Ethernet** where you can set it back to bridge.

**Router Address and DHCP**

| Setting | What it does | Values |
|---|---|---|
| **Address** | The router's address on the VLAN. With an address, the router routes the VLAN as its own subnet. Leave it empty for a VLAN that only joins ports (layer 2 only). | An address/prefix, for example `172.16.10.1/24`, with a prefix length from 1 to 30. Must not overlap another VLAN's subnet. |
| **DHCP Server** | Hands out addresses on the VLAN. Needs an **Address**. The DHCP settings below appear when it is Enable. | Enable, Disable (default). |
| **DHCP Pool Start**, **DHCP Pool End** | The first and last address handed out. They must be in the VLAN's subnet, Start must not be after End, and the pool must not include the router's own address. When the pool is empty, the page fills in a pool for the **Address** (`.100` to `.199` in a /24); you can change it. | IPv4 addresses. Required when the DHCP server is on. |
| **DHCP Gateway** | The gateway given to devices. | An IPv4 address. Leave empty to use the VLAN address. |
| **DHCP DNS** | The DNS server given to devices. | An IPv4 address. Leave empty to use the VLAN address. |
| **DHCP DNS 2** | A second DNS server for the devices. | An IPv4 address. Optional. |
| **DHCP Lease Time** | How long a device keeps its address. | 120–86400 seconds. |

Click **Save** to store the VLAN, or **Return** to go back to the list without saving.

## Create a guest VLAN on a port

1. Go to **Network > Ethernet** and check that ETH3 is in **bridge** mode.
2. Go to **Network > VLANs** and click **Add**.
3. Enter **VLAN ID** `10`.
4. In **Ports**, set **ETH3** to **Untagged**.
5. Enter **Address** `172.16.10.1/24`.
6. Set **DHCP Server** to **Enable**. Enter **DHCP Pool Start** `172.16.10.100` and **DHCP Pool End**
   `172.16.10.199`.
7. Click **Save**.

A device on ETH3 now gets an address in `172.16.10.0/24`.

> [!IMPORTANT]
> The router routes between a VLAN with an address and the LAN. To keep guests away from the LAN, put
> the VLAN in a zone of its own and block traffic to the LAN: see
> [Zone Firewall](@security/zone-firewall).

## Carry a VLAN to a managed switch

1. Click **Mod** on the VLAN (or **Add** for a new one).
2. In **Ports**, set the port that goes to the switch, for example **ETH4**, to **Tagged**.
3. Click **Save**.
4. On the switch, set its uplink port to carry the same VLAN ID tagged.

The same port can be **Tagged** in several VLANs. The LAN still reaches the switch untagged.

## Put Wi-Fi on a VLAN

1. Create the VLAN with an **Address** and a DHCP pool as above. It needs no port.
2. Go to **Network > WLAN**, click **Mod** on the SSID (or **Add SSID**), and set its **VLAN** to the
   VLAN. See [WLAN](@network/wlan).

## Related

- [Ethernet](@network/ethernet): port modes.
- [WLAN](@network/wlan): SSIDs on a VLAN.
- [Status > Basic Information](@status/basic-information): the **VLAN** tab shows each VLAN's state and clients.
