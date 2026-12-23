---
title: Signing out and sessions
description: Sign out of the web interface, and know how many browsers can be signed in and when a session ends.
---

Each browser that signs in to the router has its own session. Sign out when you finish, above all on a shared computer.

## Sign out

1. Click your user name at the right of the top bar.
2. Click **Sign out**.
3. The router asks "Are you sure to logout?". Click **OK**.

The sign-in page opens. If the **NXP-CLI** console was open in that browser tab, it closes too.

## How many people can be signed in

Up to 3 browsers can be signed in to the web interface at the same time. When a fourth browser signs in, the router ends the oldest session.

## When a session ends

A session ends when:

- you click **Sign out**;
- the router restarts;
- a fourth browser signs in and your session is the oldest;
- you change your own password (sign in again with the new one);
- an administrator deletes your account.

After your session ends, sign in again to go on.

## See who is signed in

[Status > User Sessions](@status/user-sessions) lists everyone signed in to the router itself. Click the **Router logins** tile. The **Access** column shows how each person is signed in:

| Shown as | Means |
|---|---|
| **GUI admin** | An administrator account in the web interface. |
| **GUI guest** | A guest account in the web interface. |
| **SSH CLI**, **Telnet CLI** | An account on the command line, over SSH or over Telnet. |

In the exported CSV file the same logins show as **Router admin**, **Router guest** and **Router CLI**.

## Related

- [Signing in](@getting-started/signing-in).
- [Accounts and access](@introduction/accounts-and-access).
