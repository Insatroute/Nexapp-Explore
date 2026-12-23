---
title: Tunnel
description: Build point-to-point IPIP and GRE tunnels to other routers.
menu: VPN > Tunnel
---

An IP tunnel carries traffic between two routers inside IPIP or GRE packets. Each end has an address
inside the tunnel (the virtual IP) and sends the packets to the other end's public address (the
external IP). The tunnel does not encrypt. To protect it, run it through an [IPSec](@vpn/ipsec)
tunnel. You can set up to 200 tunnels.

## The list

| Column | What it shows |
|---|---|
| **Tunnel Name** | The name of the tunnel. |
| **Peer External IP** | The other end's public address. |
| **Local Virtual IP** | This router's address inside the tunnel. |
| **Interface Type** | The local end: this router's public address, or the name of the interface it uses. |
| **Tunnel Mode** | ipip, gre or mgre. |
| **Operation** | **Mod** opens the tunnel. **Del** deletes it. **View** shows its status. The switch turns it on (**Enabled**) or off (**Disabled**). |

**View** shows the Tunnel Name, Status, Local Virtual IP, Peer Virtual IP, Local External IP and Peer
External IP.

Buttons under the list: **Add** and **Refresh**.

## Settings of a tunnel

| Setting | What it does | Values |
|---|---|---|
| **IP Tunnel Service** | A switch that turns the tunnel on or off. On an existing tunnel it takes effect at once. A new tunnel is on when you save it. | A switch: **Enabled**, **Disabled**. |
| **Tunnel Name** | Names the tunnel. It cannot be changed later. | Up to 8 letters and digits. Required. |
| **Tunnel Mode** | The kind of tunnel. Both ends must use the same. | IPIP, GRE, mGRE (DMVPN) |
| **Local Virtual IP** | This router's address inside the tunnel. Must differ from the router's LAN address. | IPv4 address, for example `10.1.1.1`. Required. |
| **Peer Virtual IP** | The other end's address inside the tunnel. | IPv4 address, for example `10.1.1.2`. Required. |
| **Interface Type** | How you give the local end. **static ip**: type the address in **Local External IP**. **interface**: choose an interface in **Local Extern Interface**, usually the WAN; the tunnel uses its address. | static ip, interface |
| **Local External IP** | With static ip: this router's public address. | IPv4 address. Required. |
| **Local Extern Interface** | With interface: the interface whose address the tunnel uses. | The router's WAN, LAN and Wi-Fi interfaces, its VPDN connections and its other IP tunnels. |
| **Peer External IP** | The other end's public address. | IPv4 address. Required. |

There are no settings for a GRE key, the MTU or the TTL. Set the other end to work without a key.

> [!NOTE]
> A tunnel counts as up as soon as its local address or interface exists, even when the far end is not
> set up yet. Routes into the tunnel stay active. Check the far end with a ping to its **Peer Virtual
> IP**, not by the status.

## Build a GRE tunnel to a branch

| | This router | Branch |
|---|---|---|
| Public address | `203.0.113.10` | `198.51.100.20` |
| Address in the tunnel | `10.1.1.1` | `10.1.1.2` |
| LAN | `192.168.6.0/24` | `10.2.0.0/24` |

1. Go to **VPN > Tunnel** and click **Add**.
2. Turn on **IP Tunnel Service**.
3. Enter **Tunnel Name** `branch1` and choose **Tunnel Mode** **GRE**.
4. Enter **Local Virtual IP** `10.1.1.1` and **Peer Virtual IP** `10.1.1.2`.
5. Set **Interface Type** to **interface** and choose the WAN in **Local Extern Interface**.
6. Enter **Peer External IP** `198.51.100.20`.
7. Click **Save**.
8. Go to **Forward > Routing** and add a static route: **Network** `10.2.0.0/24`, **Gateway Type**
   **interface**, and the tunnel as the gateway. See [Routing](@forward/routing).
9. On the branch router, set up the mirror image: local `10.1.1.2`, peer `10.1.1.1`, peer external
   `203.0.113.10`, and a route to `192.168.6.0/24` through the tunnel.
10. From this router's LAN, ping `10.1.1.2`, then a host on `10.2.0.0/24`.

## Related

- [Routing](@forward/routing): routes into the tunnel.
- [IPSec](@vpn/ipsec): encrypt the tunnel. In a Phase 2 object, the protoport `47:0` selects GRE traffic.
- [DMVPN](@vpn/dmvpn): mGRE with a hub.
- [OSPF](@forward/ospf), [RIP](@forward/rip): learn the branch's networks through the tunnel.
