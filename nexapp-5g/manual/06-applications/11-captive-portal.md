---
title: Captive Portal
description: Make devices on chosen networks sign in on a login page before they reach the internet, checked by RADIUS, LDAP or a local user, on the router's own page or your external portal.
menu: Applications > Captive Portal
---

The captive portal holds back new devices on the networks you choose. Until a user signs in, a device can reach only the router (for DNS and DHCP) and the addresses in the walled garden. When the user opens a web page, a login page appears instead. After a successful sign-in, the device reaches the internet until its session ends.

The login page is either the router's own page or a page on your web server (an external portal). The router checks sign-ins with your RADIUS server, your LDAP directory or one local user.

> [!NOTE]
> While the portal runs, IPv6 is blocked on the networks it guards.

## Switch the portal on and off

The **Captive Portal** switch at the top of the page shows **Enabled** or **Disabled**. The text next to it shows the state:

| Text | Meaning |
|---|---|
| **Running: new clients on the networks below log in before they reach the internet.** | The portal works. |
| **On, but not running yet: check that a ticked network has an IPv4 address.** | The portal is on but cannot start. Give the ticked network an IPv4 address. |
| **Off. Switch it on to change the settings.** | The portal is off. The settings and the walled garden are greyed out. |
| **Choose the networks and settings below, then press Save to start the portal.** | You have just turned the switch on. |

- Turning the switch on unlocks the settings. The portal starts when you click **Save**.
- Turning the switch off stops a running portal at once. Its settings are kept.
- The first time, the LAN is ticked and **Authentication** is **RADIUS**. Change them before you click **Save** if you need to.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Interfaces** | The networks whose devices must sign in. Each row shows a network and its IP address, and has a field for the network's own portal URL. | Tick 1–8 networks: the LAN, any VLAN, and any Ethernet port set up as a LAN or VLAN of its own. |
| **Authentication** | How the router checks a user name and password. | **RADIUS (Applications > AAA)** (default), **LDAP (Applications > LDAP)**, **Local user** |
| **Local User** | The user name for **Local user** sign-in. Shown for **Local user** only. | 1–63 characters: letters, digits and `. @ / : - _`. |
| **Password** | The password of the local user. | Up to 127 printable characters. Not allowed: spaces, quotation marks, the backslash, the backtick, `?` and `#`. Empty keeps the stored password. |
| **Login Page** | Which login page users see. | **Built-in login page** (default), **External portal (redirect)** |
| **Portal URL** | The address of your external portal. Shown for **External portal (redirect)** only. | See **Portal URL** below. |
| **Portal security (FAS)** | Protects the sign-in handover from your external portal to the router, and the **FAS key** for it. | **Off** (default) or one of four levels. See **Portal security (FAS)** below. |
| **Page Title** | The name shown to users on the login page. | Up to 63 characters: letters, digits, spaces and `. _ - @ & ( )`. Empty: the login page shows `Wi-Fi Zone`. |
| **Session Timeout** | How long a sign-in lasts. | 0–43200 minutes. Default 60. `0` means no limit. |
| **Idle Timeout** | Minutes without traffic before the user is logged out. | 1–43200 minutes. Default 600. |
| **Logins per User** | How many devices can be signed in with the same user name at a time, and what happens to a sign-in over the limit. | 0–250. Default 0 (no limit). Over the limit: **refuse new logins** (default) or **replace the oldest**. |

Buttons: **Save** stores the settings and starts the portal when the switch is **Enabled**. **Refresh** reloads the page.

> [!WARNING]
> A ticked network without an IP address shows **no IP address**. Its devices get no address and never see the login page. Give the network an address and a DHCP server first: see [VLANs](@network/vlans) and [DHCP Server](@network/dhcp-server).

## Sign-in methods

### RADIUS

The router checks each sign-in with the RADIUS server set on [AAA](@applications/aaa), and with its backup server. If no server is set there, the page warns: **No RADIUS server is set: every login will fail. Set one under Applications > AAA.**

The router takes these attributes from the Access-Accept:

