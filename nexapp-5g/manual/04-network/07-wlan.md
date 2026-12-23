---
title: WLAN
description: Turn on the 2.4 GHz and 5 GHz radios, set their channel, and create and secure the Wi-Fi networks (SSIDs).
menu: Network > WLAN
---

The router has two Wi-Fi radios, 2.4 GHz and 5 GHz. Both are off at the factory. Each radio works as
an access point that serves Wi-Fi networks (SSIDs), or as a station that connects the router to
another Wi-Fi network as an internet link.

The page has three parts: the radio controls at the top, the **Radios** settings, and the **SSIDs**
list.

## Radio controls

| Setting | What it does | Values |
|---|---|---|
| **WLAN Status** | Turns the selected radio on or off. Takes effect as soon as you flip it. While the radio is off, its settings are greyed out. | A switch: **Enabled**, **Disabled**. |
| **Band** | Chooses which radio the page shows. The screen adds the radio's internal name in brackets. | 2.4 GHz, 5 GHz. |

Each radio has its own settings. Choose the **Band** first, then change the settings of that radio.

## Radios

| Setting | What it does | Values |
|---|---|---|
| **Wireless Mode** | ap: the radio serves the SSIDs below. station: the radio connects to another Wi-Fi network as an internet link. | ap (factory setting), station. |
| **Channel** | The radio channel. auto lets the router choose. | auto, or a channel the radio supports. |
| **Network Mode** | The Wi-Fi standards the radio uses. | 2.4 GHz: bgn, bg, gn, an, a, b, g, n. 5 GHz: ax. |
| **Bandwidth** | The channel width. Wider is faster but meets more interference. | 20mhz, 40mhz, and on 5 GHz also 80mhz. b, g and bg use 20mhz. If none is chosen, 20mhz is used. |
| **AP Isolate** | Stops wireless devices from reaching each other through the router. | Enable, Disable. |

On 2.4 GHz with **Bandwidth** 40mhz, only channels 5 to 11 are available.

In station mode, **Channel**, **Network Mode**, **Bandwidth** and **AP Isolate** are hidden, and the
page shows these instead:

| Setting | What it does | Values |
|---|---|---|
| **SSID** | The Wi-Fi network to join. | Up to 32 characters, not `! ? " \|`. Required. |
| **BSSID** | The access point to join, when several send the same SSID. | A MAC address such as `00:1A:4D:34:B1:8E`. Optional. |
| **Access Points** | Click **Scan** to list nearby networks with their channel, SSID, BSSID, quality, mode and encryption. Networks whose name uses characters other than plain ASCII are not listed. **Connect** fills in the SSID, BSSID and security of a network and empties **WPA Shared Key**. | |
| **Security Mode** | The security of the network you join. | disable, wpa, wpa2, wpa3, wpa2/wpa3. |
| **Algorithms** | The encryption. | aes. |
| **PMF (802.11w)** | Protected management frames. Shown when **Security Mode** is wpa2. WPA3 always requires PMF; wpa2/wpa3 offers it so that older WPA2 devices still connect. | optional (default), required, disable. |
| **WPA Shared Key** | The network's password. | 8–63 characters. Required unless **Security Mode** is disable. |
| **WPA Renewal Interval** | How often the encryption key is renewed. | 120–86400 s. Default 3600. Required unless **Security Mode** is disable. |

The 5 GHz page also has an **Authentication Mode** section (**Authentication Enabled**, **Username**,
**Password**). Leave it as it is unless Nexapp support asks you to change it.

**Save** applies the radio settings. **Refresh** reloads the page.

## SSIDs

The **SSIDs** list shows every Wi-Fi network the radios serve.

| Column | Shows |
|---|---|
| **#** | The SSID's number. |
| **SSID** | The network name. |
| **Radio** | 2.4G, 5G, or both. |
| **Security Mode** | The security, or Open. |
| **VLAN** | LAN, or the VLAN the SSID's devices join (VLAN n). |
| **Hidden** | Whether the name is hidden from scans. |
| **On** | Whether the SSID is on. |
| **Operation** | **Mod** edits the SSID. **Del** deletes an extra SSID. |

- Each radio has a main SSID. It is on while its radio is on, and it cannot be deleted: the **Enable**
  box of the SSID settings applies to extra SSIDs only.
- **2.4G radio off** and **5G radio off** turn a radio off. Every SSID on it stops.
- The counter shows how many SSIDs are used. The router serves up to 10 SSIDs in total; an SSID on
  both radios counts as 2.
- **Add SSID** creates an SSID.

> [!NOTE]
> After you add SSIDs, a notice may ask you to restart the router to apply the new SSID slots. Restart
> it from [Files](@system/files).

## SSID settings

Click **Add SSID**, or **Mod** on a row.

