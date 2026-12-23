---
title: How the router reports problems
description: Where the router tells you that something is wrong: alerts on Save, greyed-out fields, status pages, the log and the command line.
---

Full details: [The web interface](@getting-started/the-web-interface), [Accounts and access](@introduction/accounts-and-access), [User Sessions](@status/user-sessions), [Local Log](@system/local-log), [Modes and saving](@command-line/modes-and-saving).

### Overview

Most problems show up in one of five places: an alert box in the browser, a field you cannot change, a status page, the router's log, or a line that starts with `%` on the command line. The browser checks most fields before anything is sent to the router: a message that starts with the name of a field, for example "… can not be empty.", comes from this check, and nothing has been changed on the router. Messages are quoted in this chapter exactly as the router shows them, spelling included.

| Message or symptom | What it means | What to do |
|---|---|---|
| An alert box opens when you leave a field or click **Save**, and the message starts with the field's name, for example "… value is out of range [1 - 65535]." | The browser refused the value. Nothing was sent to the router. For a number out of range or a wrong address, the field goes back to the value it had before. | Correct the field and click **Save** again. The common messages are listed in [Settings are not saved](@troubleshooting/settings-not-saved). |
| A field is marked with a red `*` | The field is required. **Save** refuses an empty required field. | Fill it in before you click **Save**. |
| A question with **OK** and **Cancel**, for example "Are you sure to reboot the router?" | The router asks before an action that interrupts users, erases settings or deletes something. | Click **OK** to go on, or **Cancel** to stop. Nothing changes until you click **OK**. |
| All the fields of a page are greyed out | Either the page's service is off (many pages grey out their settings until their switch shows **Enabled**), or you are signed in with a guest account. A guest account can look but not change. | Turn the service on first, then change the settings and click **Save**. For a guest account, sign in with an administrator account. |
| A setting described in this manual is not on the page | Some settings appear only with certain choices. For example, **Band Lock** appears on [Modem](@network/modem) only when **Network Type** is 4g or 5g, and the [WLAN](@network/wlan) page hides **Channel** in station mode. | Choose the value that shows the setting. The setting tables of each page say when a setting is shown. |
| "store error." | The router did not store the change you sent. | Click **Refresh** to see the values the router holds now, and try again. If it happens again, export the log (below) and see [Getting help](@troubleshooting/getting-help). |
| A message appears on the page itself, next to a field or above a table, instead of in a box | Newer pages show the router's answer on the page. For example, [Captive Portal](@applications/captive-portal) has a status line, [VLANs](@network/vlans) marks a wrong VLAN ID next to the field, and [Certificates](@system/certificates) shows the result of an upload. | Read the message, correct the setting and save again. |
| A settings page still shows old values | A settings page shows the values it had when you opened it. | Click **Refresh**. Changes you have not saved are lost. |
| You are suddenly back on the sign-in page | Your session ended: you signed out, the router restarted, a fourth browser signed in and yours was the oldest, you changed your own password, or an administrator deleted your account. | Sign in again. See [Signing out and sessions](@getting-started/signing-out-and-sessions). |

### Status pages

| Message or symptom | What it means | What to do |
|---|---|---|
| [Basic Information](@status/basic-information) shows **No Uplink** / **No Internet** under **Connectivity** | The router has no working internet link. | See [No internet](@troubleshooting/no-internet). |
| A status page shows figures that do not move | A status page reloads itself every 15 seconds, but only while its browser tab is in front, you are not typing and the **NXP-CLI** console is closed. | Close the **NXP-CLI** console, or click **Refresh**. |
| A red or yellow health dot next to a device on [User Sessions](@status/user-sessions) | Red, **Problem**: the device has no IP address, the router cannot find its hardware address on the network, or its Wi-Fi signal is very weak. Yellow, **Degraded**: a weak Wi-Fi signal, many repeated frames or a low data rate. | Hover over the dot for the reason. Click **Diagnose** on the device's row: it checks the device's path step by step. |
| "The diagnostic could not run." | **Diagnose** did not finish. The page waits up to a minute for it. | Click **Diagnose** again. If it repeats, note it for Nexapp support. |

### The log and the command line

| Message or symptom | What it means | What to do |
|---|---|---|
| You want to know what happened earlier | The router writes its events to its logs. [Local Log](@system/local-log) shows the system log, the cloud-management connection log and the modem log, one at a time, with the last 16 KB of the chosen log on screen. | Choose the log, read the newest lines at the bottom, and click **Export** to save the whole of every log for Nexapp support. Set the time zone on [Clock](@system/clock) first, so that the times are right. |
| You need the log of a longer period, or of many routers | A syslog server on your network can keep the logs for longer, and collect those of many routers in one place. | Send the log to a syslog server with [Remote Log](@system/remote-log). |
| On the command line, a line that starts with `%`, for example "% Unknown command." | The command line refused the command, or warns you. | See [Command-line messages](@troubleshooting/command-line-messages). |

### Where to look first

1. Read the whole message. Most messages say which field or which limit is wrong.
2. Open the status page of the feature: for example [Status > Modem](@status/modem) for the cellular link, [Status > WLAN](@status/wlan) for Wi-Fi, or the tunnel list on the VPN page.
3. Look up the area you were working in, in the sections that follow, and follow the link to the full description of the page.
4. Read [Local Log](@system/local-log) for the time the problem happened.
5. If you are still stuck, see [Getting help](@troubleshooting/getting-help).
