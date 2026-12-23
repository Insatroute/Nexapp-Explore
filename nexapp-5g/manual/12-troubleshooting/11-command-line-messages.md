---
title: Command-line messages
description: What the command line's messages mean at sign-in, when a command is refused, and when you save.
---

Full details: [Opening the command line](@command-line/opening-the-command-line), [Modes and saving](@command-line/modes-and-saving), [Show commands](@command-line/show-commands), [Diagnostics](@command-line/diagnostics), [Examples](@command-line/examples).

The command line marks its errors and warnings with `%` at the start of the line. In the messages below, "…" stands for a number or a name that the router fills in.

### Signing in

| Message or symptom | What it means | What to do |
|---|---|---|
| "% Bad passwords, Remaining … opportunities!" | The password was wrong. The number is how many tries are left. | Type the password again, carefully. |
| "% Authentication faild more than … times!", then "% Try again after … second!" | Too many wrong passwords in a row. The router refuses SSH and Telnet sign-ins for the number of seconds shown. | Wait, then sign in with the right password. If the password is lost, see [Signing in and passwords](@troubleshooting/forgotten-password). |
| "% Bad enable passwords, too many failures!" | `enable` asks for a password, and it was typed wrong too often. | Sign in again and type the right password after `enable`. |
| "% Warning: this account still has the factory password. Set a new one:", followed by the commands to use | The account you signed in with still has its factory password. | Set a new password with the commands shown, then `write`. See [Examples](@command-line/examples). |
| "Vty connection is timed out." | The session was idle for too long, and the router closed it. | Connect and sign in again. |
| The connection is refused before any prompt | SSH or Telnet is turned off for that side on [Access Control](@security/access-control), or a filter blocks your computer. | Use the web interface, or turn on **SSH(CLI)** for the LAN. |

### The NXP-CLI console in the web interface

| Message or symptom | What it means | What to do |
|---|---|---|
| "% The CLI is not answering yet. Press enter to try again." | The console has not reached the command line yet. | Press Enter. |
| "% The CLI session was closed. Press enter to start a new one." | The session ended. | Press Enter to start a new session. |
| You are asked for **Username** and **Password** in the console | Only administrator accounts are signed in straight away. | Sign in with your account. |

### Typing commands

| Message or symptom | What it means | What to do |
|---|---|---|
| "% Unknown command." | The command is mistyped, or it does not exist in the mode you are in. | Check the prompt: many commands need privileged mode (`IRX100-5G#`, after `enable`) or configuration mode (after `configure terminal`). Type `?` to list the words that can come next. |
| "% Command incomplete." | Words are missing at the end of the command. | Type the command with `?` at the end to see what comes next. |
| "% Ambiguous command." | The shortened word matches more than one command. | Type more letters of the word, or press Tab. |
| "% Permission denied" | Your account may not run this command. | Sign in with an administrator account. |

### Values that are refused

| Message or symptom | What it means | What to do |
|---|---|---|
| "% Invalid value" | A value is out of range or in the wrong form. | Type `?` in place of the value to see what is allowed. |
| "% Malformed address" / "% Invalid address, use A.B.C.D/M" | An address is not written the way the command needs. | Write it like `192.168.6.1` or `10.9.0.1/24`, as the message says. |
| "% … has host bits set, the subnet is …" | You gave an IPsec network with host bits set. | Use the subnet the message shows. |
| "% At most … rules" | The list is full. | Delete a rule first. |
| "% Cannot use this SSID: another SSID on this radio is already named …" | The SSID name is used on that radio. | Choose another name. |
| "% Cannot enable this SSID: … SSIDs are already active, at most … are allowed in total on both radios. Shut down or delete another SSID first." | The router serves up to 10 SSIDs. | Shut down or delete another SSID first. |
| "% Invalid key (44 base64 characters ending with =)" / "% Unknown peer, set its allowed-ips first" | A WireGuard key is not valid, or you set a peer value before its allowed IPs. | Paste the complete key. Give the peer its allowed IPs first. |
| "% VRF … is used by routes: remove them first" | Routes point to the VRF you want to remove. | Remove those routes first. |
| "% password: 1-… printable characters, no space, quote, backslash, ? or #" | The captive portal's local user password has a character that is not allowed. | Choose another password. |
| "Error : Max Account number of admin is …" / "Error : Max Account number of guest is …" | The router holds up to 50 accounts of each level. | Delete an account you no longer use. |
| "Error : Has illegal characters …" | The account name or password has characters that are not allowed. | Choose another name or password. |
| "The password needs", followed by what is missing | The new password breaks the password policy. | Use 8 to 64 characters (or the minimum set), with an uppercase letter, a lowercase letter, a digit and a special character. |
| A line that says the password must not contain spaces or `!` `?` `:` `"` | The new password has a forbidden character. | Leave out spaces and `!` `?` `:` `"`. |

### Saving

| Message or symptom | What it means | What to do |
|---|---|---|
| A line that starts with "Configuration saved to" | `write` saved the configuration. The router loads it at its next start. | Nothing more to do. |
| Your command-line changes are gone after a restart | The running configuration was not saved. | Type `write` in privileged mode after each change. |

> [!NOTE]
> Changes made in the web interface are saved by themselves. Only command-line changes need `write`.

### If a command is refused

1. Look at the prompt, and move to the right mode: `enable`, then `configure terminal`, then `service` and the block's name.
2. Type the command with `?` where you are unsure, to list what can come next.
3. Check the value against the setting's range on the web page that has the same setting.
4. Type `show running-config` to see the settings as the router holds them.
5. Type `write` when the change works.
