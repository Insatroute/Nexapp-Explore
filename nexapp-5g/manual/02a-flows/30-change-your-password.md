---
title: Change your password
description: Set a new password for the account you are signed in with.
menu: System > Account
who: Administrators.
---

Change the password of your own account. The router then signs you out, and you sign in again with the new password. The new password works for the web interface and for the command line.

## Who can do it

Administrators. A guest account cannot change its own password: an administrator sets it, for example from the command line as in [Examples](@command-line/examples).

## Before you start

- Your current password.
- A new password that follows the password rules: at least the minimum length (8 at the factory) and at most 64 characters; an uppercase letter (A–Z), a lowercase letter (a–z), a digit (0–9) and a special character such as `@` `#` `$` `%` `&`; no spaces and none of `!` `?` `:` `"`. For example `Site#Admin2026`.
- The first time you sign in as `admin` with the factory password, the router makes you set a new password before it opens any page. See [Signing in](@getting-started/signing-in).

## Steps

1. Click your user name at the top right, then **Account settings**. The **System > Account** page opens.
2. In the account list, a red **\*** marks the account you are signed in with. Click **Mod** on its row.
3. **Current Username** shows your account. Enter your current password in **Old Password**.
4. Enter the new password in **New Password**. Under the field, each rule shows a tick (✓) when the password meets it.
5. Enter the new password again in **New Password Confirm**.
6. Click **Save**.
7. The router signs you out. Sign in again with the new password.

## What you see after

- **Success:** the sign-in page opens. You sign in with the new password; the old one gives "Invalid user name or password."

## Common errors

- **Error:** “Old Password can not be empty.”: enter your current password.
- **Error:** “wrong username or password!”: the **Old Password** is wrong. Enter your current password again.
- **Error:** “The password is not matching.”: **New Password** and **New Password Confirm** differ.
- **Error:** “The password does not meet the password policy. It needs:”, followed by the rules the new password breaks. Choose a password that meets every rule.
- You have lost your password: see [Forgotten password](@troubleshooting/forgotten-password).

## Reference

See [Account](@system/account) for the account list and the password policy.
