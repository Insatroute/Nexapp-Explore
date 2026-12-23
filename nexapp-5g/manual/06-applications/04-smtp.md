---
title: SMTP
description: Give the router a mail account so that it can e-mail log reports.
menu: Applications > SMTP
---

The router can send its log reports by e-mail at a set interval. It sends them through your mail server, with an account you set here.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **SMTP Service** | Switches e-mail sending on or off. | A switch: **Enabled**, **Disabled**. |
| **Auth type** | How the connection to the mail server is protected. | **NONE**, **SSL**, **STARTTLS** |
| **Service smtp** | The mail server. | A domain name or IP address, up to 64 characters: letters, digits, `.`, `-` and `:`. Required. |
| **Smtp Port** | The mail server's port. | 1–65535. |
| **Username** | The mail account's user name. | Up to 64 characters: letters, digits and `@ . _ + - % =`. Required. |
| **Password** | The mail account's password. | Up to 64 characters: letters, digits and `@ . _ + = % ^ * : , / ~ -`. Required. |
| **Log Report Interval** | How often the router sends a log report. | 1–168 hours. |
| **Remote mail** | Who receives the reports. | E-mail addresses separated by commas, up to 64 characters in all. Empty: the reports go to the address in **Username**. |

If a value is not allowed, the page shows a message such as **Invalid port, not saved.** and keeps the stored settings.

## Buttons

- **Save** stores the settings.
- **Send test e-mail** sends a test message with the saved settings. Save first. The page then shows **Test e-mail sent.** or **Test e-mail failed:** with the reason.
- **Refresh** reloads the page.

## Send log reports by e-mail

1. Go to **Applications > SMTP** and turn on **SMTP Service**.
2. Set **Auth type** as your mail provider requires, for example **STARTTLS**.
3. Enter the mail server in **Service smtp**, for example `smtp.example.com`, and its port in **Smtp Port**, for example `587`.
4. Enter the mail account in **Username** and **Password**.
5. Set **Log Report Interval**, for example `24` for one report a day.
6. Enter the recipients in **Remote mail**, for example `noc@example.com`.
7. Click **Save**. If **SMTP Service** shows **Disabled** after saving, turn it on.
8. Click **Send test e-mail** and check that the message arrives.

## Related

- [Local Log](@system/local-log): read the log on the router.
- [Remote Log](@system/remote-log): send the log to a syslog server.
