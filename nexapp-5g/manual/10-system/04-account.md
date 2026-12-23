---
title: Account
description: Add and change the accounts that sign in to the router, change the web ports and set the password rules.
menu: System > Account
who: Administrators. Guest accounts can look but not change.
---

The accounts on this page sign in to the web interface and to the command line (NXP-CLI, SSH and Telnet). You can also open this page from the account menu at the top right: click your user name, then **Account settings**.

## Account levels

| Level | What it can do |
|---|---|
| **admin** | Everything. |
| **guest** | Look at the pages. Settings are greyed out and action buttons are off or hidden. |

The router holds up to 50 admin and 50 guest accounts. At the factory it has two: `admin` (password `admin`) and `guest` (password `guest`). The first time you sign in as `admin` with the factory password, the router makes you set a new one. Change the guest password too.

## The account list

| Column | What it shows |
|---|---|
| **Status** | A red **\*** marks the account you are signed in with. |
| **User Name** | The account name. |
| **Authorization** | admin or guest. |
| **Auth-Type** | **local** for accounts stored on the router. When you sign in through a RADIUS or TACACS+ server, your account is shown with that type while you are signed in. You cannot change or delete it here. |
| **Operation** | **Mod** changes the password. **Del** deletes the account. |

Click **Add** under the list to create an account. You cannot delete the account you are signed in with: the router shows "Can not delete current account!".

### The Add and Mod pages

| Setting | What it does | Values |
|---|---|---|
| **Account Level** | The account's level, chosen on Add. On Mod it is shown greyed: it cannot be changed later. | admin, guest |
| **New Username** | Add only. The account name. | Up to 64 characters |
| **Current Username** | Mod only. The account you are changing. | Read-only |
| **Old Password** | Mod only. The current password of the account you are changing. | — |
| **New Password** | The new password. | Must follow the password rules below |
| **New Password Confirm** | The new password again. | Must match **New Password** |

Buttons: **Save** stores the account. **Return** goes back to the list without saving.

## WEB Server Port

| Setting | What it does | Values |
|---|---|---|
| **Port Http** | The port of the web interface over HTTP. | 1–65535. Default `80`. |
| **Port Https** | The port of the web interface over HTTPS. | 1–65535. Default `443`. |
| **Port AT** | A network port used for the first cellular modem. Leave it at its default. | 1–65535. Default `6188`. |
| **Port AT2** | The same for the second cellular modem. Leave it at its default. | 1–65535. Default `6189`. |

When you click **Save** after changing a port, the web interface restarts, and after about 7 seconds the browser opens the page on the new port.

## Password Policy

| Setting | What it does | Values |
|---|---|---|
| **Minimum Password Length** | The shortest password allowed. It applies to passwords set from now on. | 8–64. Default `8`. |

Every new password must:

- be at least the minimum length and at most 64 characters long;
- contain an uppercase letter (A–Z), a lowercase letter (a–z), a digit (0–9) and a special character, such as `@` `#` `$` `%` `&`;
- contain no spaces and none of `!` `?` `:` `"`.

## Change the admin password

1. Go to **System > Account**.
2. Click **Mod** on the **admin** row.
3. Enter the current password in **Old Password**.
4. Enter the new password in **New Password** and again in **New Password Confirm**.
5. Click **Save**.
6. If you changed the password of the account you are signed in with, the router signs you out. Sign in again with the new password.

## Add a read-only account

1. Go to **System > Account**.
2. Click **Add**.
3. Set **Account Level** to **guest**.
4. Enter **New Username**, **New Password** and **New Password Confirm**.
5. Click **Save**.

## Delete an account

1. Sign in with an administrator account other than the one you want to delete.
2. Go to **System > Account**.
3. Click **Del** on the account's row.

## Change the web interface port

1. Go to **System > Account**.
2. Enter the new port in **Port Http** or **Port Https**, for example `8080`.
3. Click **Save**.
4. Wait about 7 seconds for the page to reload on the new port. From now on, add the port to the address, for example `http://192.168.6.1:8080`.

> [!WARNING]
> Write down a changed port. If you forget it, you cannot open the web interface until you find it or reset the router to its factory settings.

> [!TIP]
> Keep a second administrator account with a different password. If one password is lost, you can still sign in with the other and set a new one: see [Forgotten password](@troubleshooting/forgotten-password).

## Related

- [Signing in](@getting-started/signing-in): the sign-in page and the forced password change.
- [Access Control](@security/access-control): which services can be reached from the LAN and from the internet.
- [AAA](@applications/aaa) and [LDAP](@applications/ldap): sign in with accounts from a RADIUS, TACACS+ or LDAP server.
- [Examples](@command-line/examples): change a password from the command line.
