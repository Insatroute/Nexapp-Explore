---
title: LDAP
description: Let administrators sign in with their Active Directory or other LDAP account, and look up directory users and groups.
menu: Applications > LDAP
---

With LDAP, administrators sign in to the router with their directory account, for example their Active Directory account. Membership of a directory group decides the access level. The same directory can check [Captive Portal](@applications/captive-portal) users, and its groups can be used in the firewall's user groups.

Directory accounts work on the web interface (tick **LDAP authentication** on the sign-in page) and over SSH.

## Switch LDAP sign-in on and off

The **LDAP Login** switch at the top of the page (**Enabled**, **Disabled**) takes effect as soon as you change it. The text next to it shows the state:

- **Administrators can log in with their directory account…**: LDAP sign-in works.
- **Not in use: turn it on and set the server, the base DN and the admin group.**: something is missing.

## Server

| Setting | What it does | Values |
|---|---|---|
| **Server** | The directory server. | A domain name or IP address, for example `ad.example.com` or `10.1.1.10`. Required. |
| **Security** | How the connection is protected. | **ldaps**: TLS from the start (port 636). **starttls**: plain LDAP upgraded to TLS (port 389). **none**: unencrypted; passwords cross the network in clear text. |
| **Port** | The server's port. | 1–65535. Empty: 389, or 636 with **ldaps**. |
| **Check Server Certificate** | Whether the router checks the server's certificate. | A switch. **Enabled** (default): the certificate must be signed by the CA below and name the server. **Disabled**: no check; use only for a test setup. |
| **CA Certificate** | The CA that signed the server's certificate. **Manage certificates** opens the certificate page. | **system CAs** (the router's built-in list), or a CA certificate you uploaded. |
| **Timeout (s)** | How long the router waits for the server. | 1–30 seconds. Empty: 5. |

## Directory

| Setting | What it does | Values |
|---|---|---|
| **Base DN** | Where in the directory the router searches for users and groups. | For example `DC=example,DC=com`. Required. |
| **Service Account DN** | The account the router uses to search the directory. | For example `CN=svc-router,OU=Service Accounts,DC=example,DC=com`. Empty: anonymous search. |
| **Service Account Password** | That account's password. | Empty keeps the stored password. Tick **Clear** to remove it. |
| **User Name Attribute** | The directory attribute that holds the sign-in name. | Empty: `sAMAccountName` (Active Directory). `uid` for most other directories. `userPrincipalName` for names like `name@domain`. |
| **Admin Group DN** | Members sign in as administrators with full access. Nested groups count on Active Directory. | A group DN. Required. |
| **Guest Group DN** | Members sign in read-only. | A group DN. Optional. |

A user in neither group is refused.

Click **Save** to store the settings.

## Test

- **Test Connection** checks the server, TLS, the service account, the base DN and the groups. It needs no user.
- **Test Login** also signs a user in, to check the password and the group. Enter the user's **User Name** and **Password** first.

The result appears under **Test**. Tests use the saved settings. Save first.

## Directory Search

Choose **Users** or **Groups** in **Search For**, enter part of a name (without `*`), and click **Search**. The router lists up to 50 matches with their **DN** and **Name**. It finds users by the user name attribute and groups by their name. Click a DN to select it, then copy it, for example into a firewall user group. The search uses the saved settings.

## Recent LDAP Logins

The last 20 sign-ins with a directory account: **Time**, **User**, **Result** and **Reason**.

## Let administrators sign in with Active Directory

1. If your domain controllers use certificates from your own CA, upload the CA certificate on [Certificates](@system/certificates).
2. Go to **Applications > LDAP**.
3. Enter the domain controller in **Server**, for example `ad.example.com`. Set **Security** to **ldaps** and leave **Port** empty.
4. Set **Check Server Certificate** to **Enabled** and choose your CA in **CA Certificate**.
5. Enter the **Base DN**, for example `DC=example,DC=com`.
6. Enter a **Service Account DN** and its **Service Account Password**.
7. Leave **User Name Attribute** empty.
8. Enter the **Admin Group DN**, for example `CN=Router Admins,OU=Groups,DC=example,DC=com`, and optionally a **Guest Group DN**.
9. Click **Save**.
10. Set **LDAP Login** to **Enabled**.
11. Click **Test Connection**. Then, under **Test**, enter a directory user's **User Name** and **Password** and click **Test Login**.
12. Sign out. On the sign-in page, tick **LDAP authentication** and sign in with the directory account.

> [!WARNING]
> Keep a working local administrator account. If the directory cannot be reached, sign in without ticking **LDAP authentication**.

## Related

- [AAA](@applications/aaa): sign in with RADIUS or TACACS+.
- [Certificates](@system/certificates): upload the CA certificate.
- [Zone Firewall](@security/zone-firewall): firewall rules for directory user groups.
