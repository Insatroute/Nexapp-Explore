---
title: Connect two sites with IPsec
description: Join the LANs of two sites with an encrypted IPsec tunnel between their routers.
menu: VPN > IPSec
who: Administrators.
---

Build an IPsec tunnel between this router and the router or firewall of another site, so that the devices on the two LANs reach each other over the internet. With a route-based tunnel, only the traffic for the other site's networks goes into the tunnel; other traffic is not affected.

## Who can do it

Administrators. Guest accounts can see the tunnel list but cannot add or change a tunnel.

## Before you start

- The public address of each site's internet link, or a domain name for it. On this router, **Status > Modem** shows the **IP address** the operator gave the cellular link.
- The LAN network of each site. The two LANs must be different networks.
- If the other end is not a Nexapp router: access to its settings, so that you can set the same key, algorithms and networks there.

This flow uses these example values:

| | Site A (this router) | Site B |
|---|---|---|
| Public address of the WAN | `203.0.113.10` | `198.51.100.20` |
| LAN | `192.168.6.0/24` | `10.2.0.0/24` |

## Steps

**On the router of site A:**

1. Go to **VPN > IPSec** and click **Add IPsec Tunnel**.
2. Leave **Status** at **Enabled** and **Route-based** at **Route-based (recommended)**.
3. Enter a **Tunnel name**, for example `to-siteB`: up to 12 letters, digits, `_` or `-`. You cannot change the name later.
4. In **WAN interface**, choose the link that has the address `203.0.113.10`.
5. Enter `198.51.100.20` in **Remote IP address or domain**.
6. Under **Networks**, **Local networks** already holds the router's LAN, `192.168.6.0/24`. Type `10.2.0.0/24` in **Remote networks** and click **Add**. Click **Next**.
7. Leave **Use generated key** selected. Click **Copy** and keep the key for site B. Leave **Dead peer detection** at **Enabled**. Click **Next**.
8. Leave Phase 1 and Phase 2 at their defaults: IKEv2, AES 256, SHA256 and 2048 bit (DH-14).
9. Click **Add tunnel**.

**On the router of site B, if it is a Nexapp router:**

1. Go to **VPN > IPSec** and click **Add IPsec Tunnel**.
2. Enter **Tunnel name** `to-siteA`.
3. In **WAN interface**, choose the link that has the address `198.51.100.20`.
4. Enter `203.0.113.10` in **Remote IP address or domain**.
5. Check that **Local networks** holds `10.2.0.0/24`, and add `192.168.6.0/24` to **Remote networks**. Click **Next**.
6. Choose **Use custom key** and paste the key from site A. Click **Next**.
7. Leave Phase 1 and Phase 2 at their defaults, the same as site A. Click **Add tunnel**.

If site B is another make of router or firewall, set the same values there: its own LAN `10.2.0.0/24` as the local network, `192.168.6.0/24` as the remote network, the same pre-shared key, IKEv2, AES 256, SHA256, DH group 14 for IKE and as the PFS group for ESP, and lifetimes of 28800 seconds (IKE) and 3600 seconds (ESP).

## What you see after

- **Success:** wait a few seconds and reload **VPN > IPSec**. The tunnel's row shows **IKE** UP, **Child SAs** `1 / 1`, and **Status** **Enabled** and **Connected**.
- Click **Connected** to open the status details: the pair of local and remote networks is marked **connected**.
- From a computer on `192.168.6.0/24`, ping a computer on `10.2.0.0/24`.

## Common errors

- **Error:** “Up to 12 letters, digits, "_" or "-"” under **Tunnel name**: the name has other characters or is too long.
- **Error:** “This name is already used by a tunnel, phase 1 or phase 2”: choose another **Tunnel name**.
- **Error:** “An IPv4 address or a domain name” under **Remote IP address or domain**: the field is empty or is not an address. Enter the other site's public address or domain name.
- **Error:** “Correct the network shown in red”: a network was typed wrongly. A host address such as `10.2.0.5/24` is marked "Host bits are set, the network is" with the correct network address. Enter the network address, for example `10.2.0.0/24`.
- **Error:** “Every group needs local and remote networks”: a group has local networks but no remote network, or the other way round.
- **Error:** “The phase 1 settings were not accepted.” or “The networks, phase 2 or local breakout settings were not accepted; nothing was saved.”: the router refused part of the new tunnel and saved nothing. Check the values of that part and click **Add tunnel** again.
- **Error:** “This account can not change settings.”: you are signed in with a guest account. Sign in as an administrator.
- **IKE** stays DOWN, or **Status** stays **Disconnected**: the two ends do not match, or cannot reach each other. Check that both ends use exactly the same key, algorithms and Diffie-Hellman groups, and that the networks are mirrored: the local networks of one end are the remote networks of the other. Check that each router reaches the other's public address with **Ping** on **System > Network Test**.

## Reference

See [IPSec](@vpn/ipsec) for every setting of a tunnel, and [Network Test](@system/network-test) to check that the other site can be reached.
