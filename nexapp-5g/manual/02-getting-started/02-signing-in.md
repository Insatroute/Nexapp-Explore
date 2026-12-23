---
title: Signing in
description: Open the web interface, sign in, and set your own administrator password the first time.
---

You manage the router from a web browser. Open the router's address, sign in with an account, and the web interface opens on its status overview.

## Open the sign-in page

1. Open a web browser on a computer connected to the router's LAN.
2. Go to `http://192.168.6.1`, or `https://192.168.6.1`.

If the LAN address was changed, use the new address. If the web ports were changed on [System > Account](@system/account), add the port to the address, for example `http://192.168.6.1:8080`.

The sign-in page shows the model, IRX100-5G, and the **Sign in** form. If an administrator has set a login banner on [System > Login Banner](@system/login-banner), its text appears above the form.

## The sign-in form

| Field | What to enter |
|---|---|
| **Username** | The account name, for example `admin`. |
| **Password** | The account's password. The eye button shows or hides what you type. |
| **Radius authentication** | Appears only when a RADIUS server is set up for sign-in. Tick it to sign in with an account held on that server. |
| **TACACS+ authentication** | Appears only when a TACACS+ server is set up. Tick it to sign in with an account held on that server. |
| **LDAP authentication** | Appears only when an LDAP server is set up. Tick it to sign in with a directory account. |

You can tick only one of the three boxes. Leave them all clear to sign in with one of the router's own accounts.

Click **Sign in**, or press Enter.

## Sign in for the first time

1. Go to `http://192.168.6.1`.
2. Enter `admin` in **Username** and `admin` in **Password**.
3. Click **Sign in**. The **Set a new password** form opens, with the text "Change the default password to continue". No other page opens until you save a new password.
4. Enter a new password in **New Password**. It must follow the rules below.
5. Enter it again in **Confirm Password**.
6. Click **Save**. The [Basic Information](@status/basic-information) page opens.

Keep the new password safe. If you lose it and have no other administrator account, the only way back in is a factory reset.

> [!TIP]
> **Sign out** on the **Set a new password** form leaves without changing the password. The router asks again at the next sign-in.

### Password rules

| Rule | Detail |
|---|---|
| Length | 8 to 64 characters. An administrator can raise the minimum on [System > Account](@system/account). |
| Must contain | An uppercase letter (A–Z), a lowercase letter (a–z), a digit (0–9) and a special character such as `@` `#` `$` `%` `&`. |
| Must not contain | Spaces, or any of `!` `?` `:` `"`. |

If the password breaks a rule, the router shows "The password does not meet the password policy. It needs:" and lists what is missing.

## Sign in with a guest account

Enter `guest` and `guest` (or another guest account), then click **Sign in**. A guest account can read every page it can open but cannot change anything. The router does not ask a guest account for a new password.

## Messages at sign-in

| Message | What to do |
|---|---|
| You must input a username. | Enter a user name. |
| You must input a password. | Enter the password. |
| Invalid user name or password. | Check both and try again. If you ticked a RADIUS, TACACS+ or LDAP box, check that the account exists on that server. |
| The authentication server did not answer. Try again, or sign in without RADIUS, TACACS+ or LDAP. | The server did not reply. Try again, or clear the box and sign in with a router account. Check the server settings on [AAA](@applications/aaa) or [LDAP](@applications/ldap). |
| Password confirmation doesn't match. | On the **Set a new password** form, type the same password in both fields. |

The router records both successful and failed sign-ins.

## If you cannot sign in

- Check that your computer has an address in the router's LAN, for example `192.168.6.x`.
- Try another browser.
- If the page does not open at all, see [Cannot reach the router](@troubleshooting/cannot-reach-the-router).
- If you have lost the password, see [Forgotten password](@troubleshooting/forgotten-password).

## Related

- [The web interface](@getting-started/the-web-interface): find your way around after you sign in.
- [Accounts and access](@introduction/accounts-and-access): account levels and password rules.
- [Signing out and sessions](@getting-started/signing-out-and-sessions).
