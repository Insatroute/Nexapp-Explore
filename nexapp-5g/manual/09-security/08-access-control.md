---
title: Access Control
description: Turn the router's management services on or off, separately for the internet side and the LAN side.
menu: Security > Access Control
---

Access Control decides which management services answer on the router: the web interface, the command line and ping. You set them separately for two sides:

- **Remote Access Control**: the internet side. This covers the Ethernet WAN ports, the 5G modem (SIM 1 and SIM 2) and PPPoE links, for IPv4 and IPv6. It does not cover connections that arrive through a WireGuard, OpenVPN or L2TP tunnel: the services stay reachable through the tunnel.
- **Local Access Control**: the LAN side.

> [!CAUTION]
> **Turning a local service off can lock you out of the router.** If you turn off the service you use to manage the router, for example **WEB (HTTPS)** under **Local Access Control**, you can lose access from the LAN as soon as you click **Save**. If you set all five local services to **Off**, the router shows a warning, but **Save** still applies the settings. Always keep at least the web service you use now **On** under **Local Access Control**. If you lose access, see [Cannot reach the router](@troubleshooting/cannot-reach-the-router).

## Settings

Each setting is **On** or **Off**. The last two columns show the factory setting under each heading.

| Setting | What it does | Factory setting, Remote Access Control | Factory setting, Local Access Control |
|---|---|---|---|
| **SSH** | Maintenance access for Nexapp support. Keep it **Off**, on the internet side above all. Turn it on only when Nexapp support asks you to, and off again afterwards. | **Off** | **On** |
| **SSH(CLI)** | The router's command line over SSH, on port 22. See [Opening the command line](@command-line/opening-the-command-line). | **Off** | **On** |
| **TELNET** | The router's command line over Telnet, on port 23. Telnet sends everything, passwords included, unencrypted. | **Off** | **On** |
| **WEB (HTTP)** | The web interface over HTTP, on the router's web port. HTTP is not encrypted. | **Off** | **On** |
| **WEB (HTTPS)** | The web interface over HTTPS, on the router's HTTPS port: 443 unless you changed **Port Https** on [System > Account](@system/account). | **Off** | **On** |
| **Ping Response** | Whether the router answers ping on the internet side. Shown only under **Remote Access Control**. | **On** | — |

> [!IMPORTANT]
> At the factory, every service under **Local Access Control** is **On**, including **SSH** and **TELNET**. Turn off the ones you do not use, as in **Recommended settings** below.

Click **Save** to apply the settings, or **Refresh** to reload the page and discard changes you have not saved.

## Recommended settings

| Service | Remote (internet side) | Local (LAN side) |
|---|---|---|
| **SSH** | **Off** | **Off** |
| **SSH(CLI)** | **Off** | **On** if you use the command line, otherwise **Off** |
| **TELNET** | **Off** | **Off** |
| **WEB (HTTP)** | **Off** | Your choice |
| **WEB (HTTPS)** | **Off**, or **On** only together with a limit to known addresses (see below) | **On** |
| **Ping Response** | Your choice | — |

> [!WARNING]
> Keep web access from the internet **Off**. If you must manage the router over the internet, prefer to connect to it over a VPN (see [the VPN chapter](@vpn)), or allow **WEB (HTTPS)** only from your own fixed public address, as in the task below. Never turn on **WEB (HTTP)** or **TELNET** on the internet side: they send your password unencrypted.

## Manage the router from the LAN only

1. Go to **Security > Access Control**.
2. Under **Remote Access Control**, set **SSH**, **SSH(CLI)**, **TELNET**, **WEB (HTTP)** and **WEB (HTTPS)** to **Off**.
3. Under **Local Access Control**, set **WEB (HTTPS)**, **WEB (HTTP)** or both to **On**. Keep on the one you are using now.
4. Click **Save**.
5. Reload the page to check that you still have access.

## Allow web management from one outside address only

This example lets only the public address `203.0.113.25` (for example your office) open the web interface over the internet. It uses the [Zone Firewall](@security/zone-firewall).

1. Go to **Security > Zone Firewall**. If you do not have a WAN zone yet, click **Add Zone**, enter `WAN` in **Zone**, tick every link that carries internet traffic (the Ethernet WAN ports, **5G modem, SIM 1** and **5G modem, SIM 2**) and click **Save**.
2. Click **Add Rule**. Leave the **Order** number that is offered: a number that is already in use replaces that rule. Set **Rule Name** to `web-from-office`, **Source Zone** to `WAN`, **Destination Zone** to **router**, **Protocol** to **tcp**, **Destination Ports** to `443`, **Source Address** to `203.0.113.25` and **Rule Action** to **accept**. Click **Save**.
3. Click **Add Rule** again and leave the **Order** number that is offered. Set **Rule Name** to `web-from-others`, **Source Zone** to `WAN`, **Destination Zone** to **router**, **Protocol** to **tcp**, **Destination Ports** to `443` and **Rule Action** to **drop**. Leave **Source Address** empty. Click **Save**.
4. Check in the **Rules** table that `web-from-office` comes before `web-from-others`.
5. Go to **Security > Access Control**. Under **Remote Access Control**, set **WEB (HTTPS)** to **On** and **WEB (HTTP)** to **Off**. Click **Save**.
6. Test from the office address and from another internet connection, for example a phone on mobile data.

If you changed **Port Https** on [System > Account](@system/account), enter that port instead of `443` in both rules.

> [!NOTE]
> The zone firewall checks IPv4 traffic only. If the router has a public IPv6 address, **WEB (HTTPS)** **On** under **Remote Access Control** opens the web interface to every IPv6 address. Limit IPv6 access on [IPv6 Filter](@security/ipv6-filter).

## Related

- [Zone Firewall](@security/zone-firewall): control traffic to the router and between networks.
- [IP Filter](@security/ip-filter): accept or drop traffic to the router by address.
- [Opening the command line](@command-line/opening-the-command-line): use SSH(CLI).
- [Accounts and access](@introduction/accounts-and-access): the router's accounts.
