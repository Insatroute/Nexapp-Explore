---
title: User Sessions
description: See every device using the router, how it got internet access and its health, and diagnose or disconnect it.
menu: Status > User Sessions
who: Administrators. Guest accounts can look but cannot disconnect a session.
---

This page lists every device using the router, wired or Wi-Fi. For each one it shows how the device got internet access (a captive portal login, a MAC or 802.1X login, or no login), and its health. It also lists the people signed in to the router itself. The page refreshes every 5 seconds.

## Tiles

The tiles at the top count the devices in each group. Click a tile to show only that group.

| Tile | Devices it counts |
|---|---|
| **Devices online** | Every device the router sees. |
| **RADIUS sessions** | Devices signed in through a RADIUS server: at the captive portal, by MAC address, or by 802.1X. |
| **Other logins** | Devices signed in another way: a local portal user, an LDAP account, or the firewall web login. |
| **Router logins** | People signed in to the router itself, in the web interface or on the command line. |
| **Waiting at portal** | Devices behind the captive portal that have not signed in yet, and devices the portal blocks. |
| **No login needed** | Devices that reach the internet without a login, including devices on the portal's trusted list. |

## Captive portal line

Under the tiles, one line shows the captive portal's state:

- "Captive portal: off. Devices reach the internet without a portal login."
- "Captive portal on" a network, "sign-in by" **RADIUS**, **local user** or **LDAP**.

You set up the portal on [Captive Portal](@applications/captive-portal).

## The device table

| Column | What it shows |
|---|---|
| **User / health** | The user name, if the device signed in, and a health dot. Hover over the dot for the reason. |
| **Access** | How the device got internet access, and any login to the router itself. See [How a device got access](#how-a-device-got-access). |
| **MAC** | The device's hardware address. |
| **IP** | The device's IP address. |
| **Hostname** | The name the device gave, if any. |
| **SSID / Port** | For a Wi-Fi device, the SSID and band; for a wired device, the port, marked "wired". The VLAN, if any, is shown under it. |
| **Signal / rate** | For a Wi-Fi device, the signal strength in dBm and the send and receive data rates. **-** for a wired device. |
| **Session** | How long the device has been connected or signed in. |
| **Traffic** | The data the device has sent and received through the router. |

### Health dot

| Dot | Means |
|---|---|
| Green, **Healthy** | No problem found. |
| Yellow, **Degraded** | A weak Wi-Fi signal, many repeated frames, or a low data rate. |
| Red, **Problem** | The device has no IP address, the router cannot find its hardware address on the network, or its Wi-Fi signal is very weak. |

The exact limits are listed under the table.

### Traffic figures

- For a Wi-Fi device, the figures come from the radio.
- For a wired device, the figure is marked **~**. It is an estimate: the sum of the device's current connections through the router. It leaves out traffic that the router forwards in hardware (see [Hardware NAT](@network/hardware-nat)), and it goes down when connections close.

## How a device got access

| Access | Means |
|---|---|
| **RADIUS portal** | Signed in at the captive portal with a user name and password that the RADIUS server accepted. |
| **RADIUS MAC** | Signed in automatically by its MAC address, which the RADIUS server accepted. No login page was shown. |
| **802.1X (RADIUS)** | Checked by the RADIUS server through 802.1X (WPA-Enterprise) before it could join. |
| **Local portal** | Signed in at the captive portal with a user set up on the router. |
| **LDAP portal** | Signed in at the captive portal with an account checked on the LDAP server. |
| **Firewall login** | Signed in through the firewall web login. |
| **Waiting at portal** | Behind the captive portal and not signed in yet: no internet until it signs in. |
| **Blocked by portal** | Blocked by the captive portal: no internet. |
| **Trusted** | On the captive portal's trusted list: internet without signing in. |
| **No login** | Not behind the captive portal: it reaches the internet without a login. |
| **GUI admin** | Signed in to the router's web interface with an administrator account. |
| **GUI guest** | Signed in to the router's web interface with a guest account. |
| **SSH CLI**, **Telnet CLI** | Signed in to the router's command line, over SSH or over Telnet. |

A router login is not an internet login: it shows only that someone manages the router from that device. In the exported CSV file, router logins show as **Router admin**, **Router guest** or **Router CLI**.

## Session details

Click a row to see the details of that device's session. Each detail shows only when it applies to the device:

| Detail | What it shows |
|---|---|
| **Access** | How the device got access, as in the **Access** column. |
| **Router login** | The logins to the router itself from this device. |
| **User name** | The account the device signed in with. |
| **Device (MAC, IP, hostname)** | The device. |
| **Connected via** | How the device connects to the router. |
| **Signed in** | When it signed in. |
| **Session ends** | When the session ends, and the time left. |
| **Idle logout after** | The minutes without traffic after which the device is signed out. |
| **Data since sign-in** | The data sent and received since sign-in. |
| **Portal interface** | The network the captive portal serves the device on. |
| **RADIUS server** | The RADIUS server that accepted the device. |
| **Router identity sent**, **Sent to RADIUS** | What the router sent to the RADIUS server for this device. |
| **Traffic through the router** | The data and packets sent and received. Marked **(~)** when it is an estimate. |
| **Note** | A short explanation of the device's access. |

The details also hold the **Diagnose** button and, for a device signed in through RADIUS or another login, the **Disconnect** button.

## Buttons

| Button | Where | What it does |
|---|---|---|
| **Export CSV** | At the top right of the page | Downloads the list as a CSV file, with the columns User, Access, MAC, IP, Hostname, SSID / Port, VLAN, Signed in, Session ends, Portal down (bytes), Portal up (bytes), Up (bytes), Down (bytes) and Router login. |
| **Diagnose** | In the session details | Checks the path of one device step by step. See below. |
| **Disconnect** | In the session details | Ends the device's signed-in session. Administrators only, and only for a device signed in through RADIUS or another login. |

### Diagnose

**Diagnose** runs these checks from the router, in order:

1. **Association / port link**
2. **Authentication**
3. **DHCP and IP address**
4. **Gateway connectivity**
5. **DNS resolution**
6. **Internet connectivity**

Each check shows **OK**, **Failed** or **Skipped**. The checks stop at the first failure; the later ones show **Skipped**. The test can take up to a minute and changes nothing.

The router makes the gateway, DNS and internet tests itself, not the device. A firewall on the device is therefore not tested.

## Find out why a device has no internet

1. Go to **Status > User Sessions**.
2. Find the device by its **MAC**, **IP** or **Hostname**.
3. Check its health dot and its access. **Waiting at portal** means it has not signed in at the captive portal yet.
4. Click its row, then click **Diagnose** in the details.
5. Read the first step marked **Failed**. For example, a failure at **DHCP and IP address** means the device did not get an address.

## End a device's session

1. Find the device in the list.
2. Click its row, then click **Disconnect** in the details, and confirm. The page shows "Session ended." when it is done.

The device must sign in again. A device that signs in by its MAC address is signed in again by RADIUS within a minute, unless the RADIUS server now refuses it. To keep a device out, block it on the RADIUS server.

## Related

- [Captive Portal](@applications/captive-portal): set up the portal.
- [AAA](@applications/aaa): the RADIUS server.
- [Wi-Fi Clients](@status/wi-fi-clients): radio details of each Wi-Fi device.
- [Portal Timeouts](@system/portal-timeouts): session and idle time limits.
