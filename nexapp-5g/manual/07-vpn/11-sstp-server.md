---
title: SSTP Server
description: Let Windows and other SSTP clients dial in to the router over an encrypted TLS connection.
menu: VPN > SSTP Server
---

SSTP carries the VPN inside a TLS connection, like a secure web page, so it passes most firewalls.
Windows has an SSTP client built in; many routers and other systems have one too. Users sign in with
a user name and password (MS-CHAPv2), checked against the router's own user list or a RADIUS server.

Clients must trust the router's certificate. Use a certificate from a public certificate authority,
or the certificate the router makes, installed on each client as a trusted root.

## Status

The **Status** box at the top shows the server's current state.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **SSTP server** | A switch that turns the server on or off when you click **Save**. | A switch: **Enabled**, **Disabled** (default). |
| **Port** | The TCP port clients connect to. Ports the router uses itself, such as 443, cannot be used. | 1–65535. Empty: 4443. |
| **Server Name** | The name or address clients connect to. The certificate the router makes is for this name. | A host name or an IPv4 address, up to 63 characters, for example `vpn.example.com` or `203.0.113.10`. |
| **Certificate** | The certificate the server shows to clients. It is at the end of the box, under **Sessions**. The link **Manage certificates** next to the list opens [Certificates](@system/certificates), where you upload or download certificates. | **Made by this router (sstp-auto)** (default), or a server certificate with its key uploaded on **System > Certificates**. |
| **Local Address** | The router's own address inside the tunnels. | IPv4 address. Required. |
| **DNS Server 1**, **DNS Server 2** | The DNS servers the clients use. | IPv4 addresses. |
| **Authentication** | Where user names and passwords are checked. With **RADIUS server**, the RADIUS settings below appear and the **Users** table is hidden. | Local users (default), RADIUS server |
| **RADIUS Server** | The RADIUS server's address. | IPv4 address. Required with RADIUS server. |
| **RADIUS Secret** | The shared secret of the RADIUS server. Leave it empty to keep the stored secret. | 1–63 printable characters. No spaces, `?`, `#` or quotes. |
| **RADIUS Auth Port** | The RADIUS authentication port. | 1–65535 |
| **RADIUS Accounting** | Sends accounting records to the RADIUS server. | A switch: **Enabled**, **Disabled** (default). |
| **RADIUS Accounting Port** | The RADIUS accounting port. | 1–65535 |
| **MTU** | The largest packet sent through a tunnel. | 576–1492. Empty: 1400. |

## Pools and Users

**Address Pools**: the addresses the router gives to clients. Click **Add Pool** for a row.

| Column | What it does | Values |
|---|---|---|
| **First Address** | The first address of the pool. | IPv4 address, for example `10.77.0.10`. |
| **Last Octet** | The last number of the last address. | For example `59`: the pool is `10.77.0.10` to `10.77.0.59`. |

Up to 4 pools, with 64 addresses in all. The last octets run from 1 to 254, and pools must not
overlap. A pool must not include the **Local Address** or a fixed address of a user.

**Users**: the local user list, used with **Authentication** Local users. Click **Add User** for a
row. Up to 32 users. With Local users, add at least one.

| Column | What it does | Values |
|---|---|---|
| **User Name** | The user's sign-in name. | Up to 32 letters, digits, `_ . @ -` |
| **Password** | The user's password. | Up to 32 letters, digits and `. _ @ % + = : , / ! * ^ ~ -` |
| **Fixed Address** | Optional. The user always gets this address, outside the pools. Each user needs a different one. Empty: an address from a pool. | IPv4 address. |

**Remove** deletes a row.

Buttons: **Save** applies the settings, the pools and the users. **Refresh** reloads the page. When a
value is wrong, the router says which one and keeps the stored settings.

## Sessions

**Sessions** lists the connected users: the user, the address in the tunnel, where the user connects
from, and the interface.

## Let Windows users dial in

1. Go to **VPN > SSTP Server**.
2. Turn on **SSTP server**.
3. Leave **Port** empty (4443), or enter another free port.
4. Enter the router's public name or address in **Server Name**, for example `vpn.example.com`.
5. Leave **Certificate** at **Made by this router (sstp-auto)**.
6. Enter **Local Address** `10.77.0.1` and **DNS Server 1** `192.168.6.1`.
7. Set **Authentication** to **Local users**.
8. Add a pool: **First Address** `10.77.0.10`, **Last Octet** `59`.
9. Add a user for each person, with a **User Name** and **Password**.
10. Click **Save**.
11. Go to [Certificates](@system/certificates) and download the certificate **sstp-auto**.
12. On each Windows computer, install that certificate in the **Trusted Root Certification
    Authorities** store of the local computer.
13. In Windows, add a VPN connection: **VPN type** SSTP, server `vpn.example.com:4443`, and the user's
    name and password.
14. Connect. The user appears under **Sessions**.

> [!IMPORTANT]
> Windows needs the port after the server name (`name:port`) whenever the port is not 443.

> [!NOTE]
> Clients must reach the router's public address on the SSTP port. If your mobile operator does not
> give the router a public address, ask for one.

## Related

- [Certificates](@system/certificates): upload a certificate, or download the one the router makes.
- [PPPoE Server](@vpn/pppoe-server): the same pools, users and RADIUS settings for PPPoE.
- [L2tpServer](@vpn/l2tp-server), [PptpServer](@vpn/pptp-server): other dial-in servers.
