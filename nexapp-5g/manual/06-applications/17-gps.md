---
title: GPS
description: The settings for position reports to one or two servers. This model has no GPS receiver and sends no reports.
menu: Applications > GPS
---

On a router with a GPS receiver, this page sends its position to up to two servers, for example a fleet tracking system. The router's position is on [GPS status](@status/gps).

This router has no GPS receiver. The only position it has is an approximate one, worked out from the mobile cell it is connected to. It can be a few hundred metres to several kilometres from the router.

> [!IMPORTANT]
> This router sends no position reports. Reports are made only from the position a GPS receiver gives. The approximate position from the mobile cell is not sent: it is shown only on [GPS status](@status/gps). You can save the settings on this page, but no reports go out.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **GPS Service** | Switches GPS reports on or off. | A switch: **Enabled**, **Disabled**. |
| **Work Mode** | How the router sends reports: it connects to the servers. | **Client** |
| **Protocol** | The network protocol for the reports. | **TCP**, **UDP** |
| **GPGGA** | Sends GGA messages (time, position and fix quality). | **Enable**, **Disable** (default) |
| **GPVTG** | Sends VTG messages (course and speed). | **Enable**, **Disable** (default) |
| **Timezone** | Your time zone. | A list of UTC offsets with example cities. Default **(UTC+00:00)London/Madrid/Dublin**. |

### Server1 and Server2

Each server has its own settings:

| Setting | What it does | Values |
|---|---|---|
| **Server IP or Domain** | The server that receives the reports. | Up to 64 characters. Required for **Server1**. |
| **Server Port** | The server's port. | 1–65535. Required for **Server1**. |
| **Local Port** | The router's port for this connection. | 1–65535. |
| **Packet Header** | Text added at the start of each report. | Up to 64 characters. Optional. |
| **Packet Tailer** | Text added at the end of each report. | Up to 64 characters. Optional. |
| **GPS Report Interval** | How often the router sends a report. | 1–65535 seconds. Default 120. |

Click **Save** to store the settings. **Refresh** reloads the page.

## Report the position to a tracking server

These steps are for a router with a GPS receiver. On this model they save the settings, but no reports are sent.

1. Go to **Applications > GPS** and turn on **GPS Service**.
2. Choose the **Protocol** your server expects, for example **TCP**.
3. Set **GPGGA** and **GPVTG** to **Enable** or **Disable**, as your server expects.
4. Choose your **Timezone**.
5. Under **Server1**, enter **Server IP or Domain**, for example `203.0.113.30`, and **Server Port**, for example `5005`.
6. Set **GPS Report Interval**, for example `60`.
7. Click **Save**.
8. If **GPS Service** shows **Disabled** after saving, turn it on.

## Related

- [GPS status](@status/gps): the router's approximate position.
