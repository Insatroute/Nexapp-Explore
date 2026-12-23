---
title: Examples
description: Two complete changes from the command line: change an account's password, and set the date and time by hand.
---

Each example starts at the prompt you get after signing in over SSH or Telnet, and ends by saving. An administrator in the **NXP-CLI** console starts at `IRX100-5G#`: skip the `enable` line.

## Change an account's password

This sets a new password without asking for the old one, so an administrator can use it when another account's password is lost. The new password must follow the password rules on [Account](@system/account#password-policy).

```
IRX100-5G> enable
IRX100-5G# configure terminal
IRX100-5G(config)# service webadmin
IRX100-5G(config-webadmin)# admin username admin password NewPass#2026
IRX100-5G(config-webadmin)# end
IRX100-5G# write
Configuration saved to ...
```

1. Type `enable`, then `configure terminal`.
2. Type `service webadmin` to open the accounts block.
3. Type `admin username NAME password NEWPASSWORD`, with the account's name and its new password. For a guest account, start the line with `guest` instead of `admin`.
4. Type `end`, then `write` to save.
5. Sign in with the new password to check it.

## Set the date and time by hand

Use this when the router cannot reach a time server, for example on a network without internet access. While network time works, the router sets its clock by itself: see [Clock](@system/clock).

The date is written `MMDDYYYY` (month, day, year, up to the end of 2037) and the time `HHMMSS` (24-hour clock). This sets 22 December 2026, 14:30:00:

```
IRX100-5G> enable
IRX100-5G# configure terminal
IRX100-5G(config)# service ntp
IRX100-5G(config-ntp)# handwork date 12222026 time 143000
IRX100-5G(config-ntp)# end
IRX100-5G# write
Configuration saved to ...
```

1. Type `enable`, then `configure terminal`.
2. Type `service ntp` to open the clock block.
3. Type `handwork date MMDDYYYY time HHMMSS` with the date and time.
4. Type `end`, then `write` to save.
5. Type `show date` to check the result.

## Related

- [Modes and saving](@command-line/modes-and-saving): the modes these examples move through.
- [Forgotten password](@troubleshooting/forgotten-password): what to do when no administrator can sign in.
