---
title: Local Log
description: Read the router's logs in the browser and download them for Nexapp support.
menu: System > Local Log
---

This page shows the newest part of one of three logs at a time, and downloads all of the router's logs in one file when you need to send them to Nexapp support.

## Settings

| Setting | What it does | Values |
|---|---|---|
| Log list (above the text box) | Chooses the log to show. The list uses short technical names: pick by position. | First entry: the **system log** (default): events of the router and its services. Second entry: the **cloud-management connection log**: the router's connection to the cloud management service. Third entry: the **modem log**: the router's exchanges with the cellular modem. |
| **Live** | Adds new lines to the view as they are logged, every 2 seconds. Untick it to pause the view. | Ticked (default), unticked |
| **Log Display Table** | Shows the last 16 KB of the chosen log. Read-only. | — |

## Buttons

| Button | What it does |
|---|---|
| **Refresh** | Reloads the page. |
| **Export** | Downloads every log in one archive file named `log` followed by the date and time, for example `log20261222143000.tar`. The file holds the whole of each log, not only the part on screen. |

## Read a log

1. Go to **System > Local Log**.
2. Choose the log in the list above the text box.
3. Read the newest lines at the bottom of **Log Display Table**.
4. To read older lines, scroll up. The view stays where you are while new lines arrive.

## Save the logs for Nexapp support

1. Go to **System > Local Log** soon after the problem happens.
2. Click **Export**.
3. Keep the downloaded `.tar` file and send it to Nexapp support with a short description of the problem and the time it happened.

> [!NOTE]
> The router's clock stamps every line. Set the time zone first, so that the times in the log match your own: see [Clock](@system/clock).

## Related

- [Remote Log](@system/remote-log): send the router's log to a syslog server, to keep it for longer.
- [Getting help](@troubleshooting/getting-help): what else to send to Nexapp support.
