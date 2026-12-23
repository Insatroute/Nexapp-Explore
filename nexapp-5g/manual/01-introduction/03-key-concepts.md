---
title: Key concepts
description: The ideas behind the router's pages: the LAN and the internet links, modem profiles, port roles, switches and Save, accounts, local and remote management, status pages and the command line.
---

A few ideas come up on almost every page of the web interface. Read this section once before you change settings. Each part links to the chapter with the details.

## The LAN and the internet links (WAN)

The router sits between two sides:

| Side | What it is | Factory setting |
|---|---|---|
| **LAN** (local network) | The network of your own devices. It joins every Ethernet port in bridge mode and every Wi-Fi network (SSID) that is not in a VLAN. Devices on it use the router as their gateway. | `192.168.6.1/24`, with the DHCP server handing out addresses |
| **Internet links (WAN)** | The links that lead to the internet: the cellular modem, an Ethernet port in a WAN mode, or a Wi-Fi radio in station mode. | The cellular modem |

The router sends internet traffic over one link: the **Default Route** on [Network Type](@network/network-type). A new internet link carries no traffic until you make it the default route, or use it with [Link Backup](@network/link-backup) (move to a backup link when the main link fails) or [Load Balance](@network/load-balance) (use several links at once).

You can also give some devices a network of their own, apart from the LAN: an Ethernet port in lan mode, or a [VLAN](@network/vlans).

See [LAN](@network/lan) and [the Network chapter](@network).

## The cellular modem and its profiles

The built-in modem connects to 5G and 4G networks. You do not set up the modem itself: you set up a **profile**. A profile holds what your mobile operator gives you for one SIM card: the APN, the login if any, the SIM PIN and the network type. Each profile is tied to one SIM slot, SIM1 or SIM2. The list holds up to 10 profiles.

- The **Auto-Dialup** switch decides whether the router uses a profile. A profile that shows **Disabled** is not used.
- The modem uses one SIM slot at a time. To change to the other SIM, turn off the switch of one profile and turn on the switch of the other.
- [Status > Modem](@status/modem) shows the result: the SIM card, the operator, the data connection and the signal.

See [Modem](@network/modem).

## Port roles: ETH0 to ETH4

The web interface calls the five Ethernet ports ETH0 to ETH4. On the case, ETH0 is marked WAN, and ETH1 to ETH4 are marked LAN1 to LAN4. Each port works in one mode, which you set on [Ethernet](@network/ethernet):

| Mode | What the port does |
|---|---|
| **bridge** | Part of the LAN. All five ports are in this mode at the factory. |
| **lan** | A separate LAN, with its own subnet and its own DHCP server. |
| **vlan** | Carries one VLAN, tagged or untagged, with its own address. |
| **wan-dhcp**, **wan-static**, **wan-pppoe** | An internet link: with an address from your provider, with a fixed address, or with a PPPoE login. |

A LAN port can also join VLANs, tagged or untagged, on [VLANs](@network/vlans).

> [!WARNING]
> Do not change the mode of the port your computer is connected to. As soon as you save, the port leaves the LAN and you lose the connection to the web interface. Connect through another LAN port first.

## Switches and Save

The settings pages all work in the same way:

- **Save** applies the page's settings and keeps them. The router keeps them after a restart. There is no separate step to save the configuration.
- **Refresh** reads the values from the router again. Changes you have not saved are lost.
- A switch shows **Enabled** (on) or **Disabled** (off). In a list, the switch on a row turns that entry on or off without deleting it.
- Many pages start with a service switch. While it shows **Disabled**, the page's settings are greyed out. Turn the switch on first, then enter the settings and click **Save**. Turning it off stops the service and keeps its settings.
- Some switches act as soon as you flip them, for example **WLAN Status** on [WLAN](@network/wlan). The section of each page says when this is so.

Only the command line has a save step of its own: see [The command line (NXP-CLI)](#the-command-line-nxp-cli) below.

See [The web interface](@getting-started/the-web-interface).

## Administrator and guest accounts

Everyone who manages the router signs in with an account. The account's level decides what that person can do:

| Level | What the account can do |
|---|---|
| **admin** | Everything: change settings, use the action buttons, manage accounts, upgrade the firmware and reset the router. |
| **guest** | Look only. Fields are greyed out, and action buttons are disabled or hidden. |

- The factory accounts are `admin` (password `admin`, which you must change at the first sign-in) and `guest` (password `guest`).
- The router holds up to 50 admin and 50 guest accounts. You choose the level when you add an account, and you cannot change it later.
- The same accounts sign in to the web interface and to the command line.
- Administrators can also sign in with accounts from a RADIUS, TACACS+ or LDAP server.

See [Accounts and access](@introduction/accounts-and-access) and [Account](@system/account).

## Local and remote management

You can manage the router from two sides, and you control each side separately on [Access Control](@security/access-control):

| Side | Covers | Factory setting |
|---|---|---|
| **Local Access Control** | The LAN. | Web interface (HTTP and HTTPS), SSH and Telnet on. |
| **Remote Access Control** | The internet side: the Ethernet WAN ports, the 5G modem and PPPoE links. | Web interface, SSH and Telnet off. The router answers ping. |

To manage a router from another place, connect to it over a VPN (see [the VPN chapter](@vpn)), or allow **WEB (HTTPS)** only from your own fixed public address. A router can also be managed centrally: it joins Nexapp's SD-WAN Lite platform through [Cloud](@applications/cloud).

> [!IMPORTANT]
> The **SSH** setting on Access Control, separate from **SSH(CLI)**, is maintenance access for Nexapp support. It is on from the LAN at the factory. Turn it off on both sides unless Nexapp support asks you to turn it on.

## Status pages and settings pages

- **Status pages** show what the router is doing now: the internet connection, the modem, Wi-Fi, the connected devices and the routes. They reload themselves every 15 seconds while the browser tab is in front, and some update their figures live. Most of them only show information. A few have action buttons, such as **Disconnect** on User Sessions or **Kick** on Wi-Fi Clients; only administrators can use those.
- **Settings pages**, in every other menu, show the values they had when you opened them. Click **Refresh** to read them again.

After you change a setting, check the result on the matching Status page, for example on [Status > Modem](@status/modem) after you set up a modem profile.

See [the Status chapter](@status).

## The command line (NXP-CLI)

The router also has a command line. Open it with the **NXP-CLI** button at the top of every page, or over SSH (port 22) or Telnet (port 23). It uses the same accounts as the web interface.

- The command line has modes. Type `enable`, then `configure terminal`, to change settings.
- A change made on the command line is not kept by itself. Type `write` to save it, or it is lost when the router restarts.

See [the Command line chapter](@command-line).

## Related

- [The router](@introduction/the-router): the ports, slots and features.
- [Factory settings](@introduction/factory-settings): the settings of a new router.
- [Quick start](@getting-started/quick-start): get a new router online.
