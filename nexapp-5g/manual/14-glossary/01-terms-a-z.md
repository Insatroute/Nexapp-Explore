---
title: Terms A–Z
description: The router's menu and screen words, and the networking terms this manual uses, from 802.1X to Zone Policy.
---

| Term | What it means |
|---|---|
| 802.1X | A standard way to make a device sign in before it gets network access. The router uses it on Wi-Fi, for an SSID with **802.1X (RADIUS)** authentication, and on wired LAN ports. See [NAC Policies](@applications/nac-policies) and [WLAN](@network/wlan). |
| AAA | Authentication, authorization and accounting: who you are, what you may do, and a record of what was done. On the router, the **Applications > AAA** page lets administrators sign in with accounts on a RADIUS or TACACS+ server. See [AAA](@applications/aaa). |
| Access Control | The page that turns the router's management services (web interface, command line and ping) on or off, separately for the LAN side and the internet side. See [Access Control](@security/access-control). |
| admin | The account level with full access: settings, action buttons, accounts, firmware and reset. The factory administrator account is `admin`. See [Accounts and access](@introduction/accounts-and-access). |
| AP Isolate | A Wi-Fi radio setting that stops wireless devices from reaching each other through the router. See [WLAN](@network/wlan). |
| APN | Access Point Name: the setting from your mobile operator that a SIM needs to get data service. You enter it in the modem profile. See [Modem](@network/modem). |
| Auto-Dialup | The switch in a modem profile. **Enabled**: the router uses the profile to connect to the mobile network. **Disabled**: the profile is not used, and its settings are greyed out. See [Modem](@network/modem). |
| Band | On Wi-Fi, one of the two radios: 2.4 GHz or 5 GHz. On the cellular link, a frequency band the modem uses, for example 5G N78 or LTE B3. See [WLAN](@network/wlan) and [Status > Modem](@status/modem). |
| Band Lock | A modem profile setting that limits the modem to chosen frequency bands, written as band numbers separated by commas, for example `3,40`. Shown when **Network Type** is 4g or 5g. Empty: the modem uses all its bands. See [Modem](@network/modem). |
| BGP | Border Gateway Protocol: exchanges routes between networks, for example with a service provider, a data centre or another site. See [BGP](@forward/bgp). |
| bridge | The Ethernet port mode that makes a port part of the LAN. All five ports are in this mode at the factory. See [Ethernet](@network/ethernet). |
| BSSID | The hardware address of one access point radio. It tells apart access points that send the same SSID. See [WLAN](@network/wlan). |
| CA certificate | The certificate of the authority that signed other certificates. The router uses one to trust a server, such as an LDAP directory, or to accept client certificates for 802.1X. See [Certificates](@system/certificates). |
| Captive Portal | A login page that new devices on chosen networks must pass before they reach the internet. The router checks the sign-ins with RADIUS, LDAP or one local user. See [Captive Portal](@applications/captive-portal). |
| Carrier aggregation | The modem combining several bands at once. **Status > Modem** shows it as **Active** or **Inactive**. See [Status > Modem](@status/modem). |
| CHAP, PAP | Two ways for the router to send a user name and password to the mobile operator. Set them with **Authentication** in the modem profile, only if your operator uses a login. See [Modem](@network/modem). |
| Client allow-list | A list of Wi-Fi devices, by MAC address, that may use the router's SSIDs. While **Client Allow-List Mode** is on, every other device is refused. See [Wireless Security](@network/wireless-security). |
| Cloud | The **Applications > Cloud** page, which connects the router to a cloud management service such as Nexapp's SD-WAN Lite. See [Cloud](@applications/cloud). |
| CoA | Change of Authorization: a request from a RADIUS server that changes a session already running on the router, for example its time limit or speed. See [Dynamic Authorization (CoA)](@applications/dynamic-authorization). |
| Containment | What Wireless Security does to a rogue access point: it blocks it on the wired LAN and refuses its devices on the router's own Wi-Fi. It never touches other people's networks. See [Wireless Security](@network/wireless-security). |
| DDNS | Dynamic DNS: keeps a host name pointing at the router's current address, which can change when the cellular link reconnects. You need an account with a DDNS provider. See [DDNS](@applications/ddns). |
| Default Route | The link that carries all internet traffic, chosen on **Network > Network Type**. At the factory it is the cellular modem (**modem**). See [Network Type](@network/network-type). |
| DHCP | The way devices get an address, a gateway and DNS servers automatically. The router's DHCP server is on at the factory, with a lease of one hour. See [DHCP Server](@network/dhcp-server). |
| DHCP relay | The router passes the DHCP requests of devices to another DHCP server, instead of answering them itself. See [DHCP Server](@network/dhcp-server). |
| DHCP Snooping | Drops DHCP server replies that arrive on an untrusted port, so that a rogue DHCP server cannot hand out addresses. See [DHCP Snooping](@security/dhcp-snooping). |
| DHCPv6 | DHCP for IPv6: the service that tells devices on the LAN how to get an IPv6 address. See [IPv6 LAN](@ipv6/lan). |
| Disconnect-Request | A request from a RADIUS server that logs a user out of the router. See [Dynamic Authorization (CoA)](@applications/dynamic-authorization). |
| DMVPN | Dynamic Multipoint VPN: links many branch routers (spokes) to a central hub, and lets spokes reach each other directly. The router joins as a spoke. See [DMVPN](@vpn/dmvpn). |
| DMZ | On the NAT page, a DMZ host is one device on the LAN that receives all the incoming traffic of an interface. DMZ is also one of the firewall zones an Ethernet port can be given. See [NAT](@forward/nat). |
| DNAT | Destination NAT, or port forwarding: a NAT rule that lets the internet reach a device on the LAN on a chosen port. See [NAT](@forward/nat). |
| DNS | The system that turns names such as `www.example.com` into addresses. Devices on the LAN use the router as their DNS server; the router's own DNS servers are set on **Network > Network Type**. See [Network Type](@network/network-type) and [Static DNS](@network/static-dns). |
| EAP-TLS | An 802.1X sign-in with a client certificate instead of a password. See [NAC Policies](@applications/nac-policies). |
| Enabled, Disabled | The two states of a switch: on and off. A switch on a list row turns that entry on or off without deleting it. A service switch that shows **Disabled** greys out the page's settings. See [The web interface](@getting-started/the-web-interface). |
| EoGRE | Ethernet over GRE: a tunnel that carries whole Ethernet frames, so that devices at two sites are on the same layer-2 network. See [EoGRE](@vpn/eogre). |
| Factory reset | Puts the router back to its factory settings. It erases every setting, including the accounts and the uploaded certificates. See [Factory settings](@introduction/factory-settings). |
| FAS | Portal security for an external portal: it protects the moment when your portal tells the router that a user may connect. You choose **Off** or one of four levels, and set a **FAS key** that must be the same on the router and on the portal server. See [Captive Portal](@applications/captive-portal). |
| Firmware | The router's software. Nexapp supplies it as a file that ends in `.orx`, which you install on **System > Files**. See [Files](@system/files). |
| GPS | Satellite positioning. This router has no GPS receiver: **Status > GPS** shows an approximate position, worked out from the mobile cell the modem is connected to. See [Status > GPS](@status/gps). |
| GRE, IPIP | Two kinds of plain point-to-point tunnel between routers. They do not encrypt: to protect one, run it through an IPsec tunnel. See [Tunnel](@vpn/tunnel). |
| Group ID | On **Applications > Cloud**, your group on the cloud service. To join SD-WAN Lite, enter your organization's Org ID, and its Enrolment Secret in **Secret**. See [Cloud](@applications/cloud). |
| guest | The account level that can look but not change: fields are greyed out, and action buttons are disabled or hidden. The factory guest account is `guest`, with the password `guest`. See [Accounts and access](@introduction/accounts-and-access). |
| Hardware NAT | Forwards established connections in the router's switch hardware instead of its processor, for high throughput. Accelerated traffic does not pass the firewall, QoS or packet capture after its first packets. See [Hardware NAT](@network/hardware-nat). |
| ICCID, IMSI | The SIM card's serial number (ICCID) and the subscriber identity stored on the SIM (IMSI). See [Status > Modem](@status/modem). |
| ICMP Check | A rule that pings a destination at a fixed interval and, when it stops answering, resets the cellular modem, restarts the router or runs commands. See [ICMP Check](@applications/icmp-check). |
| Idle Timeout | The minutes without traffic after which a captive portal user is logged out. 600 by default. See [Portal Timeouts](@system/portal-timeouts). |
| IKE | The key exchange that sets up an IPsec tunnel (Phase 1), in version IKEv1 or IKEv2. See [IPSec](@vpn/ipsec). |
| IMEI | The modem's serial number. See [Status > Modem](@status/modem). |
| Interface Name | The router's own name for a link in its lists. The cellular modem appears as **modem**. An Ethernet port in a WAN mode appears under the name in the **Interface Name** column of **Network > Ethernet**. For a modem profile, it is the name you give the profile. See [Ethernet](@network/ethernet). |
| IPsec | A standard for encrypted tunnels between sites. Both ends must use the same key, the same algorithms and matching networks. See [IPSec](@vpn/ipsec). |
| L2TP | A VPN protocol. The router can dial out to an L2TP server, or run one for remote users. See [VPDN](@vpn/vpdn) and [L2tpServer](@vpn/l2tp-server). |
| LAN | The router's local network: every Ethernet port in bridge mode and every SSID that is not in a VLAN. The router's LAN address is `192.168.6.1/24` at the factory. See [LAN](@network/lan). |
| LDAP | A directory protocol, used for example by Active Directory. The router can check administrator and captive portal sign-ins against an LDAP directory. See [LDAP](@applications/ldap). |
| Lease | How long a device keeps an address from the DHCP server before it must renew it. One hour at the factory. See [DHCP Server](@network/dhcp-server). |
| Link Aggregation | Joins two or more LAN ports into one link to a switch or server, for more bandwidth and a backup path. In the 802.3ad (LACP) mode, the other device must run LACP on the same ports. See [Link Aggregation](@network/link-aggregation). |
| Link Backup | Moves internet traffic to a backup link when the main link fails, for example from an Ethernet line to 5G, and back when it works again. See [Link Backup](@network/link-backup). |
| Load Balance | Spreads internet traffic over several links at once, and gives each link a share. See [Load Balance](@network/load-balance). |
| Local Access Control, Remote Access Control | The two halves of the Access Control page: management from the LAN side, and management from the internet side. See [Access Control](@security/access-control). |
| MAC address | The hardware address of a network device, written like `aa:bb:cc:dd:ee:ff`. It stays the same when the device's IP address changes. See [MAC Filter](@security/mac-filter). |
| MAC authentication | With RADIUS, the captive portal also checks devices that have not signed in by their MAC address, so that a registered device gets in without the login page. See [Captive Portal](@applications/captive-portal). |
| MASQ | Masquerading: hides the addresses of traffic that leaves through an interface behind that interface's own address. At the factory the cellular modem is in the MASQ list, so the LAN reaches the internet over the cellular link without a rule. An Ethernet port used as the internet link needs its own MASQ rule. See [NAT](@forward/nat). |
| Message-Authenticator | A RADIUS attribute that signs a message. The router signs its RADIUS requests with one; set your server to sign its replies. See [AAA](@applications/aaa). |
| Modem profile | The settings for one SIM card: the APN, the login, the PIN, the network type and the SIM slot. The list holds up to 10 profiles. See [Modem](@network/modem). |
| MTU | The largest packet a link sends. See [Ethernet](@network/ethernet) and [Modem](@network/modem). |
| NAC | Network access control. On the router: 802.1X on chosen LAN ports, so that a device gets no network access until it signs in. See [NAC Policies](@applications/nac-policies). |
| NAS-Identifier | The name the router gives itself in its RADIUS accounting messages. When the field is empty, none is sent and the server knows the router by its address. See [RADIUS Accounting](@applications/radius-accounting). |
| NAT | Network address translation: maps addresses and ports between the router's networks. See [NAT](@forward/nat). |
| Network Type | Two things. In a modem profile, the mobile network type the modem may use: auto, 2g, 3g, 4g or 5g. As a page, **Network > Network Type** sets the Default Route and the DNS servers. See [Modem](@network/modem) and [Network Type](@network/network-type). |
| NSA, SA | 5G non-standalone (NSA), where 5G works together with 4G, and 5G standalone (SA). The modem uses NSA only, unless **Support SA** is ON in the modem profile. See [Modem](@network/modem). |
| NTP | Network time: the router takes its time from internet time servers. See [Clock](@system/clock). |
| NXP-CLI | The button at the top of every page that opens the router's command line in a console window over the page. See [Opening the command line](@command-line/opening-the-command-line). |
| OpenVPN | A VPN. The router runs one OpenVPN connection: as a client, a server or one end of a point-to-point link. See [OpenVPN](@vpn/openvpn). |
| OSPF | Open Shortest Path First: a routing protocol that learns and shares routes with other routers, and reacts quickly to changes. See [OSPF](@forward/ospf). |
| PEAP-MSCHAPv2 | An 802.1X sign-in with a user name and password. See [NAC Policies](@applications/nac-policies). |
| Performance SLA | Measures the latency, jitter and packet loss of each link, and sends chosen traffic over the link you choose or the one that best meets your targets. See [Performance SLA](@network/performance-sla). |
| PIN | The code that unlocks a SIM card. Enter it in the modem profile if the SIM is locked with one. A wrong PIN entered several times can block the SIM. See [Modem](@network/modem). |
| PMF (802.11w) | Protected management frames, a Wi-Fi security feature. WPA3 always requires it. See [WLAN](@network/wlan). |
| PPPoE | A way to sign in to an internet line with a user name and password. A port in **wan-pppoe** mode uses it, and the router can also be a PPPoE server. See [Ethernet](@network/ethernet) and [PPPoE Server](@vpn/pppoe-server). |
| PPTP | A VPN protocol for remote users who dial in. See [PptpServer](@vpn/pptp-server). |
| Pre-shared key | A password both sides know in advance. On Wi-Fi, the one password everyone uses (**WPA Shared Key**); on IPsec, the key both ends share. See [WLAN](@network/wlan) and [IPSec](@vpn/ipsec). |
| Privileged mode, configuration mode | Two modes of the command line. Privileged mode, with a prompt ending in `#`, is reached with `enable`. Configuration mode, `IRX100-5G(config)#`, is reached from there with `configure terminal`. See [Modes and saving](@command-line/modes-and-saving). |
| PUK | PIN Unblocking Key: the code from your mobile operator that unblocks a SIM card after the PIN was entered wrongly too many times. If your SIM is blocked, contact your operator. To avoid a block, see the PIN warning on [Modem](@network/modem#connect-to-the-internet-with-a-sim). |
| QoS | Quality of service: shares a link's bandwidth between traffic classes, so that important traffic such as voice goes first. While QoS is active, hardware NAT is off. See [QoS](@network/qos). |
| RADIUS | A protocol for central sign-in and accounting. The router can use a RADIUS server for administrator sign-in, the captive portal, 802.1X on Wi-Fi and LAN ports, and accounting. See [AAA](@applications/aaa). |
| RADIUS Accounting | Tells your accounting server when a user session starts, how it is going, and when it ends. See [RADIUS Accounting](@applications/radius-accounting). |
| Reply-Message | The RADIUS attribute that gives a server account the admin or guest level: `admin` for full access, `guest` for read-only access. See [AAA](@applications/aaa). |
| Reset button | Restarts the router with a press under 1 second, or restores the factory settings when held for 5 seconds or longer. See [The router](@introduction/the-router#reset-button). |
| Rogue access point | An access point that sends one of your SSIDs from a BSSID that is not yours, or that is seen on your wired LAN. See [Wireless Security](@network/wireless-security). |
| RSRP, RSRQ, SINR | Signal values of the cellular link: its strength (RSRP), its quality (RSRQ), and how clean it is (SINR). Each has a badge: Excellent, Good, Fair or Poor. See [Status > Modem](@status/modem). |
| Running configuration, startup configuration | On the command line: the configuration the router uses now, and the saved one it loads when it starts. `write` saves the running configuration. See [Modes and saving](@command-line/modes-and-saving). |
| Save | The button that applies a page's settings and keeps them, also after a restart. There is no separate step to save the configuration. See [The web interface](@getting-started/the-web-interface). |
| SD Controller | The **Applications > SD Controller** page, which registers the router with Nexapp's SD controller for central management. On a new router it is filled in and on. See [SD Controller](@applications/sd-controller). |
| SD-WAN Fabric | Joins the router to an SD-WAN hub as a spoke, with one IPsec tunnel to the hub for each WAN link you choose. See [SD-WAN Fabric](@vpn/sd-wan-fabric). |
| SD-WAN Lite | Nexapp's cloud management platform. A router joins it through **Applications > Cloud**. See [Connect to SD-WAN Lite](@flows/connect-to-sd-wan-lite). |
| Session Timeout | How long a captive portal sign-in lasts: 60 minutes by default, and `0` means no limit. See [Portal Timeouts](@system/portal-timeouts). |
| SIM slot | One of the two slots for a SIM card, SIM 1 and SIM 2. The modem uses one slot at a time, and each modem profile is tied to one slot. See [Modem](@network/modem). |
| SNAT | Source NAT: a NAT rule that changes the source address of traffic as it leaves the router. See [NAT](@forward/nat). |
| SNMP | Lets a network management system read the router's status. The router answers SNMPv1, SNMPv2c and SNMPv3, and can send traps to one management station. See [SNMP](@applications/snmp). |
| Spanning Tree | Finds loops in the LAN, for example two cables to the same switch, and blocks one path so that traffic does not circle. See [Spanning Tree](@network/spanning-tree). |
| SSH, SSH(CLI) | On Access Control, **SSH(CLI)** is the router's command line over SSH, on port 22. **SSH** is maintenance access for Nexapp support: keep it off. See [Access Control](@security/access-control). |
| SSID | The name of a Wi-Fi network. The router serves up to 10 SSIDs in total. See [WLAN](@network/wlan). |
| SSTP | A VPN that runs inside a TLS connection, like a secure web page, so it passes most firewalls. See [SSTP Server](@vpn/sstp-server). |
| Static lease | A fixed address the DHCP server always gives to one device, identified by its MAC address. See [DHCP Server](@network/dhcp-server#fixed-addresses-static-leases). |
| Station mode | A Wi-Fi radio mode that connects the router to another Wi-Fi network as an internet link. A radio in station mode serves no SSIDs. See [WLAN](@network/wlan). |
| TACACS+ | A protocol for central administrator sign-in. The server gives each account full or read-only access. See [AAA](@applications/aaa). |
| Tagged, untagged | How a port carries a VLAN. Tagged frames carry the VLAN tag, for a link to a switch that expects it. Untagged frames carry none, for a computer or any device without VLAN support. See [VLANs](@network/vlans). |
| VLAN | A separate network that shares the router's ports with the LAN. A VLAN you create takes an ID from 2 to 4089, and the router holds up to 14. See [VLANs](@network/vlans). |
| VPDN | The page where the router dials out, as a VPN client, to an L2TP, PPTP or SSTP server. See [VPDN](@vpn/vpdn). |
| VRF | Virtual routing and forwarding: a separate routing table, so that networks on the same router stay apart. See [VRF](@forward/vrf). |
| VRRP | Lets two or more routers share one gateway address. One router, the master, holds it; when it fails, a backup router takes it over. See [VRRP](@network/vrrp). |
| VXLAN | A tunnel that carries Ethernet frames inside UDP packets to another router, for example to extend the LAN. See [VXLAN](@network/vxlan). |
| Walled Garden | The addresses devices can reach before they sign in to the captive portal, for example your portal or a payment page. Up to 64 entries. See [Captive Portal](@applications/captive-portal#walled-garden). |
| WAN | The internet side of the router: the cellular modem, an Ethernet port in a WAN mode (**wan-dhcp**, **wan-static** or **wan-pppoe**), or a Wi-Fi radio in station mode. See [Ethernet](@network/ethernet). |
| WireGuard | A fast, simple VPN. The router has one WireGuard interface with up to 8 peers, and carries IPv4 only. See [WireGuard](@vpn/wireguard). |
| Wireless Security | Scans for access points around the router, sorts them into classes, contains rogue ones, and can let only known devices onto your SSIDs. See [Wireless Security](@network/wireless-security). |
| WPA2, WPA3 | Wi-Fi security standards. **wpa2/wpa3** lets new devices use WPA3 and older ones WPA2. See [WLAN](@network/wlan). |
| Zone | A named group of interfaces, such as LAN, GUEST, IOT or WAN, for the zone firewall. An interface belongs to one zone only. See [Zone Firewall](@security/zone-firewall). |
| Zone Firewall | Groups the router's interfaces into zones and controls the traffic between them and to the router. It checks IPv4 only, and a new router has no zones. See [Zone Firewall](@security/zone-firewall). |
| Zone Policy | What happens to traffic from one zone to another when no rule matches: accept, drop or reject. See [Zone Firewall](@security/zone-firewall). |
