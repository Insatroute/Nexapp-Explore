---
title: Signing in and passwords
description: Messages at sign-in and on the Account page, and how to get back in when a password is lost.
---

Full details: [Signing in](@getting-started/signing-in), [Accounts and access](@introduction/accounts-and-access), [Account](@system/account), [Examples](@command-line/examples), [Files](@system/files#with-the-reset-button).

### Sign-in

| Message or symptom | What it means | What to do |
|---|---|---|
| "You must input a username." / "You must input a password." | A field of the sign-in form is empty. | Fill in both fields. |
| "Invalid user name or password." | The user name or the password is wrong. If you ticked a RADIUS, TACACS+ or LDAP box, the server did not accept the account. | Check both, and Caps Lock. Check that the account exists on the server you ticked. If the password is lost, see below. |
| "The authentication server did not answer. Try again, or sign in without RADIUS, TACACS+ or LDAP." | The RADIUS, TACACS+ or LDAP server did not reply. | Try again, or clear the box and sign in with an account stored on the router. Check the server on [AAA](@applications/aaa) or [LDAP](@applications/ldap). |
| The **Set a new password** form opens after sign-in, and no other page opens | You signed in as an administrator with the factory password. | Enter a new password twice and click **Save**. **Sign out** leaves without a change; the router asks again next time. |
| "The password does not meet the password policy. It needs:", followed by a list | The new password breaks a rule. The list says what is missing. | Use 8 to 64 characters (or the minimum your administrator set), with an uppercase letter, a lowercase letter, a digit and a special character such as `@` `#` `$` `%` `&`. Do not use spaces or `!` `?` `:` `"`. |
| "Password confirmation doesn't match." | On the **Set a new password** form, the two fields differ. | Type the same password in both fields. |
| You can open the pages but cannot change anything | You are signed in with a guest account. | Sign in with an administrator account. |

### Accounts and passwords on System > Account

| Message or symptom | What it means | What to do |
|---|---|---|
| "Old Password can not be empty." | To change an account's password in the web interface, you must give its old password. | Enter the old password. If it is lost, use the command line (below). |
| "wrong username or password!" | The **Old Password** you entered is wrong. | Type it again. If it is lost, use the command line (below). |
| "The password is not matching." | **New Password** and **New Password Confirm** differ. | Type the same password in both. |
| "New Username can not be empty." | **Add** needs a user name. | Enter the user name. |
| "Can not delete current account!" | You cannot delete the account you are signed in with. | Sign in with another administrator account to delete it. |
| An alert about the maximum number of accounts | The router holds up to 50 admin accounts and 50 guest accounts. | Delete an account you no longer use. |
| You are signed out after you changed your own password | This is normal: a password change ends your session. | Sign in with the new password. |
| **Mod** and **Del** are greyed out on a RADIUS or TACACS+ row | That account is held on the server, not on the router. | Change it on the server. |

### First, try the factory password

If the router may never have been set up, try `admin` / `admin`. After a factory reset the router always starts with these, and asks you to set a new password at the first sign-in. The factory guest account is `guest` / `guest`.

The router cannot show or send a lost password. What you can do depends on whether any administrator can still sign in.

### If another administrator can sign in

Use the other administrator account to set a new password for the lost one. The web interface asks for the account's old password when you change it, so use the command line instead:

1. Sign in to the web interface with the other administrator account.
2. Click **NXP-CLI** at the top of the page and press Enter.
3. Type these commands, with the account's name and its new password:

   ```
   enable
   configure terminal
   service webadmin
   admin username admin password NewPass#2026
   end
   write
   ```

   For a guest account, start the fourth line with `guest` instead of `admin`.
4. Sign out, and sign in with the account and its new password.

The new password must follow the rules on [Account](@system/account#password-policy). If it does not, the command line answers with a line that starts "The password needs", followed by what is missing. See also [Examples](@command-line/examples).

You can also delete the account and add it again on **System > Account**, with **Del** and **Add**.

### If no administrator can sign in

Only a factory reset helps. It erases all settings.

1. Reset the router with the reset button: see [Files](@system/files#with-the-reset-button).
2. Connect a computer to a LAN port and open `http://192.168.6.1`.
3. Sign in as `admin` / `admin` and set a new password.
4. Import your latest backup on **System > Files**, or set the router up again.

> [!IMPORTANT]
> A backup holds the accounts and passwords as they were when you exported it. After you import it, sign in with those passwords, not the one you set in step 3. If the only administrator password in the backup is the lost one, do not import that backup: you would be locked out again. Set the router up again instead.

### Avoid this next time

- Keep a second administrator account, with a different password, stored somewhere safe: see [Account](@system/account).
- Export a backup after every change: see [Files](@system/files).
