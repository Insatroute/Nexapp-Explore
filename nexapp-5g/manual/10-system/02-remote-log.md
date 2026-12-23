---
title: Remote Log
description: Send the router's log to a syslog server on your network.
menu: System > Remote Log
---

To keep the router's log for longer, or to collect the logs of many routers in one place, send it to a syslog server. Sending is off at the factory.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Log Status** | Turns sending on or off. Takes effect as soon as you flip it. While it shows **Disabled**, the other settings cannot be changed. | A switch: **Enabled**, **Disabled** (default). |
| **Remote IP or Domain** | The syslog server. | An IPv4 address. Required. The field is filled with `192.168.6.100` at the factory: change it to your server. |
| **Remote Port** | The port the server listens on. | 1–65535. Required. Default `514`. |

Buttons: **Save** stores the server and port. **Refresh** reloads the page.

## Send the log to a syslog server

1. Go to **System > Remote Log**.
2. Turn on the **Log Status** switch.
3. Enter the server's address in **Remote IP or Domain**, for example `10.1.1.20`.
4. Leave **Remote Port** at `514` unless your server uses another port.
5. Click **Save**.
6. Check on the syslog server that lines from the router arrive.

> [!NOTE]
> The router's clock stamps every line. Set the time zone first: see [Clock](@system/clock).

> [!TIP]
> If the server is on the far side of a VPN or the internet, make sure the router can reach it: test with **Ping** on [Network Test](@system/network-test).

## Stop sending the log

1. Go to **System > Remote Log**.
2. Turn off the **Log Status** switch.

## Related

- [Local Log](@system/local-log): read the logs on the router.
