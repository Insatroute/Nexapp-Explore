---
title: Wireless Security
description: Detect rogue access points around the router, contain them, and allow only known Wi-Fi devices.
menu: Network > Wireless Security
---

Wireless Security scans the air for access points and sorts each one into a class. It can contain a
rogue access point: block it on your wired LAN and refuse its devices on the router's own Wi-Fi. It can
also keep unknown devices off your SSIDs.

## How access points are classed

Each access point gets the first class that matches, in this order. The **Matching Rule** column shows
why.

| Class | Meaning |
|---|---|
| authorized | On your allow-list, by BSSID, vendor prefix (OUI), or SSID with BSSID. |
| ours | One of the router's own radios. |
| rogue | It sends one of your SSIDs from a BSSID that is not yours, or its MAC (or a MAC next to it, or one with the same first five bytes) is seen on your LAN. |
| suspected | An open or WEP network with a name like yours, or an ad-hoc network. |
| neighbor | Every other access point. |

Containment never touches other people's networks: the router sends no disconnect frames and does no
jamming. A rogue access point seen on the wire is blocked on the LAN (its BSSID and the MAC addresses
seen with it). Devices that are marked unauthorized, or that are not on the client allow-list while
that mode is on, are disconnected from the router's own SSIDs and refused.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Wireless Security** | Turns detection on or off. Takes effect as soon as you choose a value: the page saves it and reloads. | A switch: **Enabled**, **Disabled**. |
| **Background Scan** | How often the router scans. A scan takes the radio off its channel for a moment, so Wi-Fi devices may see a short interruption. | Off, 5, 15, 30, 60, 120, 240, 720 or 1440 min. |
| **Containment Mode** | Manual: contain only the access points you choose. Automatic: also contain every access point classed rogue. | Manual (contain only what I choose), Automatic (contain every rogue AP). |
| **Client Allow-List Mode** | **Enabled**: only devices on the client allow-list may use the router's SSIDs. | A switch: **Enabled**, **Disabled**. |

**Apply** saves **Background Scan**, **Containment Mode** and **Client Allow-List Mode**. **Scan Now**
scans at once (it asks you to confirm). **Refresh** reloads the page.

## Panels

- **Status**: **Detection** (Running, Not running, Disabled, or Scanning), **Last Scan**,
  **Next Scan**, **Access Points Seen** and **Containment**.
- **Alerts**: new alerts. **Acknowledge Alerts** clears them.
- **Detected Access Points**: every access point seen, with **Class**, **SSID**, **BSSID**,
  **Channel / Band**, **Security**, **Signal**, **First Seen**, **Last Seen**, **Matching Rule** and
  **Containment**. **Show** filters the list by class. **Action** offers **Contain**, **Release** and
  **Authorize**. An access point not seen for 24 hours is forgotten.
- **Authorized Access Points**: your allow-list. In the **Add** row, choose the type (BSSID, OUI or
  SSID + BSSID), enter the value, and for SSID + BSSID also the SSID, then click **ADD**. A MAC address
  is written like `aa:bb:cc:dd:ee:ff`, an OUI like `aa:bb:cc`. The SSID is 1–32 printable characters,
  with no space at the start or end. **Del** removes an entry.
- **Wireless Clients**: the **Client Allow-List** (enter a **MAC Address** and click **Allow**),
  **Clients Marked as Unauthorized** (**Mark Unauthorized**), **Clients Refused Now** and
  **Clients Connected Now**.
- **Event Log (last 200)**: the latest events with **Time**, **Event** and **Detail**. Alerts and events
  are also written to the router's log: see [Local Log](@system/local-log).

## Detect and contain rogue access points

1. Go to **Network > Wireless Security**.
2. Turn on the **Wireless Security** switch. The page saves it and reloads.
3. Set **Background Scan** to `60` min and **Containment Mode** to
   **Manual (contain only what I choose)**. Click **Apply**.
4. Click **Scan Now** and confirm. While the scan runs, the page reloads by itself; wait for the list
   to fill.
5. In **Detected Access Points**, click **Authorize** on every access point of your own company, for
   example other access points that send your SSID.
6. When only real rogues remain, set **Containment Mode** to **Automatic (contain every rogue AP)** and
   click **Apply**. Or click **Contain** on single access points.

> [!WARNING]
> An access point that sends the same SSID as yours is classed rogue until you authorize it. Authorize
> all your own access points before you turn on automatic containment, or they will be blocked.

## Allow only known Wi-Fi devices

1. In **Wireless Clients**, enter the MAC address of each device that may connect, and click **Allow**.
2. Turn on the **Client Allow-List Mode** switch and click **Apply**.

> [!CAUTION]
> Devices that are not on the list are disconnected at once, including your own computer if it uses
> Wi-Fi. Add your own devices first.

## Related

- [WLAN](@network/wlan): radios and SSIDs.
- [Status > Wi-Fi Clients](@status/wi-fi-clients): connected Wi-Fi devices.
