---
title: Allow only known Wi-Fi devices
description: Put the devices you trust on the client allow-list, so that every other device is refused on the router's Wi-Fi.
menu: Network > Wireless Security; Status > Wi-Fi Clients
who: Administrators.
---

With the client allow-list on, only devices whose MAC address is on the list may use the router's SSIDs. Devices that are not on the list are disconnected at once and refused when they try again, even if they know the Wi-Fi password.

## Who can do it

Administrators. (Guest accounts can open the pages but cannot save.)

## Before you start

- The MAC address of every device that may connect. For a device that is connected now, read it in the **MAC** column of **Status > Wi-Fi Clients**.
- Many phones and laptops use a different, random MAC address for each Wi-Fi network. Use the address the device uses on your network, as **Status > Wi-Fi Clients** shows it.
- Work from a computer on an Ethernet port. If your computer uses Wi-Fi and is not on the list, it is disconnected too.

## Steps

1. Go to **Network > Wireless Security**.
2. If the **Wireless Security** switch shows **Disabled**, turn it on. The page saves it and reloads. **Clients Connected Now** is filled in only while it is on.
3. In **Wireless Clients**, under **Clients Connected Now**, click **Allow** on the row of each connected device you trust.
4. For a device that is not connected now, enter its address in **MAC Address**, for example `aa:bb:cc:dd:ee:ff`, and click **Allow**.
5. Check that every device you trust is in the **Client Allow-List**.
6. Turn on the **Client Allow-List Mode** switch and click **Apply**.

To let every device in again, turn off **Client Allow-List Mode** and click **Apply**.

> [!CAUTION]
> Devices that are not on the list are disconnected at once, including your own computer if it uses Wi-Fi. Add your own devices first.

## What you see after

- **Success:** the **Client Allow-List** lists the devices you allowed, and **Clients Connected Now** shows only those devices.
- A device that is not on the list appears under **Clients Refused Now**, with its **MAC Address**, the **Reason** and **Since** when.
- The **Event Log (last 200)** on the same page records the events. Alerts and events are also written to the router's log on **System > Local Log**.

## Common errors

- **Error:** “Enter a MAC address such as aa:bb:cc:dd:ee:ff (an OUI such as aa:bb:cc for the OUI type).”: the address is not in that form. Enter six pairs of hex digits, separated by colons.
- **Clients Connected Now** shows “No client data: turn Wireless Security on to see the clients”: turn on the **Wireless Security** switch (step 2).
- A device you allowed is refused: it uses another MAC address on this network than the one on the list. Read its address under **Clients Refused Now** and allow that one.
- You lost the connection from your own Wi-Fi computer: connect it by cable, add its MAC address with **Allow**, or turn **Client Allow-List Mode** off.

## Reference

See [Wireless Security](@network/wireless-security#allow-only-known-wi-fi-devices) for the page. To keep one device off the Wi-Fi, see [Wi-Fi Clients](@status/wi-fi-clients) (**Block**) or [MAC Filter](@security/mac-filter).
