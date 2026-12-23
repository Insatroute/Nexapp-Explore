---
title: Let remote users connect (L2TP server)
description: Turn on the L2TP server so that remote computers and routers can dial in to the router and reach its networks.
menu: VPN > L2tpServer
who: Administrators.
---

With the L2TP server on, remote computers and routers dial in to the router over L2TP and reach its networks. The router gives each client an address from a range you set.

## Who can do it

Administrators. Guest accounts can open the page but cannot save.

## Before you start

- The router's public address that the clients will connect to. **Status > Modem** shows the **IP address** the operator gave the cellular link.
- An address for the router inside the tunnels and a range for the clients, in a network that your LAN does not use. This flow uses `10.8.0.1` for the router and `10.8.0.2` to `10.8.0.20` for the clients.
- The user name and password that the clients will sign in with, up to 32 characters each.
- The L2TP and PPTP servers cannot run at the same time. If **VPN > PptpServer** is on, turn it off first.
- Clients that can connect with L2TP alone, without IPsec. The router's L2TP server does not use IPsec, and the page has no pre-shared key. A client that offers L2TP only together with IPsec (L2TP/IPsec, with a pre-shared key or a certificate) cannot connect to it.

> [!NOTE]
> L2TP itself does not encrypt the traffic. For encrypted remote access, use the [SSTP Server](@vpn/sstp-server) or [WireGuard](@vpn/wireguard).

## Steps

1. Go to **VPN > L2tpServer**.
2. Turn on **L2tp Server**. The page reloads and the settings can be changed.
3. Enter **Local Address** `10.8.0.1`.
4. Leave **IP Pool** at **custom**, and enter **Start** `10.8.0.2` and **End** `10.8.0.20`.
5. Enter **DNS** `192.168.6.1` (the router's LAN address) or another DNS server.
6. Enter the **Username** and **Password** the clients will use.
7. Click **Save**.
8. On each client, create an L2TP VPN connection without IPsec to the router's public address, with the same user name and password. Leave any pre-shared key or IPsec setting empty or off. The router accepts the sign-in methods PAP, CHAP, MS-CHAP, MS-CHAPv2 and EAP unless you turn one off under **Advanced Settings**.

## What you see after

- **Success:** when a client is connected, **Client List** shows it with its **Interface Name**, its **IP Address** (an address from **Start** to **End**) and **Status** connected. The list shows up to 10 clients.

## Common errors

- **Error:** “Local Address can not be empty.”: enter the router's address inside the tunnels.
- **Error:** “IP Range can not be empty.”: fill in both **Start** and **End**.
- **Error:** “Pptp server is running”: the PPTP server is on, and the L2TP server stays off. Turn off the server on **VPN > PptpServer**, then turn on **L2tp Server** again.
- The settings are greyed out: **L2tp Server** shows **Disabled**. Turn it on first.
- Clients are refused because no account is stored: with an empty **Username** or **Password**, the router stores no account. Enter both and click **Save**.
- A client cannot connect: check the user name and password on the client, and that the client uses the router's public address.
- A client set to L2TP/IPsec, or with a pre-shared key, cannot connect: the router's L2TP server does not use IPsec. Set the client to L2TP without IPsec, or use the [SSTP Server](@vpn/sstp-server) for that client instead.

## Reference

See [L2tpServer](@vpn/l2tp-server) for every setting, including the sign-in methods and compression under **Advanced Settings**.
