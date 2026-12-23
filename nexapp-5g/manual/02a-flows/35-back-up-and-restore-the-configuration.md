---
title: Back up and restore the configuration
description: Save all the router's settings to a file, and load them back into the router or into a replacement of the same type.
menu: System > Files
who: Administrators.
---

Export the router's configuration to a file on your computer, and import it later to bring the settings back, for example after a factory reset or into a replacement router. Importing replaces all the current settings and restarts the router, so the network is down until it is back.

## Who can do it

Administrators. Guest accounts can open **System > Files**, but its buttons are greyed out.

## Before you start

- The backup holds every setting, including the router's accounts and passwords and secrets such as RADIUS and VPN keys. Store it where only administrators can read it.
- Certificates are not in the backup. Keep your own copies of the certificate and key files.
- Load a backup only into a router of the same type.
- To import, the file must end in `.conf` and be at most 1 MB. Its name may contain only letters, digits, `.`, `_`, `-` and `+`, with no spaces. A browser often names a second download of the same file `startup (1).conf`: rename it, for example to `startup-1.conf`.
- After an import, you sign in with an account and password from the backup.

## Steps

**Back up:**

1. Go to **System > Files**.
2. Under **Backup and Restore**, click **Export**.
3. Keep the downloaded file, `startup.conf`, in a safe place. Rename it if you keep several, for example `startup-site1-2026-12-22.conf`.

**Restore:**

4. Go to **System > Files**.
5. Under **Backup and Restore**, choose the backup file.
6. Click **Import**.
7. Follow the steps on the page until it opens the sign-in page. Do not close the page.
8. Sign in with an account and password from the backup.
9. Upload your certificates again if the configuration uses any. See [Certificates](@system/certificates) and [Certificate](@vpn/certificate).

## What you see after

- **Success (back up):** the browser downloads `startup.conf`.
- **Success (restore):** the page shows the steps **Uploading the configuration file**, **Checking and saving the configuration**, **Restarting the router with it**, with the time since the start, and **Router is back**. It then says "Opening the login page…" and the sign-in page opens.
- If the imported configuration gives the router a different address for your computer, the page tells you the new address to open. If it turns the port your computer is plugged into into a WAN port, the page tells you to move the cable to a LAN port.

## Common errors

- **Error:** “Please select import files”: choose the backup file before you click **Import**.
- **Error:** “The size of uploading file is beyond the limit size”: the file is larger than 1 MB. Check that you chose the right file.
- **Error:** “The upgrade file's name is not correct.”: the file name contains brackets, as in `startup (1).conf`. Rename the file and try again.
- **Error:** “Import failed,Please import legal configuration file.”: the file is not a router configuration, or its name has characters other than letters, digits, `.`, `_`, `-` and `+`. Nothing has changed on the router.
- **Error:** “Network is unreachable.Please check it out.”: the router did not come back within 5 minutes at its old address. Leave it on, wait a few more minutes, then open its address again.
- You cannot sign in after the import: sign in with a password from the backup, not the one you used before. See [Forgotten password](@troubleshooting/forgotten-password).

## Reference

See [Files](@system/files) for everything on the page.
