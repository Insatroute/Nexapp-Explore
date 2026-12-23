---
title: DHCP Snooping
description: Stop rogue DHCP servers on the Wi-Fi or on LAN ports from handing out addresses.
menu: Security > DHCP Snooping
---

A rogue DHCP server is a device on your network that hands out addresses it should not, for example a home router plugged into a LAN port, or a misconfigured device on the Wi-Fi. Its clients then get wrong addresses and lose their connection. DHCP Snooping stops this: the router drops DHCP server replies (IPv4 and IPv6) that arrive on an untrusted port.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **DHCP Snooping** | Turns DHCP snooping on or off. | A switch: **Enabled**, **Disabled** (default). |
| One row per LAN port and per SSID | Whether DHCP server replies are accepted on that port or SSID. **Trusted**: accepted. **Untrusted**: dropped. | **Trusted**, **Untrusted**. The LAN ports are **Trusted** by default; the Wi-Fi rows are **Untrusted** by default. |

The page has a row for each LAN port and for each Wi-Fi SSID of the router. It names the rows with the router's own short codes, not with the port names or the SSIDs. The rows always come in this order:

1. The LAN ports, in port order. The code of a port's row ends in the port's number, the same number as in the port names ETH0, ETH1 and so on, on [Ethernet](@network/ethernet). LAN ports that are set to WAN mode are not listed.
2. The 2.4 GHz SSIDs. The first of these rows is the main SSID of the 2.4 GHz radio; the radio's other SSIDs follow.
3. The 5 GHz SSIDs. The first of these rows is the main SSID of the 5 GHz radio; the radio's other SSIDs follow. Their codes have one letter more than the codes of the 2.4 GHz rows.

The page lists the SSIDs that the router has set up when you open it. After you add an SSID or turn on a radio, open the page again to see its row.

Click **Save** to apply the settings, or **Refresh** to reload the page. Saving with the switch at **Disabled** also clears the port settings: when you enable DHCP Snooping again, every row starts from its default.

> [!IMPORTANT]
> Keep the port that leads to your real DHCP server **Trusted**. The router's own DHCP server is not affected by these settings.

## What DHCP Snooping cannot do

Traffic between two LAN ports is switched in hardware and does not pass the filter. A rogue DHCP server on one LAN port can still reach devices on the other LAN ports. Marking a LAN port **Untrusted** protects the Wi-Fi clients from it, not the devices on the other LAN ports.

## Stop rogue DHCP servers on the Wi-Fi

1. Go to **Security > DHCP Snooping**.
2. Turn on the **DHCP Snooping** switch.
3. Check that the Wi-Fi rows are set to **Untrusted**. On a new router they are; the LAN rows are **Trusted**.
4. Set any LAN port where you do not expect a DHCP server to **Untrusted** as well.
5. Click **Save**.

## Related

- [DHCP Server](@network/dhcp-server): the router's own DHCP server.
- [Ethernet](@network/ethernet): set a port to LAN or WAN mode.
- [WLAN](@network/wlan): the Wi-Fi settings.
