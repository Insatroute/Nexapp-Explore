---
title: Sign portal users in with RADIUS
description: Check every captive portal sign-in against your RADIUS server, so that each user has an account of their own.
menu: Applications > AAA; Applications > Captive Portal
who: Administrators.
---

Let the captive portal check each user name and password with your RADIUS server instead of one shared local user. The server can also set each user's session length. With RADIUS, the router also signs devices in by their MAC address when the server accepts it.

## Who can do it

Administrators. Guest accounts can open the pages but cannot save.

## Before you start

- The RADIUS server's address, its shared secret and its port. The usual RADIUS port is 1812. A backup server is optional.
- On the RADIUS server, add the router as a client with the same secret.
- The network to guard, with an IPv4 address and a DHCP server.
- The RADIUS server set on **Applications > AAA** is also used for administrator sign-in: once it is set up, the router's sign-in page shows the **Radius authentication** box.

> [!IMPORTANT]
> Do not return Reply-Message `admin` or `guest` for portal users. The router reads these as administrator roles: with one of them, a portal account could also sign in to the router's web interface.

## Steps

**Set up the RADIUS server:**

1. Go to **Applications > AAA** and turn on **AAA Service**.
2. Set **Mode** to **radius**.
3. Enter the server in **Server IP or Domain**, for example `192.168.6.5`, the **Secret**, and **Server Port** `1812`.
4. Optional: enter a **Backup RADIUS server** with its **Backup server secret** and **Backup server port**.
5. Click **Save**. If **AAA Service** shows **Disabled** after saving, turn it on.

**Use it for the portal:**

6. Go to **Applications > Captive Portal** and turn on **Captive Portal**.
7. Under **Interfaces**, tick the networks to guard. Check that each ticked row shows an IP address.
8. Set **Authentication** to **RADIUS (Applications > AAA)** and **Login Page** to **Built-in login page**.
9. Click **Save**.
10. Optional: to report usage to the server, set up [RADIUS Accounting](@applications/radius-accounting). To let the server log users out or change their sessions, set up [Dynamic Authorization (CoA)](@applications/dynamic-authorization).

## What you see after

- **Success:** on **Applications > Captive Portal**, the text next to the switch reads "Running: new clients on the networks below log in before they reach the internet.", and no warning is shown next to **Authentication**.
- A user signs in on the login page with an account from the RADIUS server. The device appears under **Logged-in Users** with that user name.
- When the server sends a Session-Timeout in its Access-Accept, that user's session lasts that long.
- A device that the server accepts by its MAC address (written like `AA:BB:CC:DD:EE:FF`, as both user name and password) gets in without seeing the login page.

## Common errors

- **Error:** “No RADIUS server is set: every login will fail. Set one under Applications > AAA.”: set up the server on **Applications > AAA** first.
- **Error:** “Server IP or Domain can not be empty.” (on **Applications > AAA**): enter the RADIUS server.
- **Error:** “Secret can not be empty.” (on **Applications > AAA**): enter the shared secret.
- Every sign-in fails: check the server address, secret and port on **Applications > AAA**, and that the RADIUS server accepts the user. The router drops unsigned replies from a server that has once sent a signed reply: set your server to sign its replies with a Message-Authenticator.
- Some users are refused while others get in: check **Logins per User** on the portal page.

## Reference

See [Captive Portal](@applications/captive-portal) and [AAA](@applications/aaa) for every setting, and [Portal users cannot sign in](@troubleshooting/portal-users-cannot-sign-in) for a checklist.
