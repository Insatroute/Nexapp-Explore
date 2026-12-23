---
title: Portal Timeouts
description: Set how long a captive portal login lasts and when an idle client is logged out.
menu: System > Portal Timeouts
who: Administrators. Guest accounts can look but not change.
---

These two limits apply to every client that logs in through the captive portal. They are the same values as **Session Timeout** and **Idle Timeout** on **Applications > Captive Portal**: a change on one page changes the other.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Session timeout (minutes)** | How long a portal login lasts. After this time the client must log in again. | 0–43200. `0` means no limit. Empty means the default, `60`. |
| **Idle timeout (minutes)** | Minutes without traffic before a logged-in client is logged out. | 1–43200. Empty means the default, `600`. |

Buttons: **Save** stores the values. **Refresh** reloads the page.

## Let portal users stay logged in for a working day

1. Go to **System > Portal Timeouts**.
2. Enter `600` in **Session timeout (minutes)** (10 hours).
3. Enter `60` in **Idle timeout (minutes)**, so that a device that leaves is logged out after an hour.
4. Click **Save**.

> [!NOTE]
> With RADIUS authentication, a Session-Timeout sent by the RADIUS server for a user takes the place of the session timeout for that user. An Idle-Timeout from the server is used only when it is shorter than the idle timeout set here.

## Related

- [Captive Portal](@applications/captive-portal): turn the portal on and choose how users log in.
- [Portal users cannot sign in](@troubleshooting/portal-users-cannot-sign-in): a checklist.
