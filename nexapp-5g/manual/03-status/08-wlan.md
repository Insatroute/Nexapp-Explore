---
title: WLAN
description: See each Wi-Fi radio's state, network name and channel, and the devices connected to it.
menu: Status > WLAN
---

This page shows the state of one Wi-Fi radio and the devices connected to it. Choose the radio in **Band**: **2.4 GHz** or **5 GHz**.

## Basic Information

| Field | What it shows |
|---|---|
| **Work Mode** | The radio's mode: serving Wi-Fi clients as an access point, or connected to another Wi-Fi network as a station. |
| **Status** | **Enable** when the radio is on, **Disable** when it is off. |
| **SSID** | The radio's main network name. |
| **Channel** | The channel the radio uses, with its band. |
| **Gateway** | The gateway the radio's network uses. |
| **Primary DNS** | The first DNS server. |
| **Secondary DNS** | The second DNS server. |

## Client List

The devices connected to this radio.

| Column | What it shows |
|---|---|
| **Client Name** | The name the device gave, if any. |
| **IP Address** | The device's address. |
| **MAC Address** | The device's hardware address. |

## Buttons

**Refresh** reads the page again.

## Check that a radio is on

1. Go to **Status > WLAN** and choose the radio in **Band**.
2. Check that **Status** shows **Enable** and that **SSID** and **Channel** are as you expect.
3. If **Status** shows **Disable**, turn the radio on with **WLAN Status** on [Network > WLAN](@network/wlan). Both radios are off in the factory settings.

## Related

- [WLAN](@network/wlan): turn the radios on and set the SSIDs.
- [Wi-Fi Clients](@status/wi-fi-clients): signal, rates and actions for each Wi-Fi device.
- [Client Trace](@status/client-trace): connection events of Wi-Fi devices.
