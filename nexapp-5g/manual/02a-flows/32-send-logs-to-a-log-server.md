---
title: Send logs to a log server
description: Send the router's log to a syslog server, to keep it longer or to collect the logs of many routers in one place.
menu: System > Remote Log
who: Administrators.
---

The router keeps its log on the router itself. Send it to a syslog server as well, to keep it for longer or to collect the logs of many routers in one place. Sending is off at the factory.

## Who can do it

Administrators. Guest accounts can open the page but cannot save.

## Before you start

- The syslog server's IPv4 address, for example `192.168.6.20`. The page accepts an IPv4 address only, not a domain name.
- The port the server listens on. The factory setting is `514`.
- The router must reach the server. For a server on the far side of a VPN or the internet, test it with **Ping** on **System > Network Test**.
- The router's clock stamps every line. Set the time zone first: see [Set the time and time zone](@flows/set-the-time).

## Steps

1. Go to **System > Remote Log**.
2. Turn on the **Log Status** switch. While it shows **Disabled**, the other settings cannot be changed.
3. Enter the server's address in **Remote IP or Domain**, for example `192.168.6.20`. The field holds `192.168.6.100` at the factory: change it to your server.
4. Leave **Remote Port** at `514` unless your server uses another port.
5. Click **Save**.
6. Check on the syslog server that lines from the router arrive.

## What you see after

- **Success:** on the syslog server, lines from the router arrive, stamped with the router's time.
- On the router, **Log Status** shows **Enabled**, and **Refresh** shows the server and port you saved.

## Common errors

- **Error:** “Remote IP or Domain can not be empty.”: enter the server's address.
- **Error:** “Remote IP or Domain value is illegal.”: the entry is not an IPv4 address, for example a domain name. Enter the server's IPv4 address.
- **Error:** “Remote Port can not be empty.” or “Remote Port value is out of range [1 - 65535].”: enter the server's port.
- Nothing arrives on the server: check the address and port, that the server accepts messages from the router's address, and that the router reaches the server with **Ping** on **System > Network Test**.

To stop sending the log, turn off the **Log Status** switch.

## Reference

See [Remote Log](@system/remote-log) for every setting, and [Local Log](@system/local-log) to read the log on the router.
