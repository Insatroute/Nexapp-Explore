---
title: PptpServer
description: Let remote clients dial in to the router over PPTP.
menu: VPN > PptpServer
---

With the PPTP server on, remote computers and routers can dial in to the router over PPTP and reach
its networks. The router gives each client an address from a range you set.

> [!WARNING]
> PPTP's encryption is weak by today's standards. Use it only for clients that support nothing else,
> and prefer the [SSTP Server](@vpn/sstp-server), [IPSec](@vpn/ipsec) or [WireGuard](@vpn/wireguard).

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Pptp Server** | A switch that turns the server on (**Enabled**) or off (**Disabled**). It takes effect at once. While the server is off, the other settings are greyed out. | A switch: **Enabled**, **Disabled** (default). |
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
**Disable**.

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
> The PPTP and L2TP servers cannot run at the same time. While the [L2tpServer](@vpn/l2tp-server) is on, turning
> this server on shows "L2tp server is running" and the server stays off.

## Client list

**Client List** shows each connected client: **Interface Name**, **IP Address** (the address it got)
and **Status** (connected). It shows up to 10 clients.

## Let remote users dial in

1. Go to **VPN > PptpServer**.
2. Turn on **Pptp Server**. The page reloads and the settings can be changed.
3. Enter **Local Address** `10.8.0.1`.
4. Enter **Start** `10.8.0.2` and **End** `10.8.0.20`.
5. Enter **DNS** `192.168.6.1` (the router's LAN address) or another DNS server.
6. Enter the **Username** and **Password** the clients will use.
7. Click **Save**.
8. On a client, create a PPTP VPN connection to the router's public address with the same user name
   and password.
9. When the client is connected, it appears in the client list with its address.

## Related

- [L2tpServer](@vpn/l2tp-server) and [SSTP Server](@vpn/sstp-server): the same for L2TP and SSTP clients.
- [VPDN](@vpn/vpdn): the router as a PPTP client.