| Attribute | Effect |
|---|---|
| Session-Timeout | The length of this user's session. |
| Idle-Timeout | This user's idle timeout, used only when it is shorter than the portal's **Idle Timeout**. |
| Acct-Interim-Interval | How often accounting updates are sent for this session. |
| Class | Copied into the accounting messages. |
| User-Name | The user name. |

> [!IMPORTANT]
> Do not return Reply-Message `admin` or `guest` for portal users. The router reads these as administrator roles: with one of them, a portal account could also sign in to the router's web interface (see [AAA](@applications/aaa)).

#### MAC authentication

When **Authentication** is **RADIUS**, the router also checks devices by their MAC address, with the built-in login page and with an external portal. Every 30 seconds it asks the RADIUS server about each device that has not signed in, with the device's MAC address as both the user name and the password. The MAC address is written in capitals with colons, for example `AA:BB:CC:DD:EE:FF`. If the server accepts, the device gets in without seeing the login page. This way, your portal can register a device once, and it gets in on its own from then on.

After an administrator ends a device's session (the **Log out** button, or a RADIUS Disconnect-Request), the router waits 5 minutes before it tries MAC authentication for that device again. If the user signs in on the portal page meanwhile, the wait ends.

### LDAP

The router checks each sign-in with the directory set on [LDAP](@applications/ldap). Users sign in with their directory user name and password.

### Local user

One user name and password, set on this page. Everybody who signs in uses this account. Only one local user is possible. Use **Logins per User** to limit how many devices share it.

## Login page

### Built-in login page

The router shows its own login page with your **Page Title**. The user enters a user name and password, and the router checks them with the **Authentication** method.

### External portal

New devices are sent to your **Portal URL**, with the details your portal needs to identify the device. Who decides on the sign-in depends on **Portal security (FAS)**:

- **Off**: the router checks the user name and password with the **Authentication** method.
- Any level: your portal decides who may connect. See below.

When you click **Save**, the router adds the host of every portal URL (an IPv4 address or a domain name) to the walled garden, so devices can reach the portal before they sign in.

> [!NOTE]
> Portal developers: ask Nexapp support for the captive portal integration note.

### Portal URL

- Starts with `http://` or `https://`.
- Up to 255 characters. Each `%`, `?`, `#` and `&` counts as three characters toward this limit.
- Letters, digits and `- . _ ~ : / % + , @ ! = ? & #`.
- It may carry its own query, for example `https://portal.example.com/login/?server=HOTSPOT_NAME`.

### A different portal for one network

Each ticked row under **Interfaces** has a field **Own portal URL (empty = the Login Page below)**. A network with its own URL sends its devices to that URL. The other networks use the **Login Page** setting. The same rules apply as for **Portal URL**.

## Portal security (FAS)

Portal security protects the moment when your external portal (the FAS) tells the router that a user may connect. It works only while a portal URL is set. Without one, the row is dimmed.

| Level | Portal URL |
|---|---|
| **Off** | `http://` or `https://` |
| **Level 1 (base64 + hash)** | `http://` or `https://` |
| **Level 2 (AES-256 encrypted)** | `http://` or `https://` |
| **Level 3 (encrypted + login fetch over HTTPS)** | `https://` only |
| **Level 4 (base64 + hash + login fetch over HTTPS)** | `https://` only |

Level 3 or Level 4 is the secure choice. Your portal must support the level you choose: the captive portal integration note describes each level.

- At Level 1 and Level 2, **Logins per User** counts devices (MAC addresses), not user names.
- At Level 3 and Level 4, every portal URL must start with `https://`, and the portal server needs a valid certificate that the router can verify. Your portal can also give each sign-in its own session time, speed limit and data quota.

### FAS key

The **FAS key** field is next to the level. It is hidden while the level is **Off**.

- 16–64 characters: letters, digits and `. _ ~ @ % + = : , ! -`.
- The same key must be set on the router and on your portal server.
- Treat it like a password. Use a long random key, and change it on both sides if it may have become known.
- Leave the field empty to keep the stored key.

> [!WARNING]
> If portal security is on but its settings cannot be used, the portal locks for safety. Nobody can sign in, and devices get an error page (HTTP 503) instead of the login page. Check the **Portal URL** and the **FAS key**.

