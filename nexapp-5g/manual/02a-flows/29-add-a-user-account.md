---
title: Add a user account
description: Give a person their own account, with full (admin) or read-only (guest) access to the router.
menu: System > Account
who: Administrators.
---

Add an account for each person who manages or watches the router. The same account signs in to the web interface and to the command line. An **admin** account can do everything; a **guest** account can look at the pages but not change anything.

## Who can do it

Administrators. Guest accounts can open **System > Account** but cannot add accounts.

## Before you start

- Choose the level: **admin** or **guest**. You cannot change it later.
- A user name of up to 64 characters.
- A password that follows the password rules: at least the minimum length (8 at the factory) and at most 64 characters; an uppercase letter (A–Z), a lowercase letter (a–z), a digit (0–9) and a special character such as `@` `#` `$` `%` `&`; no spaces and none of `!` `?` `:` `"`.
- The router holds up to 50 admin and 50 guest accounts.

## Steps

1. Go to **System > Account**, or click your user name at the top right and then **Account settings**.
2. Click **Add** under the account list.
3. Set **Account Level** to **admin** or **guest**.
4. Enter the **New Username**, for example `noc-viewer`.
5. Enter the password in **New Password**. Under the field, each password rule is shown with a tick (✓) when the password meets it and a cross (✗) when it does not.
6. Enter the password again in **New Password Confirm**.
7. Click **Save**.

## What you see after

- **Success:** the account list shows the new account with its **User Name**, its **Authorization** (admin or guest) and **Auth-Type** **local**.
- The person can sign in with the new account. A guest account sees the settings greyed out.

## Common errors

- **Error:** “New Username can not be empty.”: enter a user name.
- **Error:** “The password is not matching.”: **New Password** and **New Password Confirm** differ. Type the same password in both.
- **Error:** “The password does not meet the password policy. It needs:”, followed by the rules the password breaks, for example “a digit (0-9)”. Choose a password that meets every rule.
- **Error:** “Max length is 64”: the user name or the password is longer than 64 characters.
- **Error:** “accounts can be added at max of each authorization!”: the level already has 50 accounts. Delete an account you no longer need.

## Reference

See [Account](@system/account) for the account list, the web ports and the password policy, and [Accounts and access](@introduction/accounts-and-access) for what each level can do.
