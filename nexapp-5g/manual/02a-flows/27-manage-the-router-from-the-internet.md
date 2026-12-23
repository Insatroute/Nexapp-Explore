---
title: Manage the router safely from the internet
description: Reach the router's web interface from outside the site without opening it to the whole internet.
menu: Security > Zone Firewall; Security > Access Control
who: Administrators.
---

At the factory, the router's web interface, SSH and Telnet are blocked from the internet side. The safest way to manage the router from elsewhere is to connect to the site over a VPN and open the router's LAN address through the tunnel. If you must open the web interface to the internet, allow it over HTTPS from your own fixed public address only, as in this flow.

## Who can do it

Administrators. Guest accounts can open the pages but cannot save.

## Before you start

- First choice: a VPN to the site, for example [IPsec](@vpn/ipsec), [WireGuard](@vpn/wireguard) or [OpenVPN](@vpn/openvpn). Then open `https://192.168.6.1` (or the router's LAN address) through the tunnel, and leave **Remote Access Control** as it is.
- For direct access: the fixed public IPv4 address of the place you manage from, for example your office at `203.0.113.25`.
- The router's public address on its internet link, for example `203.0.113.10`. **Status > Modem** shows the **IP address** the operator gave the cellular link.
- The router's HTTPS port: `443`, unless you changed **Port Https** on **System > Account**.
- A strong administrator password.

> [!WARNING]
> Never turn on **WEB (HTTP)** or **TELNET** under **Remote Access Control**: they send your password unencrypted.

## Steps

1. Go to **Security > Zone Firewall**. If you do not have a WAN zone yet, click **Add Zone**, enter `WAN` in **Zone**, tick every link that carries internet traffic (the Ethernet WAN ports, **5G modem, SIM 1** and **5G modem, SIM 2**) and click **Save**.
2. Click **Add Rule**. Leave the **Order** number that is offered: a number that is already in use replaces that rule. Set **Rule Name** to `web-from-office`, **Source Zone** to `WAN`, **Destination Zone** to **router**, **Protocol** to **tcp**, **Destination Ports** to `443`, **Source Address** to `203.0.113.25` and **Rule Action** to **accept**. Click **Save**.
3. Click **Add Rule** again and leave the **Order** number that is offered. Set **Rule Name** to `web-from-others`, **Source Zone** to `WAN`, **Destination Zone** to **router**, **Protocol** to **tcp**, **Destination Ports** to `443` and **Rule Action** to **drop**. Leave **Source Address** empty. Click **Save**.
4. Check in the **Rules** table that `web-from-office` comes before `web-from-others`.
5. Go to **Security > Access Control**. Under **Remote Access Control**, set **WEB (HTTPS)** to **On** and **WEB (HTTP)** to **Off**. Click **Save**.
6. From the office, open `https://203.0.113.10`. Then try from another internet connection, for example a phone on mobile data.

If you changed **Port Https**, enter that port instead of `443` in both rules, and add it to the address, for example `https://203.0.113.10:8443`.

## What you see after

- **Success:** from the office address, the router's sign-in page opens. From any other address, it does not open.
- In the **Rules** table, **Hits** of `web-from-office` and `web-from-others` count the packets each rule matched.
- Under **Remote Access Control**, only **WEB (HTTPS)** (and **Ping Response**, if you want it) is **On**.

## Common errors

- **Error:** “Enter an address like 10.1.1.5 or a network like 10.1.1.0/24.”: **Source Address** is not an address or a network. Enter your office's public address.
- **Error:** “Rule names are 1-31 letters, digits, . _ or -.”: shorten the **Rule Name**, or remove spaces from it.
- The sign-in page does not open from the office: check that `web-from-office` comes first, that both rules use the router's HTTPS port, and that the office's public address is the one in **Source Address**.
- An existing rule disappeared: a new rule was saved with the **Order** number of an existing one and replaced it. Add the old rule again with a free number.
- The web interface opens from everywhere over IPv6: the zone firewall checks IPv4 traffic only. If the router has a public IPv6 address, limit IPv6 access on [IPv6 Filter](@security/ipv6-filter).

## Reference

See [Access Control](@security/access-control) for the management services and the recommended settings, and [Zone Firewall](@security/zone-firewall) for every rule setting.