## Timeouts and logins per user

- **Session Timeout** and **Idle Timeout** are the same settings as on [Portal Timeouts](@system/portal-timeouts). Changing them on either page changes both.
- A RADIUS server can set each user's session length, and a shorter idle time (see **RADIUS** above).
- **Logins per User** limits how many devices use one account at a time. When a new sign-in goes over the limit, **refuse new logins** turns it away; **replace the oldest** logs out the user's oldest session.

## Walled Garden

The walled garden lists the addresses devices can reach before they sign in, for example your portal or a payment page. With nothing listed, devices reach only the router (DNS and DHCP).

- The table shows each entry's **Address or Domain** and **Type** (**IP** or **Domain**), with a **Del** button to remove it.
- To add an entry, type it in **Add Entry** and click **ADD**: an IPv4 address (`203.0.113.5`), an IPv4 network (`10.1.1.0/24`) or a domain name (`portal.example.com`). Up to 63 characters.
- You can have up to 64 entries.
- Entries are added and removed at once. The switch must be **Enabled**.
- **Save** adds the host of every portal URL by itself.

## Logged-in Users

The table lists the devices that are signed in, up to 250 rows:

| Column | Shows |
|---|---|
| **IP Address** | The device's IP address. |
| **MAC Address** | The device's MAC address. |
| **User** | The user name it signed in with. |
| **Since** | When it signed in. |
| **Interface** | The network the device is on. |
| **Download / Upload** | The traffic since sign-in, in MB. |

**Log out** ends a device's session. The device must sign in again.

## Set up a guest portal with one local user

1. Go to **Applications > Captive Portal**.
2. Turn on **Captive Portal**.
3. Under **Interfaces**, tick the guest network, for example a guest VLAN. Check that the row shows an IP address.
4. Set **Authentication** to **Local user**. Enter a **Local User**, for example `guest`, and a **Password**.
5. Set **Login Page** to **Built-in login page**.
6. Enter a **Page Title**, for example `Guest Wi-Fi`. Change **Session Timeout** and **Idle Timeout** if you need to.
7. Click **Save**. The status changes to **Running…**.
8. Test: connect a device to the guest network and open a web page. The login page appears.

## Check sign-ins with a RADIUS server

1. Set up the RADIUS server on [AAA](@applications/aaa).
2. Go to **Applications > Captive Portal** and turn on **Captive Portal**.
3. Under **Interfaces**, tick the networks to guard.
4. Set **Authentication** to **RADIUS (Applications > AAA)** and **Login Page** to **Built-in login page**.
5. Click **Save**.
6. To report usage to the server, set up [RADIUS Accounting](@applications/radius-accounting). To let the server log users out or change their sessions, set up [Dynamic Authorization (CoA)](@applications/dynamic-authorization).

## Use an external portal with portal security

1. Ask Nexapp support for the captive portal integration note, and make sure your portal supports the level you want.
2. Go to **Applications > Captive Portal** and turn on **Captive Portal**.
3. Under **Interfaces**, tick the networks to guard.
4. Choose the **Authentication** method. Choose **RADIUS (Applications > AAA)** if you want MAC authentication.
5. Set **Login Page** to **External portal (redirect)** and enter the **Portal URL**, for example `https://portal.example.com/login/`.
6. Set **Portal security (FAS)** to **Level 3 (encrypted + login fetch over HTTPS)** or **Level 4 (base64 + hash + login fetch over HTTPS)**.
7. Enter the **FAS key**: the same 16–64 character key as on your portal server.
8. Click **Save**. The portal's host is added to the walled garden.
9. Under **Walled Garden**, add any other host the login page needs before sign-in.
10. Test with a device on a guarded network.

## Related

- [Portal Timeouts](@system/portal-timeouts): the same session and idle timeouts.
- [User Sessions](@status/user-sessions): every device and how it got access.
- [Dynamic Authorization (CoA)](@applications/dynamic-authorization): log portal users out or change their sessions from the RADIUS server.
- [Portal users cannot sign in](@troubleshooting/portal-users-cannot-sign-in): what to check when the login fails.
