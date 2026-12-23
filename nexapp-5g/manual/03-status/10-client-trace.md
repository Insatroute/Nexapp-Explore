---
title: Client Trace
description: Follow the Wi-Fi events of one device or all devices: joining, sign-in, DHCP, roaming and leaving.
menu: Status > Client Trace
---

This page lists the Wi-Fi events of the router's clients, newest first: when a device joins, authenticates, gets an address, moves between the radios and leaves. Use it to find out why a device cannot stay connected. The page refreshes every 5 seconds.

## Choose the device

| Control | What it does |
|---|---|
| **MAC** box | Type a device's MAC address, for example `aa:bb:cc:dd:ee:ff`. |
| **Show** | Shows the events of that device only. |
| **All clients** | Shows the events of every device. |

You can also open this page for one device with **Trace** on [Wi-Fi Clients](@status/wi-fi-clients).

## Columns

| Column | What it shows |
|---|---|
| **Time** | When the event happened, to the millisecond. |
| **Event** | What happened. See the table below. |
| **MAC** | The device. |
| **Interface** | The router's name for the radio. |
| **Detail** | More about the event, for example the address and host name for **DHCP**. |

## Events

| Event | Means |
|---|---|
| **Associated** | The device joined the radio. |
| **Authenticated** | The device passed the Wi-Fi security check (key or 802.1X). |
| **Auth failed** | The device failed the security check, for example with a wrong key. |
| **DHCP** | The device got an IP address from the router. |
| **Roamed** | The device moved from one radio to the other within 10 seconds. |
| **Disassociated** | The device left the radio. When an administrator removed it with **Kick** or **Block**, the event says so. |

The page shows the latest 500 events. The router keeps the events in memory, so they are lost when it restarts.

## Find out why a device keeps disconnecting

1. Go to **Status > Client Trace**.
2. Type the device's MAC address in the **MAC** box and click **Show**. You can also click a MAC address in the table.
3. Read the events from the bottom (oldest) up:
   - **Auth failed** after **Associated**: the key or the 802.1X account is wrong.
   - **Authenticated** but no **DHCP**: the device does not get an address. Check the DHCP server of the SSID's network.
   - **Disassociated** soon after **DHCP**, again and again: check the device's signal on [Wi-Fi Clients](@status/wi-fi-clients).

## Related

- [Wi-Fi Clients](@status/wi-fi-clients): the devices connected now.
- [User Sessions](@status/user-sessions): run **Diagnose** on a device.
- [WLAN](@network/wlan): the SSID security settings.
