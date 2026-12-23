---
title: VXLAN
description: Carry Ethernet traffic to a remote site over a VXLAN tunnel, for example to extend the LAN.
menu: Network > VXLAN
---

A VXLAN tunnel carries Ethernet frames inside UDP packets to another router. When the tunnel joins
the LAN, devices at both sites are on the same network. The router holds up to 16 tunnels.

## Settings

The page has one row per tunnel. **Add tunnel** adds a row, **Remove** deletes one. Leave a box empty
for "none".

| Setting | What it does | Values |
|---|---|---|
| **ID** | The tunnel's number on this router. | 1–16, unique. Required. |
| **VNI** | The VXLAN network identifier. It must be the same at both ends. | 1–16777215. Required. |
| **Remote** | The other router's address. | An IPv4 address. |
| **Local** | This router's address for the tunnel. Leave empty unless you need a fixed source address. | An IPv4 address. |
| **Port** | The UDP port of the tunnel, the same at both ends. The usual VXLAN port is 4789. | 1–65535. |
| **Bridge** | The network the tunnel joins. To join the LAN, enter the LAN's internal name. It is the bridge in the example of the page's help note, and the name of the first **IP Pool** choice on [DHCP Server](@network/dhcp-server). | A bridge name. |
| **MTU** | The largest packet in the tunnel. The tunnel adds headers, so use less than the link's MTU, for example `1450`. | 576–9000. |
| **Down** | Keeps the tunnel shut without deleting it. | Tick box. |

Click **Save** to apply the tunnels.

## Extend the LAN to a remote site

Do this on both routers, with the other router's address in **Remote**.

1. Go to **Network > VXLAN** and click **Add tunnel**.
2. Enter **ID** `1`, **VNI** `100`, **Remote** the other router's public address (for example
   `203.0.113.5`) and **Port** `4789`.
3. Enter the LAN's name in **Bridge** and `1450` in **MTU**.
4. Click **Save**.
5. Allow UDP port 4789 from the other router's address on the WAN side: see
   [Zone Firewall](@security/zone-firewall).

> [!IMPORTANT]
> The firewall on the WAN side must let the tunnel's UDP port in, otherwise no traffic arrives.
> Both sites must use different router addresses and DHCP pools on the shared LAN, or turn off the
> DHCP server at one site.

## Related

- [LAN](@network/lan): the router's LAN address.
- [Tunnel](@vpn/tunnel): GRE and IP tunnels.
