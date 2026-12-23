---
title: Network
description: Ports, the local network, Wi-Fi, the cellular modem and how the router picks its internet link.
icon: Network
---

The **Network** menu sets up how the router connects: its local network (LAN) and Ethernet ports,
Wi-Fi, the cellular modem, which link carries internet traffic, and how bandwidth is shared. Its pages
appear as tabs above the page, in these groups:

| Group | Pages | Use them to |
|---|---|---|
| Local network | LAN, Ethernet, Link Aggregation, VLANs, VXLAN, Spanning Tree | Set the LAN address, decide what each port does, split the LAN into VLANs. |
| Wi-Fi | WLAN, Wireless Security | Turn on the radios, create SSIDs, detect rogue access points. |
| Cellular | Modem, Network Type | Connect with a SIM, choose the internet link and DNS servers. |
| Internet links | Link Backup, Parameter Select, Performance SLA, Load Balance, Packet Duplication, VRRP | Switch to a backup link, share traffic over several links, share a gateway with a second router. |
| Addresses and names | DHCP Server, Static DNS, Proxy ARP, Hardware NAT | Hand out addresses, answer local names, tune forwarding. |
| Bandwidth | QoS, Simple Queues | Give priority to important traffic, limit single devices. |

**Factory settings.** The LAN is `192.168.6.1/24` with the DHCP server on (1-hour lease). All five
Ethernet ports (ETH0–ETH4; marked WAN and LAN1–LAN4 on the case) are part of the LAN. Both Wi-Fi radios (2.4 GHz and 5 GHz) are off.
The internet connection is the cellular modem.

**Buttons.** Most pages have **Save** and **Refresh**. List pages have **Add**, and on each row **Mod**
(edit) and **Del** (delete), and a switch that turns the row on (**Enabled**) or off (**Disabled**).
Add and edit forms have **Save** and **Return**.

**Interface names in lists.** Some lists on these pages show the router's own short names for its
interfaces instead of the names ETH0 to ETH4. The cellular modem appears as **modem**. An
Ethernet port appears under the name shown in the **Interface Name** column of **Network > Ethernet**.
VPN tunnels appear under the router's short names for them.
