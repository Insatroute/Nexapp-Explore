---
title: VPN and remote access
description: Choosing a VPN, WireGuard and OpenVPN limits, routing into tunnels, remote users, managing the router from the internet and joining SD-WAN Lite.
---

## Which VPN should I use?

It depends on what you connect. To join two sites with a standard, encrypted tunnel, use IPSec. For a fast, simple tunnel to a site or a laptop, use WireGuard. To join an existing OpenVPN server, use OpenVPN. To let remote users dial in, use the L2TP, PPTP or SSTP server. The VPN chapter has a table of every choice. See [the VPN chapter](@vpn).

## How many WireGuard peers can the router have?

The router has one WireGuard interface, with up to 8 peers: other routers, servers or laptops. Each side knows the other by its public key. WireGuard on the router carries IPv4 only. See [WireGuard](@vpn/wireguard) and [Set up a WireGuard tunnel](@flows/set-up-a-wireguard-tunnel).

## Can the router run several OpenVPN connections?

No. It runs one OpenVPN connection: as a client, as a server, or as one end of a point-to-point link. Upload the certificate and key files first, on **VPN > Certificate**. See [OpenVPN](@vpn/openvpn) and [Connect to an OpenVPN server](@flows/connect-to-an-openvpn-server).

## The tunnel is up, but traffic does not go through it. Why?

A tunnel that does not add its own routes needs a route: add one on **Forward > Routing**, with the tunnel as the gateway. Then check the route on **Status > Routing Table**. For IPsec, both ends must also use the same key, the same algorithms and matching networks. See [Routing](@forward/routing) and [Add a static route](@flows/add-a-static-route).

## Can people work from home through the router?

Yes. Turn on the L2TP, PPTP or SSTP server: remote computers and routers dial in and reach the router's networks, and the router gives each client an address from a range you set. The L2TP server uses L2TP without IPsec, so each client must be set to L2TP without a pre-shared key. SSTP runs inside a TLS connection, so it passes most firewalls, and Windows has an SSTP client built in. See [Let remote users connect](@flows/let-remote-users-connect) and [SSTP Server](@vpn/sstp-server).

## How do I manage the router from the internet?

At the factory, the web interface, SSH and Telnet are off from the internet side. The safest way in is a VPN to the router. If you must open the web interface, allow only **WEB (HTTPS)**, and only from your own fixed public address, with two Zone Firewall rules. Never turn on **WEB (HTTP)** or **TELNET** on the internet side: they send your password unencrypted. See [Access Control](@security/access-control) and [Manage the router from the internet](@flows/manage-the-router-from-the-internet).

## The router's cellular address keeps changing. How do I reach it?

A cellular link often gets a new IP address when it reconnects. Dynamic DNS (DDNS) keeps a host name, for example `branch1.example.net`, pointing at the router's current address. You need an account with a DDNS provider; then set it up on **Applications > DDNS**. See [DDNS](@applications/ddns).

## How do I connect the router to Nexapp SD-WAN Lite?

Go to **Applications > Cloud** and turn on **Cloud Service**. Fill in **Server IP or Domain** and **Server Port** with the SD-WAN Lite server's address and port; the router has none set at the factory, so ask Nexapp support if you do not have them. In **Group ID**, enter your organization's Org ID, and in **Secret**, its Enrolment Secret: both are on System › Organizations in SD-WAN Lite. Click **Save**, then **Refresh**: **Status** shows **connected** when the router has joined. See [Connect to SD-WAN Lite](@flows/connect-to-sd-wan-lite) and [Cloud](@applications/cloud).
