---
title: Signing in and accounts
description: The first sign-in, password rules, greyed-out settings, account levels, sessions and lost passwords.
---

## What address and password do I use the first time?

Connect a computer to one of the ports marked LAN1 to LAN4, open `http://192.168.6.1` (or `https://192.168.6.1`) and sign in with `admin` and `admin`. The router then asks for a new password, and opens no other page until you save one. See [Signing in](@getting-started/signing-in) and [Sign in for the first time](@flows/first-sign-in).

## Why does the router refuse my new password?

A password needs 8 to 64 characters, with at least one uppercase letter, one lowercase letter, one digit and one special character such as `@` `#` `$` `%` `&`. Spaces and the characters `!` `?` `:` `"` are not allowed. An administrator can raise the minimum length on **System > Account**. When a rule is broken, the router shows "The password does not meet the password policy. It needs:" and lists what is missing. See [Accounts and access](@introduction/accounts-and-access#password-rules).

## Why are the settings greyed out?

There are two usual reasons. If you signed in with a guest account, every field is greyed out: guests can look but not change. If you are an administrator, the page's service switch probably shows **Disabled**, and many pages grey out their settings until the service is on. Turn the switch on, enter the settings, then click **Save**. See [Key concepts](@introduction/key-concepts#switches-and-save).

## Can a guest account change settings?

No. A guest can open the pages and read the settings and status, but the fields are greyed out and action buttons such as **Disconnect**, **Kick** and **Block** are disabled or hidden. A guest cannot use the pages this manual marks "Administrators only." at all. See [Accounts and access](@introduction/accounts-and-access#account-levels).

## Can I change an account from guest to admin?

No. You choose the level when you add an account, and it cannot be changed later. Add a new account with the level you want, and delete the old one if you no longer need it. The router holds up to 50 admin and 50 guest accounts. See [Account](@system/account) and [Add a user account](@flows/add-a-user-account).

## How many people can be signed in at once?

Up to 3 browsers can be signed in to the web interface at the same time. When a fourth browser signs in, the router ends the oldest session. [Status > User Sessions](@status/user-sessions) lists everyone signed in to the router, in the web interface and on the command line, under the **Router logins** tile. See [Signing out and sessions](@getting-started/signing-out-and-sessions).

## Why was I signed out?

A session ends when you click **Sign out**, when the router restarts, when a fourth browser signs in and yours is the oldest session, when you change your own password, or when an administrator deletes your account. Sign in again to go on. See [Signing out and sessions](@getting-started/signing-out-and-sessions#when-a-session-ends).

## How do I change my password?

Go to **System > Account** and click **Mod** on your account. Enter the **Old Password**, then the new password in **New Password** and **New Password Confirm**, and click **Save**. The router signs you out: sign in again with the new password. See [Account](@system/account#change-the-admin-password) and [Change your password](@flows/change-your-password).

## I have lost the administrator password. How do I get back in?

The router cannot show or send a lost password. If another administrator can still sign in, that person can set a new password from the command line, which does not ask for the old one. If no administrator can sign in, only a factory reset with the reset button helps, and it erases all settings. See [Forgotten password](@troubleshooting/forgotten-password).

## Can my staff sign in with their RADIUS, TACACS+ or LDAP accounts?

Yes. Set up the server on [AAA](@applications/aaa) (RADIUS or TACACS+) or on [LDAP](@applications/ldap). The sign-in page then shows a box for that method, such as **Radius authentication**: tick it to sign in with a server account, or leave it clear to use the router's own accounts. The server decides whether each person gets full or read-only access. See [Accounts and access](@introduction/accounts-and-access).
