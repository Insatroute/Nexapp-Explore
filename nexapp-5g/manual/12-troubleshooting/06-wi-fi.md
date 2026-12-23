---
title: Wi-Fi
description: Messages on the WLAN page, and what to check when devices cannot see, join or stay on the router's Wi-Fi.
---

Full details: [WLAN](@network/wlan), [Wireless Security](@network/wireless-security), [Status > WLAN](@status/wlan), [Wi-Fi Clients](@status/wi-fi-clients), [Client Trace](@status/client-trace), [Wi-Fi Sniffer](@status/wi-fi-sniffer), [VLANs](@network/vlans).

Both radios are off at the factory. Turn a radio on with **WLAN Status** on [Network > WLAN](@network/wlan) before you look for anything else.

### Messages on Network > WLAN

| Message or symptom | What it means | What to do |
|---|---|---|
| The radio settings are greyed out | **WLAN Status** of the radio chosen in **Band** is **Disabled**. | Choose the **Band**, then turn **WLAN Status** on. |
| "SSID can not be empty." | The SSID form has no name, or a name longer than 32 characters. | Enter a name of 1 to 32 characters. |
| An alert that the name has illegal characters `!` `\|` `"` `?` | SSIDs and Wi-Fi keys cannot contain these four characters. | Remove them. |
| "The key of an enabled SSID must be 8 to 63 characters without spaces." | **WPA Shared Key** is too short, too long, or has a space. | Enter 8 to 63 characters, without spaces and without `!` `?` `"` `\|`. |
| "The shared key length must be between 8 and 63." | In station mode, the **WPA Shared Key** of the network you join is too short or too long. | Enter the network's password, 8 to 63 characters. |
| "Another SSID on this radio already has this name. Use a different name." | Each SSID name can be used once on a radio. | Choose another name, or put the SSID on the other radio. |
| "The radio is in station mode; it cannot serve SSIDs." | A radio in station mode connects to another network and serves no SSIDs. | Set **Wireless Mode** of that radio to **ap**, or put the SSID on the other radio. |
| "The radio has no free SSID slot." | Every SSID slot of that radio is in use. | Delete an extra SSID of that radio, or put the new SSID on the other radio. |
| "At most 10 SSIDs in total (an SSID on both radios counts as 2)." | The router serves up to 10 SSIDs. | Delete an SSID you do not need, or put an SSID on one radio only. |
| "Reboot the router to apply the new SSID slots:" with a link | The new SSIDs work only after a restart. | Click the link and restart the router on [Files](@system/files). |
| "Radius Server can not be empty." / "Radius Secret can not be empty." / "Radius Port can not be empty." | With **802.1X (RADIUS)**, a server setting is empty or not valid. | Enter the server as an IP address or host name of up to 63 characters, a secret without spaces or `;`, and a port from 1 to 65535. |
| **Del** does not remove the main SSID of a radio | The main SSID is on while its radio is on, and cannot be deleted. | Turn the radio off to stop the main SSID. |

### Devices cannot see or join the network

| Message or symptom | What it means | What to do |
|---|---|---|
| The SSID does not appear on the device | The radio is off, the SSID is off or hidden, or the radio is in station mode. | On [Status > WLAN](@status/wlan), check that **Status** shows **Enable**. On **Network > WLAN**, check the SSID's **On** and **Hidden** columns, and **Wireless Mode** **ap**. A device must type the name of a hidden SSID. |
| A 2.4 GHz-only device does not see the 5 GHz network | Each radio sends only its own SSIDs. | Set the SSID's **Radio** to **both**, or add an SSID on the 2.4 GHz radio. |
| An older device cannot join a WPA3 network | Older devices do not support WPA3. | Set **Security Mode** to **wpa2/wpa3**: new devices use WPA3 and older ones WPA2. |
| [Client Trace](@status/client-trace) shows **Auth failed** after **Associated** | The key or the 802.1X account is wrong. | Check the key on the device. For 802.1X, check the account on the RADIUS server, and that the server lists the router as a client with the same secret. |
| **Authenticated** but no **DHCP** event | The device gets no address. | Check the DHCP server of the SSID's network: [DHCP Server](@network/dhcp-server) for the LAN, or the VLAN's DHCP settings on [VLANs](@network/vlans). |
| A device is refused at once, even with the right key | It was blocked on [Wi-Fi Clients](@status/wi-fi-clients), marked unauthorized on [Wireless Security](@network/wireless-security), or is not on the client allow-list while **Client Allow-List Mode** is on. | Unblock it with **Unblock** on **Wi-Fi Clients**, or add it to the **Client Allow-List**. |
| Your own access points are blocked | [Wireless Security](@network/wireless-security) classes an access point that sends your SSID from another BSSID as rogue, and automatic containment blocks it. | Click **Authorize** on each of your own access points in **Detected Access Points**. Authorize them all before you set **Containment Mode** to automatic. |

### Devices disconnect or the Wi-Fi is slow

| Message or symptom | What it means | What to do |
|---|---|---|
| **Disassociated** soon after **DHCP**, again and again, on **Client Trace** | The device keeps leaving the radio. | Check its signal on [Wi-Fi Clients](@status/wi-fi-clients). |
| **Signal** in amber (below −70 dBm) or red (below −80 dBm) on **Wi-Fi Clients** | The device is too far away or behind obstacles. | Move the device or the router, or use the other radio. |
| Short interruptions for every device | A scan takes the radio off its channel for a moment. | Set a longer **Background Scan** on [Wireless Security](@network/wireless-security), and use **Scan Now** at quiet times. |
| Every device of one radio is disconnected | A [Wi-Fi Sniffer](@status/wi-fi-sniffer) capture is running on that radio: the radio stops serving its clients until the capture ends. | Stop the capture. |
| A blocked device is back after a restart | A block on **Wi-Fi Clients** lasts until the Wi-Fi restarts. | To keep a device out for good, use [MAC Filter](@security/mac-filter) or the client allow-list. |
| Slow on a busy 2.4 GHz band | Wide channels meet more interference. | Use **Bandwidth** **20mhz** on 2.4 GHz, and move fast devices to 5 GHz. |

### Wi-Fi as the internet link (station mode)

| Message or symptom | What it means | What to do |
|---|---|---|
| The network does not appear after **Scan** | Networks whose name uses characters other than plain ASCII are not listed. | Type the **SSID** yourself, and the **BSSID** if several access points send it. |
| After **Connect**, **WPA Shared Key** is empty | **Connect** fills in the SSID, BSSID and security, and empties the key. | Enter the network's password and click **Save**. |
| The radio is connected but the router has no internet over it | The Wi-Fi link is not the default route. | Choose the Wi-Fi link as **Default Route** on [Network Type](@network/network-type), or use it in [Link Backup](@network/link-backup). |

### Check a device that cannot connect

1. On [Status > WLAN](@status/wlan), choose the radio and check that **Status** shows **Enable**.
2. On [Network > WLAN](@network/wlan), check the SSID's **On**, **Hidden**, **Security Mode** and **VLAN**.
3. On [Status > Client Trace](@status/client-trace), type the device's MAC address, click **Show**, and read the events from the bottom up.
4. On [Status > User Sessions](@status/user-sessions), click **Diagnose** on the device's row, if it is listed.
5. If it still fails, see [Getting help](@troubleshooting/getting-help).
