---
title: Turn on Wi-Fi
description: Turn on the 2.4 GHz and 5 GHz radios and secure their main Wi-Fi network with a password.
menu: Network > WLAN; Status > WLAN; Status > Wi-Fi Clients
who: Administrators.
---

Both Wi-Fi radios are off at the factory. Turn each radio on, then give its main network (SSID) a name and a password. Devices that join get an address on the LAN, like devices on a cable.

## Who can do it

Administrators. (Guest accounts can open the pages but cannot save.)

## Before you start

- Choose the network name: 1 to 32 characters, without `!` `?` `"` or `|`.
- Choose the password: 8 to 63 characters, without spaces or any of `!` `?` `"` `|`.
- Work from a computer on an Ethernet port, so that you keep your connection while the radios change.

## Steps

1. Go to **Network > WLAN** and set **Band** to **2.4 GHz**.
2. Turn on the **WLAN Status** switch. It takes effect at once, and the radio's settings are no longer greyed out.
3. Set **Wireless Mode** to **ap**, **Channel** to **auto**, **Network Mode** to **bgn** and **Bandwidth** to **20mhz**. Click **Save**.
4. In **SSIDs**, click **Mod** on the main SSID of the 2.4 GHz radio.
5. Enter the network name in **SSID**, for example `Office`.
6. Set **Security Mode** to **wpa2/wpa3** and **Authentication** to **Pre-shared key**, and enter the password in **WPA Shared Key**.
7. Click **Save**.
8. Set **Band** to **5 GHz** and turn on its **WLAN Status** switch. Set **Network Mode** to **ax** and **Bandwidth** to **80mhz**, and click **Save**.
9. Set up the main SSID of the 5 GHz radio as in steps 4 to 7. You can give it the same name and password.

> [!TIP]
> For an SSID with a pre-shared key, the SSID form shows a QR code. Scan it with a phone to join the network.

## What you see after

- **Success:** on **Status > WLAN**, for each **Band**, **Status** shows **Enable**, and **SSID** and **Channel** show the network name and the channel in use.
- The **SSIDs** list on **Network > WLAN** shows the network with its **Security Mode** and **On**.
- Devices that join are listed on **Status > Wi-Fi Clients** with their **Signal**. **WLAN Clients** on **Status > Basic Information** counts them.

## Common errors

- The radio's settings are greyed out: **WLAN Status** is off for the **Band** shown. Turn it on.
- **Error:** “SSID can not be empty.”: enter a network name.
- **Error:** “The key of an enabled SSID must be 8 to 63 characters without spaces.”: change **WPA Shared Key**. The message also appears when the key contains `!`, `?`, `"` or `|`.
- **Error:** “Another SSID on this radio already has this name. Use a different name.”: each name can be used once on a radio.
- An **SSID** with `!`, `?`, `"` or `|`: the page shows a message about illegal characters and empties the box. Choose another name.
- **Error:** “The radio is in station mode; it cannot serve SSIDs.”: **Wireless Mode** is **station**. Set it to **ap** and click **Save**.
- A device does not see the network: check that the radio is on, that **Hidden** is not ticked, and for the 5 GHz network that the device supports 5 GHz.
- A device sees the network but cannot join: check the password on the device.

## Reference

See [WLAN](@network/wlan) for every radio and SSID setting, and [Status > WLAN](@status/wlan) for the readings.
