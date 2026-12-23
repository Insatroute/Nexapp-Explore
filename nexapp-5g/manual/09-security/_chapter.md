---
title: Security
description: Filter traffic, control who can manage the router, separate networks into zones and stop rogue DHCP servers.
icon: Shield
---

The **Security** menu holds the router's firewall pages. Each page does one job. Use this table to find the page for yours.

| To do this | Use |
|---|---|
| Accept or drop IPv4 traffic by protocol, address and port | [IP Filter](@security/ip-filter) |
| Accept or drop IPv6 traffic, or open an IPv6 server to the internet | [IPv6 Filter](@security/ipv6-filter) |
| Accept or drop traffic from single devices by MAC address | [MAC Filter](@security/mac-filter) |
| Allow or block websites by a word in the domain name | [Domain Filter](@security/domain-filter) |
| Block applications such as video streaming or file sharing | [Application Filter](@security/application-filter) |
| Allow or block new incoming connections by country | [GEO Blocking](@security/geo-blocking) |
| Separate networks (LAN, guest Wi-Fi, IoT) and control the traffic between them, with time schedules and rules for logged-in users | [Zone Firewall](@security/zone-firewall) |
| Turn the router's management services (web, command line, ping) on or off, from the internet side and from the LAN side | [Access Control](@security/access-control) |
| Keep named lists of addresses and accept or drop them before the IP, MAC and Domain filters | [Address Lists](@security/address-lists) |
| Drop traffic very early, before the router tracks connections (advanced) | [Raw Rules](@security/raw-rules) |
| Mark or change packets for policy routing or QoS (advanced) | [Mangle Rules](@security/mangle-rules) |
| Drop traffic that goes over a set rate | [Rate Limits](@security/rate-limits) |
| Stop rogue DHCP servers on the Wi-Fi and LAN ports | [DHCP Snooping](@security/dhcp-snooping) |

Only an administrator account can change these settings. Other accounts see the pages with their controls greyed out.

> [!WARNING]
> Many of these pages can block your own access to the router. Change one thing at a time, and check that you can still open the web interface before you make the next change. If you lose access, see [Cannot reach the router](@troubleshooting/cannot-reach-the-router).
