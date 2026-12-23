---
title: VPDN
description: Dial out from the router to an L2TP, PPTP or SSTP VPN server.
menu: VPN > VPDN
---

On this page the router is a VPN client. It connects to an L2TP, PPTP or SSTP server, for example a
head office or a service provider, with a user name and password. You can set up to 10 connections
for each protocol.

## The list

The list shows each connection:

| Column | What it shows |
|---|---|
| **Interface Name** | The name you gave the connection. |
| **Protocol** | l2tp, pptp or sstp. |
| **Server IP or Domain** | The server the router dials. |
| **Username** | The account the router signs in with. |
| **Status** | UP or DOWN. Click it to see the details: Interface Name, Status, Protocol, Local IP Address and Remote IP. |
| **Operation** | **Mod** opens the connection. **Del** deletes it. The switch turns it on (**Enabled**) or off (**Disabled**) at once. |

Above the list, **Tunnel secrets** holds the L2TP tunnel secret, used by every L2TP connection whose
server asks for one. Enter up to 64 characters, without spaces, and click the **Save** next to it. Save
it empty to remove the secret.

Buttons under the list: **Add** opens an empty connection, **Refresh** reloads the list.

## Settings of a connection

| Setting | What it does | Values |
|---|---|---|
| **VPDN Service** | A switch that turns this connection on (**Enabled**) or off (**Disabled**). On a saved connection it acts at once; while the connection is off, its settings are greyed out. A new connection is saved turned on. | A switch: **Enabled**, **Disabled**. |
| **Interface Name** | Names the connection. If you enter the name of a connection that already exists, the new settings replace it. It cannot be changed later. | Up to 8 letters and digits. Required. |
| **Protocol** | The VPN protocol of the server. | l2tp, pptp, sstp |
| **SSTP Server Certificate** | For sstp only: whether the router checks the server's certificate. | **Verify (public CA or CA in Certificate)** (default): connect only to a server whose certificate is signed by a public certificate authority or by a CA certificate on the router. **Ignore (self-signed)**: accept any certificate, for a server with a self-signed one. |
| **Server IP or Domain** | The VPN server. | IP address or domain name, up to 64 characters. Required. |
| **Username** | The account on the server. | Up to 64 characters. |
| **Password** | The password of that account. | Up to 64 characters. |

### Advanced settings

Click **Display** next to **Advanced Settings** to show the link settings (**Hide** hides them again).
Most servers work with the defaults. Change them only when the server's operator asks you to.

**Authentication**: one line for each method the router may use to sign in: **CHAP**, **PAP**,
**MS-CHAP**, **MS2-CHAP** and **EAP**. Each is **Negotiation** (default: the router accepts the method
if the server offers it) or **Disable** (the router refuses it).

**Compress**: one line for each compression feature: **Compression Control Protocol**,
**Address/Control Compression**, **Protocol Field Compression**, **VJ TCP/IP Header Compression**
and **Connection-ID Compression**. Each is **Require** or **Disable** (default).

**More**:

| Setting | What it does | Values |
|---|---|---|
| **Debug** | Writes more detail about the connection to the log. | Enable (default for a new connection), Disable |
| **Peer's DNS** | Uses the DNS servers the VPN server hands out. | Enable (default for a new connection), Disable |
| **LCP Interval** | How often the router checks that the link is alive. | 1–512 seconds. Default 30. |
| **LCP Retry** | How many checks in a row may fail before the router treats the link as down. | 1–512. Default 5. |
| **MTU** | The largest packet the router sends over the link. | 128–16384 bytes. |
| **MRU** | The largest packet the router accepts over the link. | 128–16384 bytes. |
| **Local IP**, **Remote IP** | Optional fixed addresses for this end and the server's end of the link. | IPv4 addresses. |

**Professional**: extra options, one per line, up to 256 characters in all: letters, digits, spaces and
`@ . / - _ :`. The help box on the page explains them:

| Option | Effect |
|---|---|
| `nomppe` | Turns Microsoft Point-to-Point Encryption (MPPE) off. |
| `mppe required` | Requires stateful MPPE. |
| `mppe stateless` | Requires stateless MPPE. |
| `nodeflate` | Turns Deflate compression off. |
| `nobsdcomp` | Turns BSD-Compress compression off. |
| `default-asyncmap` | Turns asyncmap negotiation off. |

## Connect to an L2TP server

1. Go to **VPN > VPDN** and click **Add**.
2. Turn on **VPDN Service**.
3. Enter an **Interface Name** that is not in the list yet, for example `hq`.
4. Choose **Protocol** `l2tp`.
5. Enter the server in **Server IP or Domain**, for example `vpn.example.com`.
6. Enter the **Username** and **Password** the server's operator gave you.
7. Click **Save**. The router saves the connection and shows the list.
8. In the list, check the connection's switch. If it shows **Disabled**, turn it on.
9. Click **Refresh** until **Status** shows UP. Click **UP** to see the address the router got.

For an SSTP server, choose **Protocol** `sstp` in step 4. If the server uses a self-signed
certificate, set **SSTP Server Certificate** to **Ignore (self-signed)**.

> [!NOTE]
> To send traffic for the networks behind the server through the connection, add a route with the
> connection as its gateway: see [Routing](@forward/routing).

## Related

- [Routing](@forward/routing): send traffic for remote networks into the connection.
- [L2tpServer](@vpn/l2tp-server), [PptpServer](@vpn/pptp-server), [SSTP Server](@vpn/sstp-server): the router as the server instead.
