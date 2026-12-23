---
title: NAC Policies
description: Make devices on chosen LAN ports sign in with 802.1X before they get network access.
menu: Applications > NAC Policies
---

802.1X network access control (NAC) protects the router's LAN ports. A device plugged into a protected port gets no network access until it signs in. With the router's own users, devices sign in with PEAP-MSCHAPv2, that is with a user name and password. With a client CA set, they can also sign in with a certificate (EAP-TLS).

The router checks sign-ins against its own list of users (**local**) or against a RADIUS server (**radius**).

## Settings

| Setting | What it does | Values |
|---|---|---|
| **802.1X NAC** | Switches port protection on or off. | A switch: **Enabled**, **Disabled**. |
| **Authentication Backend** | Who checks the sign-ins. | **local**: the users under **Local Users**. **radius**: a RADIUS server. |
| **RADIUS Server** | The RADIUS server. **radius** only. | Up to 64 characters. Required. |
| **RADIUS Port** | The server's port. **radius** only. | 1–65535. |
| **RADIUS Secret** | The shared secret, the same as on the server. **radius** only. | Up to 64 characters, no `?`. Required. |
| **RADIUS Timeout(s)** | How long the router waits for the server. **radius** only. | 1–30 seconds. |
| **RADIUS Retry** | How often the router asks again. **radius** only. | 1–5. |
| **Bypass IP (always allowed)** | Addresses that may always reach the router, also before they sign in. After **Save**, an empty field appears for the next address. | Up to 4 IPv4 addresses. |
| **Ports** | The LAN ports to protect. | Five tick boxes, numbered 0 to 4 like the Ethernet ports ETH0 to ETH4. Tick the ports to protect. |

### 802.1X certificates (local authentication backend)

These settings apply to the **local** backend only. Upload the certificates first on [Certificates](@system/certificates); **Manage certificates** opens that page.

| Setting | What it does | Values |
|---|---|---|
| **Server certificate** | The certificate the router shows to devices when they sign in. | **Default** (the router's own certificate), or a server certificate you uploaded with its key. |
| **Client CA (EAP-TLS)** | Lets devices also sign in with a client certificate issued by this CA. | **None (EAP-TLS off, PEAP only)**, or a CA certificate you uploaded. |

### Local Users

The users for the **local** backend: a user name and a **Password** per row. Click **+** to add a row and **Del** to remove one. A row without a password is not saved. You can have up to 8 users.

Click **Save** to store the settings.

## Protect LAN ports with local users

1. Go to **Applications > NAC Policies** and turn on **802.1X NAC**.
2. Set **Authentication Backend** to **local**.
3. Under **Local Users**, click **+** and enter a user name and password. Repeat for each user.
4. Under **Ports**, tick the ports to protect.
5. Under **Bypass IP (always allowed)**, enter any address that must reach the router without signing in, for example `192.168.6.20`.
6. Click **Save**.
7. On each device, set up wired 802.1X with PEAP-MSCHAPv2 and the user name and password.

## Check sign-ins with a RADIUS server

1. Go to **Applications > NAC Policies** and turn on **802.1X NAC**.
2. Set **Authentication Backend** to **radius**.
3. Enter the **RADIUS Server**, for example `10.1.1.5`, the **RADIUS Port** (usually `1812`) and the **RADIUS Secret**.
4. Under **Ports**, tick the ports to protect.
5. Click **Save**.
6. On the RADIUS server, add the router as a client with the same secret.

> [!WARNING]
> Do not protect the port your own computer uses to manage the router until you have tested a sign-in. Otherwise you can lock yourself out.

> [!IMPORTANT]
> Do not use 802.1X NAC together with the [Captive Portal](@applications/captive-portal). The router does not run both at once.

## Related

- [RADIUS Accounting](@applications/radius-accounting): report wired 802.1X sessions.
- [Certificates](@system/certificates): upload server and CA certificates.
- [Ethernet](@network/ethernet): the router's Ethernet ports.
