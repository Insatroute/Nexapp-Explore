---
title: AAA
description: Let administrators sign in to the router with accounts on a RADIUS or TACACS+ server.
menu: Applications > AAA
---

With AAA, administrators sign in to the router with accounts kept on a central RADIUS or TACACS+ server instead of the router's own accounts. The server also decides whether each person gets full or read-only access.

The [Captive Portal](@applications/captive-portal) uses the RADIUS server set on this page too.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **AAA Service** | Switches central sign-in on or off. | A switch: **Enabled**, **Disabled**. |
| **Mode** | The server type. | **radius**, **tacacs+** |
| **Server IP or Domain** | The server. | Up to 64 characters. Required. |
| **Secret** | The shared secret, the same as on the server. | Up to 64 characters, without `?`. Required. |
| **Server Port** | The server's port. Hidden for **tacacs+**. | 1–65535. The usual RADIUS port is 1812. |
| **Backup RADIUS server** | A second server, asked when the first one does not answer. | Up to 64 characters. Optional. |
| **Backup server secret** | The second server's shared secret. | Up to 64 characters. |
| **Backup server port** | The second server's port. | 1–65535. |
| **Timeout per try (s)** | How long the router waits for an answer. | 1–30 seconds. Default 3. |
| **Tries per server** | How often the router asks a server before it gives up on it. | 1–10. Default 3. |

## What the server must send back

The server's answer decides the access level:

| Server | Full access | Read-only (guest) access |
|---|---|---|
| RADIUS | Reply-Message `admin` in the Access-Accept | Reply-Message `guest` in the Access-Accept |
| TACACS+ | `priv-lvl=15` (super) or `priv-lvl=14` (admin) | `priv-lvl=1` (guest) |

The router refuses a RADIUS Access-Accept that carries neither `admin` nor `guest`.

The router signs every RADIUS request with a Message-Authenticator. A server's replies without a Message-Authenticator are accepted until that server has once sent a signed reply. After that, the router drops unsigned replies from that server. Set your server to sign its replies.

## How administrators sign in

- **Web interface**: the sign-in page shows the **Radius authentication** and **TACACS+ authentication** tick boxes only when that method is set up. The administrator ticks one, then signs in with the server account. With no box ticked, the router's own accounts are used. See [Signing in](@getting-started/signing-in).
- **SSH**: the router tries TACACS+ first (when set up), then LDAP, then its own accounts. If the TACACS+ server cannot be reached, you can still sign in with an account of the router.

> [!WARNING]
> Keep a working local administrator account. If the server does not answer, sign in without ticking a box, with a local account.

## Let administrators sign in with RADIUS

1. Go to **Applications > AAA** and turn on **AAA Service**.
2. Set **Mode** to **radius**.
3. Enter the server in **Server IP or Domain**, for example `10.1.1.5`, the **Secret**, and **Server Port** `1812`.
4. Optionally enter a **Backup RADIUS server** with its secret and port.
5. Click **Save**. If **AAA Service** shows **Disabled** after saving, turn it on.
6. On the RADIUS server, add the router as a client with the same secret. For each administrator, return Reply-Message `admin` or `guest`.
7. Sign out. On the sign-in page, tick **Radius authentication** and sign in with a server account.

## Let administrators sign in with TACACS+

1. Go to **Applications > AAA** and turn on **AAA Service**.
2. Set **Mode** to **tacacs+**. Enter the server in **Server IP or Domain** and the **Secret**.
3. Click **Save**. If **AAA Service** shows **Disabled** after saving, turn it on.
4. On the TACACS+ server, give each user `priv-lvl` 15, 14 or 1.
5. Sign out. On the sign-in page, tick **TACACS+ authentication** and sign in with a server account.

> [!IMPORTANT]
> If the same RADIUS server also checks [Captive Portal](@applications/captive-portal) users, do not return Reply-Message `admin` or `guest` for portal users. With it, a portal account could also sign in to the router's web interface.

## Related

- [LDAP](@applications/ldap): sign in with directory accounts.
- [Accounts and access](@introduction/accounts-and-access): the router's own accounts and access levels.
- [RADIUS Accounting](@applications/radius-accounting): report user sessions to a RADIUS server.
