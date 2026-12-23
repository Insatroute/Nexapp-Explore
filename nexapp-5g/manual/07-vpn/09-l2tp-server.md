---
title: L2tpServer
description: Let remote clients dial in to the router over L2TP.
menu: VPN > L2tpServer
---

With the L2TP server on, remote computers and routers can dial in to the router over L2TP and reach
its networks. The router gives each client an address from a range you set.

The server uses L2TP alone, without IPsec, and the page has no pre-shared key. Set up each client
for L2TP without IPsec. A client that offers L2TP only together with IPsec (L2TP/IPsec, with a
pre-shared key or a certificate) cannot connect to this server.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **L2tp Server** | A switch that turns the server on (**Enabled**) or off (**Disabled**). It takes effect at once. While the server is off, the other settings are greyed out. | A switch: **Enabled**, **Disabled** (default). |
| **Local Address** | The router's own address inside the tunnels. | IPv4 address, for example `10.8.0.1`. Required. |
| **IP Pool** | Where the client addresses come from. | custom (the only choice): the range in **Start** and **End**. |
| **Start**, **End** | The first and last address the router gives to clients. | IPv4 addresses, for example `10.8.0.2` and `10.8.0.12`. Required. |
| **DNS** | The DNS server the clients use. | IPv4 address, for example `192.168.6.1`. |
| **Username** | The user name clients sign in with. | Up to 32 characters. |
| **Password** | The password clients sign in with. With an empty **Username** or **Password**, no account is stored. | Up to 32 characters. |

### Advanced Settings

Click **Display** next to **Advanced Settings** to show the link settings; click it again to fold
them. Change them only when your clients need it.

**Authentication**: one line for each sign-in method: **CHAP**, **PAP**, **MS-CHAP**, **MS2-CHAP** and
**EAP**. Each is **Negotiation** (the router accepts the method if the client offers it) or
**Disable**. All five are **Negotiation** by default. Whichever method a client uses, it signs in
with the **Username** and **Password** above.

**Compress**: one line for each compression feature: **Compression Control Protocol**,
**Address/Control Compression**, **Protocol Field Compression**, **VJ TCP/IP Header Compression** and
**Connection-ID Compression**. Each is **Require** or **Disable**.

**More**:

| Setting | What it does | Values |
|---|---|---|
| **Debug** | Writes more detail about the connections to the log. | Enable, Disable |
| **assign client ip** | Whether the router gives each client an address from **Start** to **End**. | Enable (default), Disable |
| **LCP Interval** | How often the router checks that a client's link is alive. | 1–512 seconds. Default 30. |
| **LCP Retry** | How many checks in a row may fail before the router treats the link as down. | 1–512. Default 5. |
| **MTU** | Optional. The largest packet the router sends over a link. | 128–16384 bytes |
| **MRU** | Optional. The largest packet the router accepts over a link. | 128–16384 bytes |

Buttons: **Save** applies the settings, **Refresh** reloads the page.

> [!NOTE]
> The L2TP and PPTP servers cannot run at the same time. While the [PptpServer](@vpn/pptp-server) is on, turning
> this server on shows "Pptp server is running" and the server stays off.

> [!NOTE]
> L2TP itself does not encrypt the traffic. For encrypted remote access, use the
> [SSTP Server](@vpn/sstp-server) or [WireGuard](@vpn/wireguard).

## Client list

**Client List** shows each connected client: **Interface Name**, **IP Address** (the address it got)
and **Status** (connected). It shows up to 10 clients.

## Let remote users dial in

1. Go to **VPN > L2tpServer**.
2. Turn on **L2tp Server**. The page reloads and the settings can be changed.
3. Enter **Local Address** `10.8.0.1`.
4. Enter **Start** `10.8.0.2` and **End** `10.8.0.20`.
5. Enter **DNS** `192.168.6.1` (the router's LAN address) or another DNS server.
6. Enter the **Username** and **Password** the clients will use.
7. Click **Save**.
8. On a client, create an L2TP VPN connection without IPsec to the router's public address, with the
   same user name and password. Leave any pre-shared key or IPsec setting empty or off.
9. When the client is connected, it appears in the client list with its address.

## Related

- [PptpServer](@vpn/pptp-server) and [SSTP Server](@vpn/sstp-server): the same for PPTP and SSTP clients.
- [VPDN](@vpn/vpdn): the router as an L2TP client.
