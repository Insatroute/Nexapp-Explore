---
title: Upgrade the firmware
description: Install a new firmware version from Nexapp and keep your settings.
menu: System > Files; Status > Basic Information
who: Administrators.
---

Install a new firmware version that Nexapp supplies. The router installs it and restarts by itself, so the network is down for some minutes. Your settings are kept, as long as you leave **Reset** unticked.

## Who can do it

Administrators. Guest accounts can open **System > Files**, but its buttons are greyed out.

## Before you start

- The firmware file from Nexapp. It ends in `.orx` and is at most 30 MB. Its name may contain only letters, digits, `.`, `_`, `-` and `+`, with no spaces: rename the file first if needed.
- A backup of the configuration: see [Back up and restore the configuration](@flows/back-up-and-restore-the-configuration). Keep your own copies of any certificate files you uploaded: they are not in the backup.
- A quiet time: every user loses the connection while the router restarts. The page waits for the router for up to 5 minutes.

> [!CAUTION]
> Never turn the router off or unplug it during an upgrade.

## Steps

1. Go to **System > Files** and click **Export** under **Backup and Restore**. Keep the downloaded `startup.conf` file.
2. Note the **Software Version** on **Status > Basic Information**.
3. Back on **System > Files**, under **Upgrade**, choose the `.orx` file.
4. Leave **Reset** unticked.
5. Click **Upgrade**.
6. Wait. The router installs the firmware and restarts by itself. Do not turn the router off, and do not close the page.
7. When the sign-in page opens, sign in again.
8. Check on **Status > Basic Information** that **Software Version** shows the new version.

## What you see after

- **While it works:** the page shows "send....", then "Please wait several minutes and don't change the current web page.", then "Upgrade is ok, Please wait...". It waits for the router to come back and opens the sign-in page.
- **Success:** **Software Version** on **Status > Basic Information** shows the new version, and **Uptime** shows that the router has just started. Your settings are unchanged.

## Common errors

- **Error:** “Please select upgraded files”: choose the `.orx` file before you click **Upgrade**.
- **Error:** “The size of uploading file is beyond the limit size”: the file is larger than 30 MB. Check that you chose the firmware file from Nexapp.
- **Error:** “File Name has illegal ascii code.”: the file name has characters that are not plain letters, digits or punctuation. Rename the file.
- **Message:** “Reset is ticked: the upgrade will also erase ALL settings and the router comes back with factory defaults. Continue?”: you ticked **Reset**. Click **Cancel** and untick **Reset** to keep your settings.
- **Error:** “upgrade failed .”: the upgrade did not succeed. Check that the file is the firmware file from Nexapp, then try again.
- **Error:** “upgrade failed .Network does not work”: the page could not send the file to the router. Check the connection to the router and try again.
- **Message:** “Network failed ,upgrading is working on router please wait for about three minutes.”: the page lost the connection while the router upgrades. Wait; do not turn the router off.
- **Error:** “Network is unreachable.Please check it out.”: the router did not answer within 5 minutes. Leave it on, wait a few more minutes, then open `http://192.168.6.1` (or your router's address) again.

## Reference

See [Files](@system/files#upgrade-the-firmware) for the upgrade and the **Reset** box, and [Basic Information](@status/basic-information) for the software version.
