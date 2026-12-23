---
title: VPN
description: Connect sites and remote users over encrypted tunnels, dial out to VPN servers and run VPN servers on the router.
icon: Lock
---

The router can join other sites, act as a VPN client, and accept remote users. Pick the page by what
you need to connect:

| You want to | Use |
|---|---|
| Join two sites over the internet with a standard, encrypted tunnel | [IPSec](@vpn/ipsec) |
| Join a site or a laptop with a fast, simple tunnel | [WireGuard](@vpn/wireguard) |
| Run one OpenVPN connection: as a client, a server or a point-to-point link | [OpenVPN](@vpn/openvpn) |
| Dial out to an L2TP, PPTP or SSTP server | [VPDN](@vpn/vpdn) |
| Build a plain IPIP or GRE tunnel between two routers | [Tunnel](@vpn/tunnel) |
| Extend the LAN or its VLANs to another site at layer 2 | [EoGRE](@vpn/eogre) |
| Join a DMVPN network as a spoke | [DMVPN](@vpn/dmvpn) |
| Join an SD-WAN hub over one or more WAN links | [SD-WAN Fabric](@vpn/sd-wan-fabric) |
| Let remote users dial in | [L2tpServer](@vpn/l2tp-server), [PptpServer](@vpn/pptp-server), [SSTP Server](@vpn/sstp-server) |
| Terminate PPPoE subscribers | [PPPoE Server](@vpn/pppoe-server) |
| Upload certificate and key files for OpenVPN | [Certificate](@vpn/certificate) |

> [!TIP]
> To send traffic into a tunnel that does not add its own routes, add a route on
> [Routing](@forward/routing) with the tunnel as the gateway.
