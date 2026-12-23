---
title: Portal users cannot sign in
description: What to check when clients do not see the captive portal login page, or their login fails.
---

Full details: [Captive Portal](@applications/captive-portal), [AAA](@applications/aaa), [LDAP](@applications/ldap), [Portal Timeouts](@system/portal-timeouts), [User Sessions](@status/user-sessions), [Clock](@system/clock).

Start on [Applications > Captive Portal](@applications/captive-portal). The page itself shows most problems.

### The status line

| Message or symptom | What it means | What to do |
|---|---|---|
| "Off. Switch it on to change the settings." | The portal is off. | Switch **Captive Portal** on, choose the settings and click **Save**. |
| "Choose the networks and settings below, then press Save to start the portal." | The switch is on, but the settings are not saved yet. | Click **Save**. |
| "On, but not running yet: check that a ticked network has an IPv4 address." | A ticked network has no address. | See **The networks** below. |
| "Running: new clients on the networks below log in before they reach the internet." | The portal runs. | Check the authentication and the login page below. |

### The networks

| Message or symptom | What it means | What to do |
|---|---|---|
| "Tick at least one network (at most 8)." | No network is ticked, or more than 8. | Tick the LANs or VLANs whose clients must log in. |
| A ticked network is marked "no IP address" | That network gives its clients no address, so they never see the login page. | Give it an address and DHCP on [VLANs](@network/vlans) (or on [Ethernet](@network/ethernet) for a port that is its own LAN), or untick it. |
| A client reaches the internet without logging in | The client is on a network that is not ticked. | Tick that network, or move the client. |

### Authentication

| Message or symptom | What it means | What to do |
|---|---|---|
| "No RADIUS server is set: every login will fail." | **Authentication** is RADIUS, and no server is set. | Set the server on [Applications > AAA](@applications/aaa). |
| RADIUS logins fail | The server refuses the user, or the router cannot reach it. | Check the server address, secret and port on [AAA](@applications/aaa), and that the RADIUS server accepts the user. |
| LDAP logins fail | The directory refuses the user, or the router cannot reach it. | Check the server on [LDAP](@applications/ldap), and use **Test Login** there with the user's name and password. |
| "Local user: 1-63 letters, digits and . @ / : - _" | The **Local User** name has other characters. | Use only these characters. |
| "Password: printable characters, no space, quote, backslash, ? or #." | The local user's password has a character that is not allowed. | Choose another password. The router holds one local user. |
| "Logins per user: 0-250." | **Logins per User** is out of range. | Enter 0 (no limit) to 250. |
| "Timeouts: session 0-43200, idle 1-43200 minutes." | **Session Timeout** or **Idle Timeout** is out of range. | Enter a value in range. |

### The login page does not appear

| Message or symptom | What it means | What to do |
|---|---|---|
| A client gets no login page on the built-in portal | The client must get an address from the router. | Check it on [Status > User Sessions](@status/user-sessions): a client that has not logged in yet shows **Waiting at portal**. |
| The external portal page loads without its pictures, styles or social logins | Before the login, clients reach only the router and the **Walled Garden**. **Save** adds the host of every **Portal URL** by itself, but not the other hosts the page uses. | Add those hosts with **Add Entry**, then click **Save**. |
| "Walled garden: an IPv4 address or network, or a domain name." | A walled garden entry is not valid. | Enter one address, network or domain name per entry. |
| "Portal URL: an http:// or https:// address …" | The **Portal URL** is not a plain web address. | Enter the address starting with `http://` or `https://`. The router adds its own parameters after it. |

### An external portal with Portal security (FAS)

| Message or symptom | What it means | What to do |
|---|---|---|
| Logins on the external portal fail | The **FAS key** differs between the router and the portal server. | Enter the key again, the same on both sides. |
| Levels 3 and 4 cannot be used | **Levels 3 and 4** need `https://` portal URLs. | Use an `https://` **Portal URL**. |
| Every client gets an error page (HTTP 503) and nobody can log in | The portal security settings cannot be used, so the router locks the portal for safety. | Correct the **Portal URL**, **Portal security (FAS)** level and **FAS key**, then click **Save**. |
| Logins fail at levels 3 and 4 although the key is right | At these levels the router checks the portal server's HTTPS certificate, and that check fails when the router's date is wrong. | Check on [System > Clock](@system/clock) that **Sync Status** shows **Sync success** and the time is right. |

For how the portal server must answer, ask Nexapp support for the captive portal integration note.

### Users get in but are logged out or refused later

| Message or symptom | What it means | What to do |
|---|---|---|
| Further logins with the same user name are refused | The user reached **Logins per User**, and the setting is **refuse new logins**. | Raise the limit, set it to `0` (no limit), or choose **replace the oldest**. |
| Users must log in again after a while | **Session Timeout** and **Idle Timeout** end logins after a time. A RADIUS server can also send its own session time. | See [Portal Timeouts](@system/portal-timeouts). |
| A registered device is not signed in again at once after you logged it out | With RADIUS and an external portal, the router signs registered devices in by their MAC address. After an administrator logs such a device out, it waits 5 minutes (the factory setting) before it does this again. | Wait, or let the user log in again on the portal page, which works at any time. |

### Check one device

1. Go to [Status > User Sessions](@status/user-sessions).
2. Find the device and look at its access type: **Waiting at portal** (not logged in yet) or **Blocked by portal**.
3. Click **Diagnose** on its row and look at the first step that fails.
4. If it still fails, see [Getting help](@troubleshooting/getting-help).
