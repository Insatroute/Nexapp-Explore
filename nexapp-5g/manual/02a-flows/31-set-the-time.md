---
title: Set the time and time zone
description: Set the router's time zone and the time servers it takes its time from, or set the time by hand.
menu: System > Clock
who: Administrators.
---

The router takes its time from internet time servers (NTP). The clock stamps the logs, scheduled tasks and firewall schedules follow it, and certificate checks need the right date. Set your time zone, and your own time server if you have one.

## Who can do it

Administrators. Guest accounts can open the page but cannot save.

## Before you start

- At the factory, network time is on, with the server `in.pool.ntp.org`, the backup server `pool.ntp.org`, a check every 600 seconds and the time zone **(UTC+05:30)New-Delhi/Mumbai/Kolkata**.
- The router needs a working internet link, or a time server on your network.
- Your time zone. If it is not in the list, your offset from UTC in whole hours, from −10 to 12.

## Steps

1. Go to **System > Clock**.
2. Check that **Status** shows **Enabled**. While it shows **Disabled**, the other settings cannot be changed: turn it on.
3. Choose your **Time Zone**. If it is not in the list, choose **custom** and enter your offset from UTC in **Time Zone Number**, for example `-8`.
4. Optional: to use your own time server, type its address in **NTP Server IP or Domain**, for example `192.168.6.10`, and a second server in **NTP Server BackUp**.
5. Click **Save**.
6. Check **Sync Status** and the time at the top of the page.

**No time server?** Set the time by hand on the command line. The date is written `MMDDYYYY` and the time `HHMMSS` (24-hour clock). This sets 22 December 2026, 14:30:00:

```
enable
configure terminal
service ntp
handwork date 12222026 time 143000
end
write
```

## What you see after

- **Success:** **Sync Status** shows **Sync success**, and the time at the top of every page is right.
- Under **NTP Status**, **Synchronised** shows **Sync success**, **Current Server** shows the server in use and **Last Sync** shows when the router last set its time.
- On the command line, `show date` shows the router's date and time.

## Common errors

- **Error:** “NTP Server IP or Domain can not be empty.”: enter a time server, or pick one from the list.
- **Error:** “NTP sync Interval can not be empty.” or “NTP sync Interval value is out of range [1 - 65535].”: enter a number of seconds from 1 to 65535. The factory value is `600`.
- **Error:** “Time Zone Number can not be empty.” or “Time Zone Number value is out of range [-10 - 12].”: with **custom**, enter your offset in hours from −10 to 12.
- **Sync Status** stays **No Sync**: the router cannot reach the time server. Check the internet link, and ping the server from **System > Network Test**.
- The time is wrong by a number of hours: the **Time Zone** is wrong. Choose the right one and click **Save**.
- With NTP keys, **Last Authentication Result** shows a failure in red: the **Key ID**, **Type** or **Key Value** does not match the server's key.

## Reference

See [Clock](@system/clock) for every setting, including NTP keys, and [Examples](@command-line/examples) for setting the time by hand.
