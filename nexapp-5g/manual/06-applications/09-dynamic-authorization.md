---
title: Dynamic Authorization (CoA)
description: Let your RADIUS server log users out or change their sessions on the router with Disconnect and CoA requests.
menu: Applications > Dynamic Authorization (CoA)
---

With dynamic authorization, your RADIUS server can act on sessions that are already running. It sends the router a Disconnect-Request to log a user out, or a CoA-Request to change a session, for example its time limit or speed. The router follows RFC 5176 and accepts requests only from the RADIUS servers you list.

It works for:

- [Captive Portal](@applications/captive-portal) sign-ins
- Firewall logins (users who sign in on the router's login portal for the [Zone Firewall](@security/zone-firewall))
- Wi-Fi clients (Disconnect only)

## Switch it on and off

The **RADIUS Dynamic Authorization** switch at the top of the page shows **Enabled** or **Disabled**. It takes effect as soon as you change it. It is ready only when it is on and at least one client is listed. The text next to it shows the state:

- **Listening: …**: the router accepts requests from the clients below.
- **Not in use: turn it on and add at least one client.**

## Settings

| Setting | What it does | Values |
|---|---|---|
| **UDP Port** | The port the router listens on. | A port number. Empty: 3799. |
| **Message-Authenticator** | Whether requests must carry a valid Message-Authenticator. | **Optional** (default): checked when the request carries one. Once a client has sent one, its requests without one are dropped. **Required**: a request without a valid one is dropped. |
| **Event-Timestamp Window** | Replay protection. A request whose Event-Timestamp is further than this from the router's clock is dropped. | 0–600 seconds. Default 300. `0`: not checked. |

Click **Save** to store the settings.

> [!IMPORTANT]
> The Event-Timestamp check needs a correct clock on the router and on the server. Set the router's time on [Clock](@system/clock).

## RADIUS Clients

The RADIUS servers allowed to send requests. You can list up to 8.

- Enter the server's IPv4 address and its **Secret** under **Add Client**, then click **Add**. The secret is 1–63 characters, without `?` and without a space at the start or end.
- Adding an address that is already listed gives it the new secret.
- Secrets are never shown again. The table shows each **Client** address, with `********` under **Secret**.
- **Delete** removes a client, after you confirm **Delete this client?**.

The router opens the port in its firewall to the listed clients only.

> [!NOTE]
> If the server reaches the router through a [Zone Firewall](@security/zone-firewall) zone whose input is set to drop, add a rule there that allows the UDP port to the router.

## Recent Requests

The latest requests, newest first: **Time**, **Client**, **Request**, **Matched**, **Result** and **Detail**.

## How a session is found

| Session | Identified by |
|---|---|
| Captive portal sign-in | Every identifier in the request must match the session: Acct-Session-Id (the same as in accounting), Framed-IP-Address, User-Name, Calling-Station-Id. |
| Firewall login | Framed-IP-Address; otherwise User-Name (all sessions of that user); otherwise Calling-Station-Id. |
| Wi-Fi client | Calling-Station-Id (the MAC address, in any format) or the 802.1X User-Name. |

## What a request can do

| Request | Session | Effect |
|---|---|---|
| Disconnect-Request | Any | Logs the session out. Accounting reports Acct-Terminate-Cause Admin-Reset. |
| CoA-Request | Captive portal sign-in | **Session-Timeout**: the time left, counted from now, in seconds; `0` means no limit. **Mikrotik-Rate-Limit** (`rx/tx`) or **WISPr-Bandwidth-Max-Up** and **WISPr-Bandwidth-Max-Down** (bit/s): the speed limit. Filter-Id is not supported (NAK, Error-Cause 401). |
| CoA-Request | Firewall login | **Session-Timeout**: 300–86400 seconds. **Filter-Id**: the name of a firewall user group. One or both. |
| CoA-Request | Wi-Fi client | Not supported. Wi-Fi clients accept Disconnect only. |

## Replies

- The router answers with Disconnect-ACK or Disconnect-NAK, CoA-ACK or CoA-NAK.
- A NAK carries an Error-Cause:

| Error-Cause | Meaning |
|---|---|
| 401 | Unsupported attribute |
| 402 | Missing attribute |
| 404 | Invalid request |
| 503 | Session not found |
| 506 | Failed |

- The router drops requests without any answer when they come from an address that is not listed, carry a wrong authenticator, or fall outside the Event-Timestamp window.
- A repeated request gets the same answer again and is carried out only once.

## Let your RADIUS server log users out

1. Go to **Applications > Dynamic Authorization (CoA)**.
2. Leave **UDP Port** empty (3799), unless your server uses another port.
3. Under **Add Client**, enter the RADIUS server's address, for example `10.1.1.5`, and a secret. Click **Add**.
4. Click **Save**.
5. Turn on **RADIUS Dynamic Authorization**.
6. On the RADIUS server, set the router's address, the port and the same secret for dynamic authorization.
7. Test: send a Disconnect-Request that carries the user's Framed-IP-Address. Check the result under **Recent Requests**.

## Related

- [RADIUS Accounting](@applications/radius-accounting): the Acct-Session-Id and the session reports.
- [Captive Portal](@applications/captive-portal): the sessions a CoA-Request can change.
- [AAA](@applications/aaa): the RADIUS server for sign-in.
