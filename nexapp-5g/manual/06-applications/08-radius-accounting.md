---
title: RADIUS Accounting
description: Report who uses the network, for how long and how much data, to a RADIUS accounting server.
menu: Applications > RADIUS Accounting
---

RADIUS accounting tells your accounting server when a user session starts, how it is going, and when it ends. The router sends Accounting-Request Start, Interim-Update and Stop messages for:

- Wi-Fi users who sign in with 802.1X
- [Captive Portal](@applications/captive-portal) users
- Firewall login users (users who sign in on the router's login portal for the [Zone Firewall](@security/zone-firewall))
- Wired 802.1X ports (see [NAC Policies](@applications/nac-policies))

## Switch accounting on and off

The **RADIUS Accounting** switch at the top of the page shows **Enabled** or **Disabled**. It takes effect as soon as you change it. The text next to it shows the state:

- **Sending accounting**: accounting works.
- **Not sending: needs a server and a secret**: enter both and save.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Server** | The accounting server. | An IPv4 address. |
| **Port** | The server's accounting port. | 1–65535. Default 1813. |
| **Shared secret** | The secret, the same as on the server. | 1–63 printable characters. No `?`, and no space at the start or end. Empty keeps the secret that is set. |
| **Interim interval** | How often the router sends an Interim-Update for each session. An Acct-Interim-Interval sent by the server in the Access-Accept takes priority. | 60–86400 seconds. Default 600. |
| **NAS-Identifier** | How the router names itself to the server. | Up to 47 characters: letters, digits and `. _ -`. Optional. Empty: captive portal and firewall-login sessions send no NAS-Identifier, and the server knows the router by its address. Wired 802.1X ports send `nexapp-dot1x`. |

Click **Save** to store the settings.

> [!NOTE]
> Wired 802.1X ports pick up a new server or secret only after a restart of the router.

## Accounted sessions

The table lists the sessions the router reports now: **User**, **MAC**, **IP**, **Type**, **Time (s)**, **Input octets** and **Output octets**. **Type** is `captive-portal`, `firewall-login` or `802.1X`. With no session, the table shows **No named client now**.

Under the table, **Requests sent / answered / given up** counts the accounting messages. A message the server does not answer is kept and sent again. If it stays unanswered for 24 hours, the router gives up on it.

## What the router sends

| Attribute | Value |
|---|---|
| User-Name | The user's name. |
| NAS-IP-Address | The router's address. |
| NAS-Identifier | As set above. When the field is empty, it is not sent, except by wired 802.1X ports, which send `nexapp-dot1x`. |
| NAS-Port-Type | Wireless-802.11 or Ethernet. |
| Called-Station-Id | The Wi-Fi network name (SSID), for Wi-Fi users. |
| Calling-Station-Id | The device's MAC address. Captive portal sessions use the form `AA:BB:CC:DD:EE:FF`, all others `AA-BB-CC-DD-EE-FF`. |
| Framed-IP-Address | The device's IP address. |
| Class | Copied from the Access-Accept. |
| Acct-Status-Type | Start, Interim-Update or Stop; Accounting-On when the service starts, Accounting-Off when it stops. |
| Acct-Session-Id | The session's ID. |
| Acct-Authentic | How the user signed in. Sign-ins through a portal with portal security are reported as Remote. |
| Acct-Session-Time | The session's length so far, in seconds. |
| Acct-Input-Octets, Acct-Output-Octets, Acct-Input-Packets, Acct-Output-Packets, Acct-Input-Gigawords, Acct-Output-Gigawords | The traffic counters. Input is traffic from the device. |
| Acct-Terminate-Cause | Why the session ended. In Stop only. |
| Acct-Delay-Time | How long the message waited before it was sent. |

- Wired 802.1X ports report 0 octets.
- Captive portal sessions have no packet counters.

## Send accounting to a server

1. Go to **Applications > RADIUS Accounting**.
2. Enter the server's IPv4 address in **Server**, for example `10.1.1.5`. Leave **Port** at `1813` unless your server uses another port.
3. Enter the **Shared secret**.
4. Set **Interim interval**, for example `600`.
5. Click **Save**.
6. Turn on **RADIUS Accounting**.
7. On the server, add the router as an accounting client with the same secret.
8. Check that **answered** goes up with **sent**.

## Related

- [Dynamic Authorization (CoA)](@applications/dynamic-authorization): let the RADIUS server end or change sessions.
- [AAA](@applications/aaa): the RADIUS server for sign-in.
- [User Sessions](@status/user-sessions): every device and how it got access.
