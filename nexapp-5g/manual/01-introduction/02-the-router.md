---
title: The router
description: The IRX100-5G at a glance: its ports, SIM slots, radios, reset button and what it can do.
alt: The front panel of the router, and its two antenna panels
---

The Nexapp 5G Router IRX100-5G connects a site's network to the internet over the 5G or 4G cellular network, over a wired internet link, or both. It has five Ethernet ports, two SIM slots and dual-band Wi-Fi, and adds routing, VPN, firewall and network access control.

## Ports and slots

| Item | Marked | What it is for |
|---|---|---|
| Ethernet ports | WAN, LAN1, LAN2, LAN3, LAN4 | Five ports. The web interface calls them ETH0 to ETH4: see [Port names](#port-names). Each port can be a LAN port, its own separate LAN, a VLAN port or an internet (WAN) port. You choose each port's role on [Ethernet](@network/ethernet). In the factory settings the ports are LAN ports. |
| SIM slots | SIM1, SIM2 | Two slots for the cellular connection. The modem uses SIM 1 unless you choose SIM 2 in the modem profile on [Modem](@network/modem). |
| Wi-Fi | – | Two radios, 2.4 GHz and 5 GHz, with up to 10 SSIDs in total. Both radios are off in the factory settings. See [WLAN](@network/wlan). |
| Antenna connectors | Cellular-1 to Cellular-8, WIFI-1, WIFI-2 | Eight connectors for cellular antennas and two for Wi-Fi antennas. |
| Console port | CONSOLE | For Nexapp support. It has the same shape as an Ethernet port (RJ45), but it is not a network port. See [Console port](#console-port). |
| USB port | USB | One USB port. |
| Terminal block | TX, RX, GND, A1, B1, A2, B2, A3, B3 | Ten terminals for serial devices. |
| Power | POWER | A four-pin power connector. The symbol above it shows the **+** and **–** pins. |
| Reset button | RESET | Restarts the router, or restores its factory settings. See [Reset button](#reset-button) below. |

This router has no GPS receiver. [Status > GPS](@status/gps) shows an approximate position worked out from the mobile cell the modem is connected to.

> [!IMPORTANT]
> Ask Nexapp support for the wiring before you connect anything to the terminal block. The pages for it are [Serial](@applications/serial) and [DIDO](@applications/dido).

## Port names

The names on the case and the names in the web interface are different:

| On the case | In the web interface |
|---|---|
| WAN | ETH0 |
| LAN1 | ETH1 |
| LAN2 | ETH2 |
| LAN3 | ETH3 |
| LAN4 | ETH4 |

In the factory settings the port marked WAN is a LAN port too, like the other four. To use it for an internet line, set its mode on [Ethernet](@network/ethernet).

## Console port

The console port is a direct serial connection to the router. You need it only when Nexapp support asks you to use it: support tells you how to sign in. For your own work, use the web interface or the [command line](@command-line).

1. Connect a USB-to-RJ45 console cable from a USB port of your computer to the port marked **CONSOLE**.
2. In a terminal program, open the cable's serial port with these settings: speed 115200, 8 data bits, no parity, 1 stop bit.
3. Press Enter.

Do not connect a network cable or a network device to this port.

## Case and mounting

The router is for indoor use, for example in a cabinet or a rack. You can stand it on a desk or fix it to a wall. The case is rated IP30: it keeps out objects larger than 2.5 mm, but not dust or water.

## Cellular connection

The built-in modem connects to 5G and 4G (LTE) networks. In the factory settings, the cellular modem is the router's internet connection. On [Modem](@network/modem) you set the APN, the SIM PIN, the SIM slot and the network type, and you can allow 5G standalone (SA). [Status > Modem](@status/modem) shows the SIM, the operator, the signal and the bands in use.

## Reset button

| Press | What happens |
|---|---|
| Short press, under 1 second | The router restarts. Settings are kept. |
| Hold 5 seconds or longer, then release | The router restores its factory settings and restarts. All your settings are erased. |

A press between 1 and 5 seconds does nothing: the router neither restarts nor restores the factory settings. For the full steps and what a reset erases, see [Factory settings](@introduction/factory-settings).

The button is inside the small hole marked **RESET**, next to the **POWER** connector. Press it with a thin, blunt object such as a straightened paper clip.

## Lights

Six lights are on the front of the router, left of the terminal block.

| Light | Off | On | Blinking |
|---|---|---|---|
| **SYS** | The router is off or still starting. | The router is running. | – |
| **WIFI** | Both Wi-Fi radios are turned off. | At least one Wi-Fi radio is turned on. | – |
| **SIG1**, **SIG2** | No signal. | Good signal. | Slowly: weak signal. |
| **NET1**, **NET2** | The cellular link is not in use. | Connected over 5G or 4G. | Fast: connecting. Slowly: connected over 3G or 2G. |

**SIG1** and **NET1** belong to the first modem profile (**modem**), **SIG2** and **NET2** to the second (**modem2**). Fast is about five times a second; slowly is once a second. For the exact signal values, see [Status > Modem](@status/modem).

Each Ethernet port has two lights of its own, and there is a light beside each SIM slot.

For the meaning of these lights, ask Nexapp support.

## What the router can do

| Area | Main features | Chapter |
|---|---|---|
| Local network | LAN addresses, VLANs, Wi-Fi with several SSIDs, DHCP server, link aggregation, spanning tree | [Network](@network) |
| Internet links | Cellular modem with two SIMs, Ethernet WAN ports, link backup, load balancing, performance SLA, QoS | [Network](@network) |
| IPv6 | IPv6 on the LAN and on an Ethernet WAN port | [IPv6](@ipv6) |
| Services | Connectivity checks, scheduled tasks, SNMP, SMS, e-mailed log reports, RADIUS, TACACS+ and LDAP, captive portal, DDNS, cloud and controller management | [Applications](@applications) |
| VPN | IPsec, WireGuard, OpenVPN, GRE and EoGRE tunnels, DMVPN, SD-WAN fabric, and L2TP, PPTP, SSTP and PPPoE servers | [VPN](@vpn) |
| Routing | NAT, static and policy routing, VRF, RIP, OSPF and BGP | [Forward](@forward) |
| Security | IP, MAC, domain and application filters, geo blocking, zone firewall, management access control | [Security](@security) |
| Administration | Logs, clock, accounts, certificates, network tests, packet capture, firmware upgrade and backup | [System](@system) |

## How you manage it

- **The web interface**, in a browser. See [Signing in](@getting-started/signing-in).
- **The command line**, in the web interface (the **NXP-CLI** button), or over SSH or Telnet. See [the Command line chapter](@command-line).

[Accounts and access](@introduction/accounts-and-access) explains the accounts and which of these ways are open in the factory settings.

## Related

- [Connecting the router](@getting-started/connecting-the-router): insert the SIM and connect your computer.
- [Factory settings](@introduction/factory-settings): the router's settings when new.
