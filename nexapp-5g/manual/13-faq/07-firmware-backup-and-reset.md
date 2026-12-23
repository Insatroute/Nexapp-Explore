---
title: Firmware, backup and reset
description: Saving the configuration, firmware upgrades, backups and restores, factory resets, the reset button and scheduled restarts.
---

## Why does the router not ask me to save the configuration?

Because **Save** on each page applies the settings and keeps them. The router keeps them after a restart, and there is no separate step to save the configuration. Only changes made on the command line need the `write` command. See [Key concepts](@introduction/key-concepts#switches-and-save).

## How do I upgrade the firmware?

Export a backup first. Then go to **System > Files**, choose the `.orx` file from Nexapp under **Upgrade**, leave **Reset** unticked and click **Upgrade**. The router installs the firmware and restarts by itself, and the page waits for it for up to 5 minutes. Never turn the router off or unplug it during an upgrade. See [Upgrade the firmware](@flows/upgrade-the-firmware) and [Files](@system/files#upgrade-the-firmware).

## Does an upgrade erase my settings?

Not unless you tick **Reset**. With **Reset** unticked, the router keeps all its settings. With it ticked, the upgrade also erases all settings and the router starts with its factory settings; the router asks you to confirm first. See [Files](@system/files#upgrade-the-firmware).

## Why is my firmware file refused?

The page takes only a `.orx` file, and refuses files larger than 30 MB. The file name may contain only letters, digits, `.`, `_`, `-` and `+`, with no spaces: rename the file first if needed. See [Files](@system/files#upgrade-the-firmware).

## What does a backup contain?

Every setting, including the router's accounts and secrets such as RADIUS and VPN keys. It does not hold the certificates uploaded on **System > Certificates**, so keep your own copies of those files. Store the backup where only administrators can read it. See [Back up and restore the configuration](@flows/back-up-and-restore-the-configuration) and [Files](@system/files#back-up-the-configuration).

## Why does Import fail?

The file must end in `.conf`, be at most 1 MB, and have a name made only of letters, digits, `.`, `_`, `-` and `+`, with no spaces. A browser often names a second download of the same file `startup (1).conf`: rename it, for example to `startup-1.conf`. If the file is not a router configuration, the page shows "Import failed" and nothing changes. See [Files](@system/files#restore-a-configuration).

## Can I load one router's backup into another?

Only into a router of the same type. Importing replaces all current settings, including the accounts and their passwords, with those in the file. Sign in afterwards with an account and password from the backup, and upload your certificates again if the configuration uses any. See [Files](@system/files#restore-a-configuration).

## How do I restore the factory settings?

On **System > Files**, under **Factory setting**, click **Load** and confirm. If you cannot sign in, hold the reset button for 5 seconds or longer, then release it. Both erase all settings, and the router restarts at `192.168.6.1`, with the sign-in `admin` / `admin`. See [Restore the factory settings](@flows/restore-the-factory-settings) and [Factory settings](@introduction/factory-settings).

## What does a short press of the reset button do?

A press under 1 second restarts the router and keeps the settings. A press between 1 and 5 seconds does nothing. Only a hold of 5 seconds or longer restores the factory settings. See [The router](@introduction/the-router#reset-button).

## Can the router restart itself on a schedule?

Yes. Add a task on **Applications > Timing** with **Task Type** **reboot**. Tasks follow the router's clock, so set the time and time zone on **System > Clock** before you switch the task on. See [Restart on a schedule](@flows/restart-on-a-schedule) and [Timing](@applications/timing).

## How do I contact Nexapp support?

Nexapp's support centre in Pune is open 24 hours a day, 7 days a week. Use the support contact in your customer agreement, or call 1800 210 9991 (toll-free), WhatsApp +91 75583 53535, or write to connect@nexapp.co.in. Before you call, note the router's serial number and software version, and export the logs. See [Getting help](@troubleshooting/getting-help).
