---
title: Firmware, backups and files
description: Messages when you upgrade the firmware, export or import a backup, reset or restart the router, and upload certificates.
---

Full details: [Files](@system/files), [Certificates](@system/certificates), [Certificate](@vpn/certificate), [Basic Information](@status/basic-information), [Factory settings](@introduction/factory-settings).

Export a backup before you upgrade, import or reset: see [Files](@system/files#back-up-the-configuration).

### Firmware upgrade

| Message or symptom | What it means | What to do |
|---|---|---|
| "Please select upgraded files" | You clicked **Upgrade** without a file. | Choose the `.orx` file first. |
| "The size of uploading file is beyond the limit size" | The file is larger than 30 MB. A firmware file is smaller. | Check that you chose the `.orx` file that Nexapp supplied. |
| The upgrade does not start, or the file is refused, although it is the right file | The file name has characters that the router does not accept: only letters, digits, `.`, `_`, `-` and `+` are allowed, with no spaces. A browser often adds a space and brackets to a second download, for example `fw (1).orx`. | Rename the file, for example to `fw-1.orx`, and try again. |
| "Reset is ticked: the upgrade will also erase ALL settings and the router comes back with factory defaults. Continue?" | **Reset** is ticked. | Click **Cancel** and untick **Reset** for a normal upgrade. Click **OK** only if you want to erase all settings. |
| "Upgrade is ok, Please wait..." | The router accepted the firmware and restarts with it. | Wait. Do not turn the router off and do not close the page. The page waits for up to 5 minutes, then opens the sign-in page. |
| The page says the upgrade failed | The router did not accept the file. | Check that the file is the `.orx` file Nexapp supplied for this router, download it again and try once more. If it fails again, see [Getting help](@troubleshooting/getting-help). |
| The page says the upgrade failed because the network does not work | The browser lost the connection to the router while it sent the file. | Check the connection, preferably use a cable, and try again. |
| The page says the network failed but the router is still upgrading, and asks you to wait about three minutes | The browser lost contact during the upgrade, but the router goes on. | Leave the router on and wait. Then open the router's address again. |
| "Network is unreachable" after 5 minutes | The router has not answered yet. | Leave the router on, wait a few more minutes, then open `http://192.168.6.1` (or your router's address) again. |
| After the upgrade, **Software Version** shows the old version | The router still runs the old firmware. | Upgrade again. If it repeats, see [Getting help](@troubleshooting/getting-help). |

> [!CAUTION]
> Never turn the router off or unplug it during an upgrade.

### Backup and restore

| Message or symptom | What it means | What to do |
|---|---|---|
| "Please select import files" | You clicked **Import** without a file. | Choose the backup file first. |
| "The upgrade file's name is not correct." | The backup's file name has a bracket, for example `startup (1).conf`. | Rename it, for example to `startup-1.conf`, and import again. |
| The import file is refused at once | The file must end in `.conf`, and its name may contain only letters, digits, `.`, `_`, `-` and `+`, with no spaces. | Rename the file. |
| "The size of uploading file is beyond the limit size" | The file is larger than 1 MB. A backup is smaller. | Check that you chose the backup file. |
| An alert that starts "Import failed" | The file is not a router configuration, or its name has other characters. Nothing changed. | Import a file that **Export** made on a router of the same type. |
| "Configuration imported successfully.Router is rebooting." | The router stores the configuration and restarts with it. | Wait. The page shows each step, and then opens the sign-in page. |
| The page tells you a new router address to open | The imported configuration gives the router another LAN address. | When the router is back, let your computer get a new address (unplug and plug the cable if it does not), then open the address shown. |
| The page tells you to move the cable to a LAN port | In the imported configuration, the port your computer uses becomes a WAN port. | Move the cable to a LAN port after the restart. |
| You cannot sign in after an import | The backup holds the accounts and passwords as they were when it was exported. | Sign in with an account and password from the backup. |
| Certificates are missing after an import or a factory reset | Uploaded certificates are not in the backup. | Upload them again on [Certificates](@system/certificates) and [Certificate](@vpn/certificate). |

### Reset and restart

| Message or symptom | What it means | What to do |
|---|---|---|
| "Are you sure to recover the configuration from default" | **Load** under **Factory setting** asks before it erases all settings. | Click **OK** only after you exported a backup, if you may want the settings back. |
| "Factory settings restored. Router is rebooting..." | The router erased its settings and restarts. | Wait. Then sign in at `http://192.168.6.1` as `admin` / `admin` and set a new password. |
| `http://192.168.6.1` does not open after a reset | Your computer has a fixed address in another network. | Give the computer an address in `192.168.6.0/24`, or let it get one by DHCP. |
| "Are you sure to reboot the router?" | **Reboot** asks before it restarts the router. All settings are kept. | Click **OK** to restart. |
| "Router is rebooting." | The router restarts. | Wait, then sign in again. |
| "Are you sure to delete this patch?" | You asked to delete a patch under **Patch Operation**. | Delete a patch only when Nexapp support asks you to. |

### Certificates on System > Certificates

| Message or symptom | What it means | What to do |
|---|---|---|
| "The name is 1-20 characters: letters, digits, _ and -" | The **Name** is not valid. | Choose a name that follows the rule. |
| "A file is larger than 64 KB." | A certificate or key file is too large. | Check that you chose the right file. |
| The upload is refused because a certificate with the same type and name exists | Names are unique per type. | Delete the old certificate first, or use another name. |
| The upload is refused because the private key does not match, or is missing | A server or client certificate is accepted only with its own private key. | Choose the matching key in **Private key file**, or upload a PKCS#12 bundle that holds both. |
| The upload is refused because the file or key cannot be read | The file is not PEM, DER or PKCS#12, or the PKCS#12 bundle or the key is protected and the **Password** is wrong or empty. | Enter the **Password** of the bundle or key. |
| **Delete** is not available for a certificate | A setting uses the certificate: **in use** is shown with it. | Change that setting first. |
| A certificate is marked **expired** or **not valid yet** | The validity dates do not include the router's date. | Check the time on [Clock](@system/clock). Replace an expired certificate. |

### Before you upgrade, import or reset

1. Export a backup on [Files](@system/files) and keep it in a safe place.
2. Make sure you have your own copies of the certificate files you uploaded.
3. Note the **Software Version** on [Status > Basic Information](@status/basic-information).
4. Use a computer connected with a cable, and do not close the page while the router restarts.
5. After the restart, sign in and check **Software Version**, the internet link and your VPNs.
