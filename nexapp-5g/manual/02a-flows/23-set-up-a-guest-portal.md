---
title: Set up a guest sign-in portal
description: Make devices on a guest network sign in on the router's own login page before they reach the internet.
menu: Applications > Captive Portal
who: Administrators.
---

Turn on the captive portal for a guest network, with one user name and password that every guest uses. Until a guest signs in, the device reaches only the router (for DNS and DHCP) and the addresses in the walled garden. When the guest opens a web page, the login page appears instead.

## Who can do it

Administrators. Guest accounts can open the page but cannot change it.

## Before you start

- A guest network of its own, with an IPv4 address and a DHCP server, for example a guest VLAN that a guest SSID is mapped to. See [VLANs](@network/vlans), [DHCP Server](@network/dhcp-server) and [WLAN](@network/wlan).
- A user name for the guests: 1–63 characters, letters, digits and `. @ / : - _`.
- A password: up to 127 printable characters. Not allowed: spaces, quotation marks, the backslash, the backtick, `?` and `#`.
- While the portal runs, IPv6 is blocked on the networks it guards.

## Steps

1. Go to **Applications > Captive Portal**.
2. Turn on **Captive Portal**. The text next to it reads "Choose the networks and settings below, then press Save to start the portal."
3. Under **Interfaces**, tick the guest network, and check that its row shows an IP address. The first time, the LAN is ticked: untick it, unless the LAN must sign in too.
4. Set **Authentication** to **Local user**. Enter a **Local User**, for example `visitor`, and a **Password**.
5. Set **Login Page** to **Built-in login page**.
6. Enter a **Page Title**, for example `Guest Wi-Fi`. Change **Session Timeout** (default 60 minutes) and **Idle Timeout** (default 600 minutes) if you need to.
7. Optional: to limit how many devices share the account, enter a number in **Logins per User** and choose **refuse new logins** or **replace the oldest**.
8. Click **Save**.
9. Connect a device to the guest network and open a web page.

## What you see after

- **Success:** the text next to the switch reads "Running: new clients on the networks below log in before they reach the internet."
- On the guest device, the login page appears with your **Page Title**. After sign-in, the device reaches the internet until its session ends.
- **Logged-in Users** lists the device with its **IP Address**, **MAC Address**, **User**, **Since**, **Interface** and **Download / Upload**. **Log out** ends its session. While nobody is signed in, the table shows "Nobody is logged in."
- On **Status > User Sessions**, a device that has not signed in yet shows **Waiting at portal**.

## Common errors

- **Error:** “Tick at least one network (at most 8).”: tick the guest network under **Interfaces**.
- **Error:** “Local user: 1-63 letters, digits and . @ / : - _”: the user name has other characters or is too long.
- **Error:** “Password: printable characters, no space, quote, backslash, ? or #.”: choose another password.
- **Error:** “Timeouts: session 0-43200, idle 1-43200 minutes.”: correct **Session Timeout** or **Idle Timeout**.
- **Error:** “Logins per user: 0-250.”: enter a number from 0 (no limit) to 250.
- The text reads "On, but not running yet: check that a ticked network has an IPv4 address.": a ticked network shows **no IP address**. Its devices get no address and never see the login page. Give the network an address and a DHCP server, or untick it.
- Guests are turned away after some devices have signed in: **Logins per User** is reached and set to **refuse new logins**. Raise the limit, set it to `0`, or choose **replace the oldest**.

## Reference

See [Captive Portal](@applications/captive-portal) for every setting, and [Portal users cannot sign in](@troubleshooting/portal-users-cannot-sign-in) for a checklist.
