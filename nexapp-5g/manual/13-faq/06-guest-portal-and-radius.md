---
title: Guest portal and RADIUS
description: The captive portal with 802.1X NAC, sign-in methods, a missing login page, timeouts, shared accounts, RADIUS answers and your own login page.
---

## Can the router run the guest portal and 802.1X NAC together?

No. The router does not run the captive portal and 802.1X NAC at once, so use one or the other. 802.1X NAC makes devices on chosen LAN ports sign in before they get network access. The captive portal makes devices on chosen networks sign in on a login page before they reach the internet. See [NAC Policies](@applications/nac-policies) and [Captive Portal](@applications/captive-portal).

## How are portal users checked?

The router checks each sign-in with your RADIUS server (set on **Applications > AAA**), with your LDAP directory, or against one local user set on the Captive Portal page. The login page is the router's own page or a page on your web server (an external portal). With RADIUS, the router also signs registered devices in by their MAC address. See [Set up a guest portal](@flows/set-up-a-guest-portal) and [Captive Portal](@applications/captive-portal#sign-in-methods).

## Why do my users not see the login page?

Read the status line on **Applications > Captive Portal** first. A ticked network marked **no IP address** gives its devices no address, so they never see the login page. A device on a network that is not ticked goes straight to the internet. With an external portal, add to the **Walled Garden** every other host the login page loads from. See [Portal users cannot sign in](@troubleshooting/portal-users-cannot-sign-in).

## Why does every portal login fail with RADIUS?

If the page says "No RADIUS server is set: every login will fail. Set one under Applications > AAA.", set the server on **Applications > AAA**. Otherwise check the server's address, secret and port there, and that the RADIUS server accepts the user. See [Portal users cannot sign in](@troubleshooting/portal-users-cannot-sign-in) and [Sign portal users in with RADIUS](@flows/sign-portal-users-in-with-radius).

## How long does a portal login last?

**Session Timeout** sets how long a sign-in lasts: 60 minutes by default, and `0` means no limit. **Idle Timeout** logs a user out after that many minutes without traffic: 600 by default. They are the same settings on Captive Portal and on System > Portal Timeouts. A RADIUS server can also set each user's session length. See [Portal Timeouts](@system/portal-timeouts).

## Can several devices share one portal account?

Yes. **Logins per User** is `0` by default, which means no limit. Set a number from 1 to 250 to limit how many devices can use one user name at a time, and choose what happens over the limit: **refuse new logins** or **replace the oldest**. See [Captive Portal](@applications/captive-portal#timeouts-and-logins-per-user).

## Can my RADIUS server log users out?

Yes, with dynamic authorization. On **Applications > Dynamic Authorization (CoA)**, turn the switch on and list the RADIUS servers that may send requests, each with its secret. A server can then send a Disconnect-Request to log a user out, or a CoA-Request to change a session, for captive portal sign-ins and firewall logins. For Wi-Fi clients, only Disconnect works. See [Dynamic Authorization (CoA)](@applications/dynamic-authorization).

## What must the RADIUS server send back for administrator sign-in?

Reply-Message `admin` in the Access-Accept for full access, or Reply-Message `guest` for read-only access. The router refuses an Access-Accept that carries neither. Do not return these values for portal users: a portal account could then also sign in to the router's web interface. See [AAA](@applications/aaa).

## Does the portal work with IPv6?

No. While the portal runs, IPv6 is blocked on the networks it guards. Each ticked network needs an IPv4 address: without one, its devices get no address and never see the login page. See [Captive Portal](@applications/captive-portal).

## Can I use my own login page?

Yes. Set **Login Page** to **External portal (redirect)** and enter the **Portal URL**. Choose **Portal security (FAS)** Level 3 or Level 4, the secure choices, and set the same **FAS key** on the router and on your portal server. Portal developers can ask Nexapp support for the captive portal integration note. See [Captive Portal](@applications/captive-portal#external-portal).
