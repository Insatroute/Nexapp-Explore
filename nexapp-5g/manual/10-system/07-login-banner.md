---
title: Login Banner
description: Show a notice, such as a legal warning, to everyone before they sign in.
menu: System > Login Banner
---

The login banner is a text that everyone sees before signing in: on the web sign-in page (above the sign-in fields), over SSH (above the password prompt) and over Telnet.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Login Banner** | Shows or hides the banner. **Disabled** keeps the text but shows nothing. | A switch: **Enabled**, **Disabled**. |
| **Text** | The banner text. It is shown as plain text, exactly as typed. | Up to 20 lines of up to 200 characters each. Printable ASCII characters only (letters, digits, spaces and punctuation), no tabs. A line cannot contain `Username:`, `Login:` or `Password:`. Empty lines at the end are dropped. |
| **Preview** | Shows the banner as it will appear on the sign-in page. | — |

## Buttons

| Button | What it does |
|---|---|
| **Save** | Stores the text and the switch setting. |
| **Delete Banner** | Deletes the text, after you confirm "Delete the login banner?". |
| **Refresh** | Reloads the page. |

## Show a notice before sign-in

1. Go to **System > Login Banner**.
2. Type the notice in **Text**, for example `Authorised users only. Activity is logged.`
3. Check it under **Preview**.
4. Turn on the **Login Banner** switch.
5. Click **Save**.
6. Sign out and check the sign-in page.

## Hide the banner for a while

1. Turn off the **Login Banner** switch.
2. Click **Save**. The text is kept for later.

> [!TIP]
> On the command line, `banner login-line TEXT` adds one line of the banner (repeat the command for each line), and `no banner login` removes the banner. See [Opening the command line](@command-line/opening-the-command-line).

## Related

- [Signing in](@getting-started/signing-in): where the banner appears on the sign-in page.
