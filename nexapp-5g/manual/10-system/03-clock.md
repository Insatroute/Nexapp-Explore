---
title: Clock
description: Set the time zone and the time servers the router takes its time from.
menu: System > Clock
---

The router takes its time from internet time servers (NTP). A correct clock matters: it stamps the logs, scheduled tasks and firewall schedules follow it, and certificate checks need the right date. The router's time is shown at the top of every page.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Status** | Turns network time on or off. Takes effect as soon as you flip it. While it shows **Disabled**, the other settings cannot be changed. | A switch: **Enabled** (default), **Disabled**. |
| **Sync Status** | Shows whether the router has its time from a server. | Sync success, No Sync |
| **NTP Server IP or Domain** | The main time server. Type an address or a name, or pick one from the list. | Up to 64 characters. Required. The list offers `in.pool.ntp.org`, `time.nplindia.org` and `time.google.com`. Default `in.pool.ntp.org`. |
| **NTP Server BackUp** | A second time server. | Up to 64 characters. Optional. Default `pool.ntp.org`. |
| **NTP sync Interval** | How often the router checks its time with the server, in seconds. | 1–65535. Required. Default `600`. |
| **Time Zone** | The router's time zone. | From **(UTC-12:00)** to **(UTC+12:00)**, or **custom**. Default **(UTC+05:30)New-Delhi/Mumbai/Kolkata**. |
| **Time Zone Number** | Shown only when **Time Zone** is **custom**: your offset from UTC in hours. | −10 to 12, for example `-8`. Required with **custom**. |

Buttons: **Save** stores the settings. **Refresh** reloads the page.

### NTP Authentication

With authentication, the router accepts the time only from servers that share a key with it. Use it when your own time servers use keys.

| Setting | What it does | Values |
|---|---|---|
| **Require Authentication** | Ticked: only servers that have a key are used, and a reply without a valid key is rejected. Unticked: a reply with a wrong key is still rejected, but a reply without a key is accepted. | Ticked, unticked |
| **Primary Server Key** | The key for the main server. | **None**, or a stored key |
| **Secondary Server Key** | The key for the backup server. | **None**, or a stored key |
| **Key ID** | The number of a new key. It must match the server's key number. | 1–65535 |
| **Type** | The key's hash type. | MD5, SHA1 |
| **Key Format** | How you type the key. | **ASCII**: 1–64 printable characters, no spaces. **Hex**: 2–128 hex digits, an even number. |
| **Key Value** | The key itself. | As set by **Key Format** |

The key table lists **Key ID**, **Type**, **Key** (always shown as stars), **Length** and a **Del** button. The router stores up to 16 keys. A key is never shown again after you add it. Adding a key with an ID that already exists replaces that key.

### NTP Status

| Field | What it shows |
|---|---|
| **Synchronised** | Sync success or No Sync. |
| **Current Server** | The server in use. |
| **Stratum** | The server's distance from a reference clock. |
| **Offset** | The difference between the router's clock and the server's. |
| **Last Sync** | When the router last set its time. |
| **Authentication** | **off**, **keys set, optional** or **required**. |
| **Last Authentication Result** | The result of the last key check. A failure is shown in red. |

## Set the time zone

1. Go to **System > Clock**.
2. Choose your **Time Zone**.
3. Click **Save**.
4. Check that **Sync Status** shows **Sync success**, and that the time at the top of the page is correct.

## Use your own time server

1. Go to **System > Clock**.
2. Type the server's address in **NTP Server IP or Domain**, for example `10.1.1.5`.
3. Optionally, type a second server in **NTP Server BackUp**.
4. Click **Save**.
5. Check **Sync Status** and **NTP Status**.

## Use a key with your time server

1. Go to **System > Clock**.
2. Under **NTP Authentication**, enter the **Key ID**, **Type**, **Key Format** and **Key Value** that your time server uses.
3. Click **Add Key**.
4. Choose the key in **Primary Server Key** (and in **Secondary Server Key** for the backup server, if it has a key).
5. To refuse servers without a key, tick **Require Authentication**.
6. Click **Save**.
7. Check that **Last Authentication Result** under **NTP Status** shows no failure.

> [!NOTE]
> The router needs a working internet link, or a time server on your network, to set its clock. To set the time by hand on a network without a time server, use the command line: see [Examples](@command-line/examples).

## Related

- [Local Log](@system/local-log) and [Remote Log](@system/remote-log): log lines carry the router's time.
- [Portal users cannot sign in](@troubleshooting/portal-users-cannot-sign-in): why the clock matters for an external captive portal.
