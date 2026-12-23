---
title: Files
description: Upgrade the firmware, back up and restore the configuration, reset the router to its factory settings and restart it.
menu: System > Files
who: Administrators. Guest accounts can look but not change.
---

This page holds everything that changes the router's software or its whole configuration. Read [Upgrade the firmware](#upgrade-the-firmware) before you upgrade.

## What is on the page

| Part | What it does |
|---|---|
| **Upgrade** | **Firmware Setting**: choose a firmware file, then click **Upgrade**. Tick **Reset** to also erase all settings. |
| **Backup and Restore** | **Backup setting**: **Export** downloads the configuration; choose a file, then click **Import** to load a configuration. |
| **Factory setting** | **Load** puts the router back to its factory settings. |
| **Patch Operation** | Lists the patches installed on the router, with **Patch Name** and **Patch Version**. Delete a patch only when Nexapp support asks you to. |
| **Reboot** (at the bottom) | Restarts the router. All settings are kept. |
| **Refresh** (at the bottom) | Reloads the page. |

## Upgrade the firmware

Nexapp supplies firmware as a file that ends in `.orx`. Upload only that file: the router does not treat other files as firmware. The page refuses files larger than 30 MB. The file name may contain only letters, digits, `.`, `_`, `-` and `+`, with no spaces: rename the file first if needed.

The **Reset** box decides what happens to your settings:

| Reset | Result |
|---|---|
| Unticked | The router keeps all its settings. Use this for a normal upgrade. |
| Ticked | The upgrade also erases ALL settings, and the router starts with its factory settings. The router asks you to confirm first. |

Follow this order:

1. Go to **System > Files** and click **Export** under **Backup and Restore**. Keep the downloaded `startup.conf` file.
2. Make sure you have your own copies of any certificate files you uploaded: they are not in the backup.
3. Note the **Software Version** on [Status > Basic Information](@status/basic-information).
4. Back on **System > Files**, under **Upgrade**, choose the `.orx` file.
5. Leave **Reset** unticked.
6. Click **Upgrade**.
7. Wait. The router installs the firmware and restarts by itself. The page waits for it for up to 5 minutes and then opens the sign-in page. Do not turn the router off, and do not close the page.
8. Sign in again.
9. Check on **Status > Basic Information** that **Software Version** shows the new version.

> [!CAUTION]
> Never turn the router off or unplug it during an upgrade.

> [!TIP]
> If the page shows "Network is unreachable" after 5 minutes, leave the router on, wait a few more minutes, then open `http://192.168.6.1` (or your router's address) again.

## Back up the configuration

1. Go to **System > Files**.
2. Under **Backup and Restore**, click **Export**.
3. Keep the downloaded file, `startup.conf`, in a safe place. Rename it if you keep several, for example `startup-site1-2026-12-22.conf`.

> [!IMPORTANT]
> The backup holds every setting, including the router's accounts and secrets such as RADIUS and VPN keys. Store it where only administrators can read it.

> [!NOTE]
> Certificates uploaded on [Certificates](@system/certificates) are not in the backup. Keep copies of the certificate and key files yourself.

## Restore a configuration

Load a backup only into a router of the same type. Loading it replaces all current settings, including the accounts and their passwords, with those in the file.

1. Go to **System > Files**.
2. Under **Backup and Restore**, choose the backup file. It must end in `.conf` and be at most 1 MB. Its name may contain only letters, digits, `.`, `_`, `-` and `+`, with no spaces.
3. Click **Import**.
4. Follow the steps on the page: **Uploading the configuration file**, **Checking and saving the configuration**, **Restarting the router with it**, **Router is back**. The page then opens the sign-in page.
5. Sign in with an account and password from the backup.
6. Upload your certificates again if the configuration uses any.

If the file is not a router configuration, or its name has other characters, the page shows "Import failed" and nothing changes.

> [!NOTE]
> If the imported configuration gives the router a different LAN address, the page tells you the new address to open. If it turns the port your computer is plugged into into a WAN port, the page tells you to move the cable to a LAN port.

> [!TIP]
> A browser often names a second download of the same file `startup (1).conf`. Rename it before you import it, for example to `startup-1.conf`, or the router refuses the name.

## Reset to factory settings

A factory reset erases all settings, the uploaded certificates and the saved configuration, then restarts the router. Afterwards:

- the router's address is `192.168.6.1` (network `192.168.6.0/24`);
- the sign-in is `admin` / `admin`, and the router asks you to set a new password;
- everything else is as listed in [Factory settings](@introduction/factory-settings).

Export a backup first if you may want the settings back.

### From this page

1. Go to **System > Files**.
2. Under **Factory setting**, click **Load**.
3. Confirm the message "Are you sure to recover the configuration from default".
4. Wait for the restart. The page waits for the router and then opens the sign-in page.
5. If your computer has a fixed address, make sure it is in the `192.168.6.0/24` network, then open `http://192.168.6.1`.
6. Sign in as `admin` / `admin` and set a new password.

### With the reset button

Use the reset button on the router when you cannot sign in to the web interface.

The button is inside the small hole marked **RESET**, next to the **POWER** connector. Press it with a thin, blunt object such as a straightened paper clip.

| Press | Result |
|---|---|
| Short press (less than 1 second) | The router restarts. All settings are kept. |
| Hold for 5 seconds or longer, then release | Factory reset: the router erases all settings, uploaded certificates and installed patches, then restarts. |

1. Keep the router powered on.
2. Press and hold the reset button for at least 5 seconds, then release it.
3. Wait for the router to restart.
4. Connect a computer to a LAN port and open `http://192.168.6.1`.
5. Sign in as `admin` / `admin` and set a new password.
6. Import a backup, or set the router up again.

## Restart the router

1. Go to **System > Files**.
2. Click **Reboot** at the bottom of the page.
3. Confirm "Are you sure to reboot the router?".
4. Wait for the restart. All settings are kept.

## Related

- [Status > Basic Information](@status/basic-information): the software version and serial number.
- [Certificates](@system/certificates): upload certificates again after a reset.
- [Cannot reach the router](@troubleshooting/cannot-reach-the-router): when the reset button is the way back in.