| Setting | What it does | Values |
|---|---|---|
| **SSID** | The network name devices see. It must be unique on its radio. | 1–32 characters, not `! ? " \|`. Required. |
| **Radio** | The radio or radios that send the SSID. Fixed once the SSID exists. | 2.4G, 5G, both. |
| **Security Mode** | disable leaves the network open. wpa2/wpa3 lets new devices use WPA3 and older ones WPA2. wpa is offered on a radio's main SSID only. | disable (default for a new SSID), wpa, wpa2, wpa3, wpa2/wpa3. |
| **Authentication** | Pre-shared key: everyone uses the same password. 802.1X (RADIUS): each user signs in with their own account, checked by a RADIUS server. For wpa2, wpa3 and wpa2/wpa3. | Pre-shared key (default), 802.1X (RADIUS). |
| **PMF (802.11w)** | Protected management frames. Shown for wpa2 with Pre-shared key. | optional (default), required, disable. |
| **WPA Shared Key** | The password, with Pre-shared key. | 8–63 characters, no spaces and not `! ? " \|`. Required. |
| **Radius Server** | The RADIUS server, with 802.1X. | An IP address or host name, 1–63 characters. Required. |
| **Radius Secret** | The secret shared with the RADIUS server. | Up to 64 characters, no spaces, `;` or `! ? " \|`. Required. |
| **Radius Port** | The RADIUS server's port. | 1–65535. Default 1812. |
| **Hidden** | Hides the name from scans. Devices must type the name to join. | Tick box. |
| **VLAN** | The network the SSID's devices join. With a VLAN, they get that VLAN's DHCP addresses. | LAN (default), or a VLAN from [VLANs](@network/vlans). |
| **Enable** | Turns the SSID on. | Tick box. On by default. |

For an open SSID or one with a pre-shared key, the form shows a QR code. Scan it with a phone to join
the network.

A new SSID is not saved when its radio is in station mode, when the radio has no free SSID slot, or when
the 10 SSIDs are used. **Save** stores the SSID; **Return** goes back to the list without saving.

## Turn on Wi-Fi

1. Go to **Network > WLAN** and choose **Band** **2.4 GHz**.
2. Turn on the **WLAN Status** switch.
3. Set **Wireless Mode** to **ap**, **Channel** to **auto**, **Network Mode** to **bgn** and
   **Bandwidth** to **20mhz**. Click **Save**.
4. In **SSIDs**, click **Mod** on the main SSID of the 2.4 GHz radio.
5. Enter the **SSID**, for example `Office`.
6. Set **Security Mode** to **wpa2/wpa3** and **Authentication** to **Pre-shared key**, and enter a
   **WPA Shared Key** of 8 to 63 characters.
7. Click **Save**.
8. Repeat for the 5 GHz radio: choose **Band** **5 GHz**, turn on **WLAN Status**, set **Network Mode** to
   **ax** and **Bandwidth** to **80mhz**, and set up its main SSID. You can give it the same name.

## Add a guest SSID

1. Create a guest VLAN with an address and a DHCP pool on [VLANs](@network/vlans).
2. On **Network > WLAN**, click **Add SSID**.
3. Enter the **SSID**, for example `Guest`, and set **Radio** to **both**.
4. Set **Security Mode** to **wpa2/wpa3**, **Authentication** to **Pre-shared key**, and enter a
   **WPA Shared Key**.
5. Set **VLAN** to the guest VLAN.
6. Click **Save**. If a notice asks for a restart, restart the router.

## Sign users in with RADIUS (WPA2-Enterprise)

1. Click **Mod** on the SSID, or **Add SSID**.
2. Set **Security Mode** to **wpa2** (or **wpa2/wpa3**) and **Authentication** to
   **802.1X (RADIUS)**.
3. Enter the **Radius Server**, for example `10.1.1.20`, the **Radius Secret**, and **Radius Port**
   `1812`.
4. Click **Save**.
5. On the RADIUS server, add the router's address as a client with the same secret.

## Use Wi-Fi as the internet link

1. Choose the **Band** of the radio that will connect, and turn on the **WLAN Status** switch.
2. Set **Wireless Mode** to **station**.
3. Under **Access Points**, click **Scan**, then **Connect** on the network you want.
4. Enter the **WPA Shared Key** and click **Save**.
5. Choose the Wi-Fi link as **Default Route** on [Network Type](@network/network-type), or use it in
   [Link Backup](@network/link-backup). In those lists the 2.4 GHz link comes before the 5 GHz link.

> [!NOTE]
> A scan can interrupt Wi-Fi devices for a moment. A radio in station mode serves no SSIDs.

## Related

- [Wireless Security](@network/wireless-security): detect rogue access points.
- [VLANs](@network/vlans): networks for SSIDs.
- [Status > WLAN](@status/wlan) and [Status > Wi-Fi Clients](@status/wi-fi-clients): the radios and the connected devices.
