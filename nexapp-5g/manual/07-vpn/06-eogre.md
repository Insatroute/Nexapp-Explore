---
title: EoGRE
description: Extend the LAN, or chosen VLANs, to another site over an Ethernet-over-GRE tunnel.
menu: VPN > EoGRE
---

EoGRE (Ethernet over GRE) carries whole Ethernet frames between two sites. The router bridges the
tunnel to its LAN, or to the VLANs you choose, so that devices at both ends are on the same layer-2
network. A common use is to bring Wi-Fi or guest traffic back to a central gateway. You can set up
to 10 tunnels.

The far end must accept GRE (IP protocol 47). EoGRE does not encrypt.

## The list

**EoGRE Tunnel** lists the tunnels with their **Interface Name**, **Local Address** and **Remote
Address**. Under **Operation**: **Mod** opens the tunnel. **Del** deletes it. **View** shows the tunnel's name,
addresses, permitted VLANs and status. The switch turns the tunnel on (**Enabled**) or off
(**Disabled**).

Buttons under the list: **Add** and **Refresh**.

## Settings of a tunnel

| Setting | What it does | Values |
|---|---|---|
| **Status** | A switch that turns the tunnel on or off. On an existing tunnel it takes effect at once. Saving the tunnel always turns it on. | A switch: **Enabled**, **Disabled**. |
| **Interface Name** | Names the tunnel. It cannot be changed later. | 1–10 letters, digits, `-` or `_`, starting with a letter or digit. Required. |
| **Local Address** | This router's address, the local end of the tunnel. | IPv4 address. Required. |
| **Remote Address** | The far end's address. Must differ from **Local Address**. | IPv4 address. Required. |
| **Permit VLAN List** | Shows the VLANs the tunnel carries now. To change them, tick the VLANs under **Select VLAN**: it lists the VLANs you set up on [VLANs](@network/vlans), except VLANs 1 to 3, and a VLAN without member ports cannot be ticked. With none ticked, the tunnel is bridged to the LAN. | Up to 10 VLANs. |

## Extend a guest VLAN to a central gateway

1. Set up the guest VLAN on [VLANs](@network/vlans) first.
2. Go to **VPN > EoGRE** and click **Add**.
3. Enter **Interface Name** `guest-hq`.
4. Enter this router's WAN address in **Local Address**, for example `203.0.113.10`.
5. Enter the central gateway's address in **Remote Address**, for example `198.51.100.20`.
6. Under **Permit VLAN List**, tick the guest VLAN.
7. Click **Save**. Saving turns the tunnel on.
8. Set up the matching tunnel on the central gateway, with the addresses the other way round.

## Related

- [VLANs](@network/vlans): the VLANs the tunnel can carry.
- [Tunnel](@vpn/tunnel): a routed (layer-3) GRE tunnel instead.
