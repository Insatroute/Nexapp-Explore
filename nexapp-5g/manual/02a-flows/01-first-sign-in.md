---
title: Sign in for the first time and set your password
description: Sign in with the factory administrator account and replace its password before you use the router.
menu: Status > Basic Information; System > Account
who: Administrators.
---

A new router, and a router after a factory reset, signs in with `admin` and `admin`. It then asks for a new password and opens no other page until you save one.

## Who can do it

Anyone with the factory administrator account `admin`. The guest account (`guest` / `guest`) is not asked to change its password.

## Before you start

- Connect a computer to one of the ports marked LAN1 to LAN4 and set it to get its IP address automatically. When it has an address that starts with `192.168.6.`, the router is ready. See [Connecting the router](@getting-started/connecting-the-router).
- Choose the new password. It must be 8 to 64 characters long and contain an uppercase letter (A–Z), a lowercase letter (a–z), a digit (0–9) and a special character such as `@` `#` `$` `%` `&`. It must not contain spaces or any of `!` `?` `:` `"`. For example, `Site#Admin2026` follows the rules.

## Steps

1. Open a web browser and go to `http://192.168.6.1` (or `https://192.168.6.1`).
2. Enter `admin` in **Username** and `admin` in **Password**.
3. Click **Sign in**, or press Enter.
4. The router shows the message “Please change the default password!”. Click **OK**. The **Set a new password** form opens, with the text “Change the default password to continue”.
5. Enter the new password in **New Password**.
6. Enter it again in **Confirm Password**.
7. Click **Save**.
8. Write the password down and keep it in a safe place.
9. Go to **System > Account** and change the password of the `guest` account, or delete the account if no one needs it. See [Account](@system/account).

> [!WARNING]
> If you lose the new password and have no other administrator account, the only way back in is a factory reset, which erases every setting. Add a second administrator account on **System > Account** as a spare.

> [!TIP]
> **Sign out** on the **Set a new password** form leaves without changing the password. The router asks again at the next sign-in.

## What you see after

- **Success:** the **Basic Information** page opens. **System Information** shows the **Model**, IRX100-5G.
- On **System > Account**, the `admin` row has a red **\*** in **Status**: the account you are signed in with.
- From now on, sign in with `admin` and the new password.

## Common errors

- **Error:** “Invalid user name or password.”: the user name or the password is wrong. Check both, and Caps Lock. If `admin` / `admin` is refused, someone has already set a password: see [Forgotten password](@troubleshooting/forgotten-password).
- **Error:** “You must input a username.” or “You must input a password.”: a box is empty. Fill in both.
- **Error:** “The password does not meet the password policy. It needs:”, followed by the rules the password misses, for example “an uppercase letter (A-Z)” or “a special character, such as @ # $ % &”. Choose a password that meets every rule.
- **Error:** “Password confirmation doesn't match.”: the two boxes differ. Type the same password in **New Password** and **Confirm Password**.
- The sign-in page does not open: check the cable and your computer's address. See [Cannot reach the router](@troubleshooting/cannot-reach-the-router).

## Reference

See [Signing in](@getting-started/signing-in) for the sign-in page, and [Account](@system/account) for the accounts and the password rules.
