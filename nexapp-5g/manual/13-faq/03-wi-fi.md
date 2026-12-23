---
title: Wi-Fi
description: Turning the radios on, the number of SSIDs, security modes, guest networks, Wi-Fi as the internet link and keeping devices off.
---

## Why can I not see the router's Wi-Fi?

Both radios, 2.4 GHz and 5 GHz, are off at the factory. Go to **Network > WLAN**, choose the **Band**, turn on the **WLAN Status** switch, set **Wireless Mode** to **ap** and click **Save**. Then give the radio's main SSID a name and a key. Each radio has its own settings, so repeat this for the other band. See [WLAN](@network/wlan#turn-on-wi-fi) and [Turn on Wi-Fi](@flows/turn-on-wi-fi).

## How many Wi-Fi networks (SSIDs) can I have?

Up to 10 in total, and an SSID sent on both radios counts as 2. Each radio has a main SSID: it is on while its radio is on, and it cannot be deleted. After you add SSIDs, a notice may ask you to restart the router to apply the new SSID slots. See [WLAN](@network/wlan#ssids).

## Which security mode should I choose?

**wpa2/wpa3** lets new devices use WPA3 and older ones WPA2. With **Pre-shared key**, everyone uses the same password of 8 to 63 characters. With **802.1X (RADIUS)**, each user signs in with their own account, checked by a RADIUS server. **disable** leaves the network open. See [WLAN](@network/wlan#ssid-settings).

## How do I give visitors a Wi-Fi network of their own?

Create a guest VLAN with an address and a DHCP pool on **Network > VLANs**. Then add an SSID on **Network > WLAN** and set its **VLAN** to the guest VLAN: its devices get addresses from that VLAN, not from the LAN. To control what the guest network can reach, give the VLAN its own zone on the Zone Firewall. To make visitors sign in first, add the captive portal. See [Add a guest Wi-Fi network](@flows/add-a-guest-wi-fi-network) and [WLAN](@network/wlan#add-a-guest-ssid).

## Can the router use another Wi-Fi network as its internet link?

Yes. Set the radio's **Wireless Mode** to **station**, click **Scan** under **Access Points**, then **Connect** on the network, and enter its **WPA Shared Key**. Then choose the Wi-Fi link as **Default Route** on **Network > Network Type**, or use it in Link Backup. A radio in station mode serves no SSIDs. See [Use Wi-Fi as the internet link](@flows/use-wi-fi-as-the-internet-link).

## How do I remove a device from the Wi-Fi?

On **Status > Wi-Fi Clients**, **Kick** disconnects a device, and it can connect again at once. **Block** keeps it off until the Wi-Fi restarts, for example when the router restarts. To keep a device out for good, drop its traffic with MAC Filter, or let only known devices in with the client allow-list. See [Wi-Fi Clients](@status/wi-fi-clients) and [Block a device](@flows/block-a-device).

## Can I allow only known devices on my Wi-Fi?

Yes. On **Network > Wireless Security**, enter the MAC address of each device that may connect under **Wireless Clients** and click **Allow**. Then turn on the **Client Allow-List Mode** switch and click **Apply**. Devices that are not on the list are disconnected at once, so add your own devices first. See [Wireless Security](@network/wireless-security) and [Allow only known Wi-Fi devices](@flows/allow-only-known-wi-fi-devices).

## Why are only some channels offered on 2.4 GHz?

On the 2.4 GHz radio with **Bandwidth** 40mhz, only channels 5 to 11 are available. Wider channels are faster but meet more interference. Set **Channel** to **auto** to let the router choose. See [WLAN](@network/wlan#radios).

## Can I hide the network name?

Yes. Tick **Hidden** in the SSID's settings. The name is then hidden from scans, and devices must type the name to join. See [WLAN](@network/wlan#ssid-settings).
