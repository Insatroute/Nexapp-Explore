---
title: Accounts and access
description: The two account levels, the password rules, and the ways you can reach the router to manage it.
---

Everyone who manages the router signs in with an account. The account's level decides what that person can do. The same accounts work in the web interface and on the command line.

## Account levels

| Level | What the account can do |
|---|---|
| **admin** | Everything: change settings, use the action buttons, manage accounts, upgrade the firmware and reset the router. |
| **guest** | Open the pages and read the settings and status. Fields are greyed out, and action buttons such as **Disconnect**, **Kick** and **Block** are disabled or hidden. On [Wi-Fi Sniffer](@status/wi-fi-sniffer), for example, a guest sees the capture state but cannot start, stop, download or delete a capture. |

- The router holds up to 50 admin accounts and 50 guest accounts.
- You choose the level when you add an account. You cannot change it later.
- You add, change and delete accounts on [System > Account](@system/account).

## Factory accounts

| User name | Password | Level |
|---|---|---|
| `admin` | `admin` | admin |
| `guest` | `guest` | guest |

When you sign in as an administrator with the factory password, the router asks for a new password before it opens any page. It does not ask the guest account. Change the guest password yourself, or delete the guest account if you do not need it.

## Password rules

Every new password must follow these rules:

| Rule | Detail |
|---|---|
| Length | At least 8 characters, at most 64. An administrator can raise the minimum, up to 64, with **Minimum Password Length** on [System > Account](@system/account). |
| Uppercase letter | At least one, A–Z. |
| Lowercase letter | At least one, a–z. |
| Digit | At least one, 0–9. |
| Special character | At least one, such as `@` `#` `$` `%` `&`. |
| Not allowed | Spaces, and the characters `!` `?` `:` `"`. |

For example, `Site#Admin2026` follows the rules.

When you change your own password, the router signs you out. Sign in again with the new password.

## Ways to manage the router

| Way | How to reach it | Factory setting |
|---|---|---|
| Web interface over HTTP | `http://192.168.6.1` (port 80) | On from the LAN, off from the internet side |
| Web interface over HTTPS | `https://192.168.6.1` (port 443) | On from the LAN, off from the internet side |
| Command line in the web interface | The **NXP-CLI** button in the top bar | Available whenever you are signed in to the web interface. For an administrator the console opens signed in; for a guest it asks for a command-line sign-in. |
| Command line over SSH | Port 22, with a web interface account | On from the LAN, off from the internet side |
| Command line over Telnet | Port 23, with a web interface account | On from the LAN, off from the internet side |

- You change the web ports with **Port Http** and **Port Https** on [System > Account](@system/account).
- You turn each way on or off, separately for the LAN side and the internet side, on [Security > Access Control](@security/access-control). The internet side also has **Ping Response**, which is on in the factory settings.

> [!WARNING]
> If you turn off every way under **Local Access Control**, you can no longer manage the router from the LAN. The page shows a warning when you turn them all off.

> [!IMPORTANT]
> **Security > Access Control** has a setting named **SSH**, separate from **SSH(CLI)**. It is maintenance access for Nexapp support. In the factory settings it is on from the LAN. Turn it off on both sides unless Nexapp support asks you to turn it on.

## Signing in with a RADIUS, TACACS+ or LDAP account

You can also sign in with an account held on a RADIUS, TACACS+ or LDAP server, so that your organisation's accounts manage the router. You set up the server on [AAA](@applications/aaa) or [LDAP](@applications/ldap); those pages explain how the server gives an account the admin or guest level. The sign-in page then shows a box for that method, such as **Radius authentication**. Tick it to sign in with a server account, or leave it clear to use the router's own accounts.

Accounts from a RADIUS or TACACS+ server appear in the account list on **System > Account** while they are signed in. You cannot edit them there.

## Keep the router secure

1. Set a strong administrator password at the first sign-in.
2. Change the guest password, or delete the guest account.
3. Give each administrator an account of their own.
4. Keep management from the internet side off. To manage the router remotely, connect over a VPN.
5. Use HTTPS and SSH rather than HTTP and Telnet: Telnet and HTTP send passwords unencrypted.
6. Show a warning notice at sign-in with [Login Banner](@system/login-banner).

## Related

- [Signing in](@getting-started/signing-in): sign in for the first time.
- [Signing out and sessions](@getting-started/signing-out-and-sessions): how many people can be signed in at once.
- [Opening the command line](@command-line/opening-the-command-line).
