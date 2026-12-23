---
title: Restore the factory settings
description: Erase every setting and start the router as new, from the web interface or with the reset button.
menu: System > Files
who: Administrators, or anyone who can reach the reset button.
---

A factory reset erases all your settings and restarts the router as it was when new: its address is `192.168.6.1` and you sign in as `admin` / `admin`. Use **System > Files** when you can sign in, and the reset button when you cannot.

> [!CAUTION]
> Every setting is lost: accounts and passwords, network and Wi-Fi settings, VPN keys, firewall rules and the configuration saved on the router. The uploaded certificates are erased too, and a reset with the button also removes the installed patches. A factory reset cannot be undone.

## Who can do it

Administrators, from the web interface. Anyone who can reach the router can use the reset button.

## Before you start

- If you can still sign in, export a backup on **System > Files**: see [Back up and restore the configuration](@flows/back-up-and-restore-the-configuration). Keep your own copies of the certificate files.
- Every user loses the connection while the router restarts.
- A computer with an Ethernet cable to a LAN port of the router, set to get its address automatically. Wi-Fi is off in the factory settings.

## Steps

**From the web interface:**

1. Go to **System > Files**.
2. Under **Factory setting**, click **Load**.
3. Confirm the message "Are you sure to recover the configuration from default".
4. Wait for the restart. The page waits for the router and then opens the sign-in page.
5. If your computer has a fixed address, make sure it is in the `192.168.6.0/24` network, then open `http://192.168.6.1`.
6. Sign in as `admin` / `admin` and set a new password.

**With the reset button:**

1. Make sure the router is on and has finished starting.
2. Press the reset button and hold it for 5 seconds or longer, then release it. For where the button is, see [The router](@introduction/the-router#reset-button).
3. Wait for the router to restart.
4. Connect your computer to a LAN port and open `http://192.168.6.1`.
5. Sign in as `admin` / `admin` and set a new password.

Then import your backup, or set the router up again: see [Quick start](@getting-started/quick-start).

## What you see after

- **From the web interface:** after you confirm, the page shows "Factory settings restored. Router is rebooting..." and then opens the sign-in page.
- **Success:** the sign-in page opens at `http://192.168.6.1`. After you sign in as `admin` / `admin`, the **Set a new password** form opens with the text "Change the default password to continue".
- **Status > Basic Information** shows the factory **Host Name**, `IRX100-5G`, and the LAN address `192.168.6.1` with the subnet mask `255.255.255.0`.

## Common errors

- **Error:** “Network is unreachable.Please check it out.”: the router did not answer within 5 minutes. Leave it on, wait a few more minutes, then open `http://192.168.6.1` again.
- The sign-in page does not open after the reset: your computer is not in the router's network. Set it to get its address automatically, or give it a fixed address such as `192.168.6.10`, and use a cable.
- The router only restarted, and the settings are still there: the button was pressed for less than 5 seconds. A short press, under 1 second, only restarts the router, and a press between 1 and 5 seconds does nothing. Hold it for 5 seconds or longer.
- You are locked out again after importing a backup: the backup holds the accounts and passwords it had when you exported it, and also the change that locked you out if you exported it afterwards. Reset again and set the router up without that backup. See [Forgotten password](@troubleshooting/forgotten-password).

## Reference

See [Factory settings](@introduction/factory-settings) for the settings after a reset, and [Files](@system/files#reset-to-factory-settings) for the page.
