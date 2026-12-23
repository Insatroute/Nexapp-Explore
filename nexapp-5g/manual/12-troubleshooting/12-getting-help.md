---
title: Getting help
description: What to collect before you contact Nexapp support, so that the problem can be solved quickly.
---

Full details: [Basic Information](@status/basic-information), [Local Log](@system/local-log), [User Sessions](@status/user-sessions), [Status > Modem](@status/modem), [Packet Capture](@system/packet-capture), [Files](@system/files).

Collect the following before you contact Nexapp support. Do it soon after the problem happens, while the logs still show it.

### What to collect for each kind of problem

| Message or symptom | What it means | What to do |
|---|---|---|
| Any problem | Support needs to know which router it is and what it runs. | Note the router's details and export the logs, as in the first two checklists below. |
| One client has no internet, or keeps disconnecting | The router can test the client's path itself. | Run **Diagnose** on the client, as below, and note the MAC address and the time. |
| The cellular link is slow or drops | Support needs the modem's view of the network. | Take a screenshot of [Status > Modem](@status/modem), with the **Bands** table open. Note where the router is installed. |
| A message you do not understand | The exact words help support find the cause. | Copy the message, or take a screenshot of it, and note the page and the time. |
| "The diagnostic could not run." | **Diagnose** did not finish within a minute. | Try once more, and mention it to support. |

### Identify the router

Go to [Status > Basic Information](@status/basic-information), tab **System**, and note:

| Field | Why |
|---|---|
| **Router SN** | The serial number identifies your router. |
| **Model** and **Hardware Version** | The exact hardware. |
| **Software Version** | The firmware the router runs. |
| **Uptime** | Whether the router restarted recently. |

### Export the logs

1. Go to [System > Local Log](@system/local-log).
2. Click **Export**.
3. Keep the downloaded `.tar` file.

### For a problem with one client, run Diagnose

1. Go to [Status > User Sessions](@status/user-sessions).
2. Click **Diagnose** on the client's row and wait for the result. It can take up to a minute.
3. Note the result of each step (OK, Failed or Skipped), or take a screenshot.
4. Click **Export CSV** to save the list of clients.

### Describe the problem

Write down:

- what does not work, and what you expected;
- when it started, and the router's time when it happened (shown at the top of the web interface);
- what changed just before: settings, firmware, cabling, the SIM or the place;
- whether it happens all the time or now and then, and the steps that make it happen;
- the exact messages you saw.

### If support asks for more

- **A packet capture**: see [Packet Capture](@system/packet-capture).
- **The configuration**: export it on [Files](@system/files). The file holds your accounts and secrets, so send it only through a channel you trust, and change the passwords and keys afterwards if needed.

### Contact Nexapp support

Nexapp support is run from a network operations centre (NOC) in Pune, open 24 hours a day, 7 days
a week. If your customer agreement names a support contact, use it. Otherwise:

| Channel | Contact |
|---|---|
| Phone (toll-free) | 1800 210 9991 |
| Phone (Pune office) | +91-20-67629999 |
| WhatsApp | +91 75583 53535 |
| Email | connect@nexapp.co.in |

Send the information above with your request.
