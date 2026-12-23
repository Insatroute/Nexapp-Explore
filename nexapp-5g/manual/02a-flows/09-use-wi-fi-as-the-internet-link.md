---
title: Use another Wi-Fi network as the internet link
description: Connect one of the router's radios to another Wi-Fi network and send internet traffic through it.
menu: Network > WLAN; Network > Network Type; Status > WLAN
who: Administrators.
---

A radio in station mode joins another Wi-Fi network, for example a site's existing Wi-Fi, and the router can use it as its internet link. A radio in station mode serves no SSIDs, so the Wi-Fi devices on that radio lose their connection to the router.

## Who can do it

Administrators. (Guest accounts can open the pages but cannot save.)

## Before you start

- The name of the Wi-Fi network to join and its password.
- Choose the radio: 2.4 GHz or 5 GHz. Its own SSIDs stop when you switch it to station mode. Keep your devices on the other radio or on a cable.
- Work from a computer on an Ethernet port.
- A scan can interrupt Wi-Fi devices for a moment.

## Steps

1. Go to **Network > WLAN** and set **Band** to the radio that will connect.
2. If the **WLAN Status** switch shows **Disabled**, turn it on.
3. Set **Wireless Mode** to **station**. **Channel**, **Network Mode**, **Bandwidth** and **AP Isolate** disappear, and the station settings appear.
4. Under **Access Points**, click **Scan**. Then click **Connect** on the network you want. The page fills in **SSID**, **BSSID** and **Security Mode**, and empties **WPA Shared Key**.
5. Enter the network's password in **WPA Shared Key**.
6. Click **Save**.
7. Go to **Network > Network Type**. Set **Default Route** to the Wi-Fi link of that radio: in the list, the 2.4 GHz link comes before the 5 GHz link.
8. Leave **DNS Type** at **interface** and set **Interface Name** to the same Wi-Fi link. Click **Save**.
9. Go to **System > Network Test** and ping `8.8.8.8`, then a name such as `www.google.com`.

Instead of steps 7 and 8, you can use the Wi-Fi link as a backup on [Link Backup](@network/link-backup), where it is listed the same way.

## What you see after

- **Success:** on **Status > WLAN**, for that **Band**, **Work Mode** shows that the radio is connected to another network as a station, and **Gateway** and **Primary DNS** show the values of the network the radio joined.
- On **Status > Routing Table**, the default route (**Network** `0.0.0.0`) uses the Wi-Fi link.
- **System > Network Test** shows replies for the address and the name.

## Common errors

- **Error:** “SSID can not be empty.”: enter the name of the network, or click **Connect** on it in the scan list.
- **Error:** “WPA Shared Key can not be empty.”: enter the password. **Connect** empties this box.
- **Error:** “WPA Renewal Interval can not be empty.”: enter a value from 120 to 86400 seconds. The default is 3600.
- **Error:** “The shared key length must be between 8 and 63.”: the password has the wrong length. Check it with the owner of the network.
- The network is not in the scan list: networks whose name uses characters other than plain ASCII are not listed. Type the name in **SSID** yourself.
- The router joins but LAN devices have no internet: check **Default Route** and **Interface Name** on **Network Type**. See also the note on address translation in [Use an Ethernet port as the internet link](@flows/use-an-ethernet-internet-link).
- Your own Wi-Fi devices lost their connection: their radio is now in station mode. Connect them to the other radio, or set **Wireless Mode** back to **ap**.

## Reference

See [WLAN](@network/wlan#use-wi-fi-as-the-internet-link) for the station settings, and [Network Type](@network/network-type) for the default route.
