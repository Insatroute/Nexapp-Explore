---
title: Wi-Fi Clients
description: See the signal, rates and traffic of every Wi-Fi device, and disconnect or block a device.
menu: Status > Wi-Fi Clients
who: Administrators. Guest accounts can look but cannot kick, block or unblock a device.
---

This page lists the devices connected to both Wi-Fi radios, with their signal, data rates and traffic. It refreshes every 5 seconds. Use it to find a device with a weak signal, or to remove a device from the Wi-Fi.

## Columns

| Column | What it shows |
|---|---|
| **MAC** | The device's hardware address. |
| **SSID / band / interface** | The network name the device joined, the band (2.4 GHz or 5 GHz), and the router's name for the radio. |
| **Signal** | The signal strength the router receives from the device, in dBm. Shown in amber below −70 dBm and in red below −80 dBm. |
| **Noise** | The noise level. |
| **SNR** | The signal-to-noise ratio. |
| **Rate tx / rx** | The data rate of the last frames sent to and received from the device, in Mbit/s. |
| **Tx PER / failed** | The share of frames that had to be sent again, for example **12% PER**, or the number of retries when no share is available; then the number of frames that failed. |
| **Bytes tx / rx** | The data sent to and received from the device. |
| **Packets tx / rx** | The packets sent to and received from the device. |
| **Connected** | How long the device has been connected. |
| **Authentication** | How the device joined, for example with a pre-shared key or 802.1X. For 802.1X, the user name can also be shown. |
| **Actions** | The buttons for that device. |

A dash means the router does not report that value. A value marked **~** is an estimate: for example, the **SNR** is estimated from the signal against a typical noise level of −96 dBm.

## Actions

| Button | What it does |
|---|---|
| **Trace** | Opens [Client Trace](@status/client-trace) for that device. |
| **Kick** | Disconnects the device. It can connect again at once. Administrators only. |
| **Block** | Disconnects the device and stops it from connecting again. Administrators only. |
| **Unblock** | Under the table: type the device's MAC address, for example `aa:bb:cc:dd:ee:ff`, and click **Unblock** to let it connect again. Administrators only. |

The router asks you to confirm each action.

> [!NOTE]
> A block lasts until the Wi-Fi restarts, for example when the router restarts. To keep a device out for good, drop its traffic with [MAC Filter](@security/mac-filter), or let only known devices in with the client allow-list on [Wireless Security](@network/wireless-security).

## Find a device with a weak signal

1. Go to **Status > Wi-Fi Clients**.
2. Look for a **Signal** in amber (below −70 dBm) or red (below −80 dBm).
3. Check **Rate tx / rx**: low rates confirm a poor link.
4. Move the device closer to the router, or move it to the other band.

## Remove a device from the Wi-Fi

1. Find the device by its **MAC**.
2. Click **Kick** to disconnect it once, or **Block** to keep it off until the Wi-Fi restarts.
3. Confirm.

## Related

- [Client Trace](@status/client-trace): what happened to a device, event by event.
- [User Sessions](@status/user-sessions): access and health of every device.
- [WLAN](@network/wlan): the SSIDs and radio settings.
- [Wireless Security](@network/wireless-security): allow-list and rogue access point protection.
