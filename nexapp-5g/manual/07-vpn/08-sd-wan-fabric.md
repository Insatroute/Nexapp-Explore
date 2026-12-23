---
title: SD-WAN Fabric
description: Connect the router to an SD-WAN hub as a spoke, over one or more WAN links with fast failover.
menu: VPN > SD-WAN Fabric
---

The router joins an SD-WAN hub as a spoke. Each WAN link you choose builds its own IPsec tunnel to the
hub. The router reaches the hub's networks through the healthiest tunnel and moves to the next WAN
within seconds when a link fails. Rules decide which traffic goes through the hub and which goes
straight to the internet (local breakout).

The hub registers the router by itself and sends back the networks behind it.

Get these from the hub's administrator: the hub address, the pre-shared key, this router's node ID
and overlay address, and the IPsec settings.

## Status

The **Status** section shows the following, and updates itself every 10 seconds:

- **SD-WAN Service**: Disabled, Not installed, Stopped or Running, with the **Uptime**.
- **Overlay**: Up, Degraded or Down, and how many paths are healthy. While the tunnels come up it
  shows Starting.
- One line for each WAN: **WAN**, **Device**, **Tunnel** (Established or Connecting), **Health**
  (Healthy or Failed), **Latency (ms)** and **Loss (%)**.

**Not installed** means the router does not have the SD-WAN software yet. Once SD-WAN Fabric is
enabled, the router downloads it from the Nexapp controller, and tries again every 5 minutes until it
succeeds.

> [!IMPORTANT]
> SD-WAN Fabric does not start while [Load Balance](@network/load-balance) is in use: **SD-WAN
> Service** then shows Stopped. Turn load balancing off to use SD-WAN Fabric.

## Basic Settings

| Setting | What it does | Values |
|---|---|---|
| **SD-WAN Fabric** | A switch that turns the SD-WAN connection on or off when you click **Save**. While it is off, the other settings are greyed out and kept as they are. | A switch: **Enabled**, **Disabled**. |
| **Hub Address** | The hub's public address. | Public IPv4 address. Required. |
| **Pre-shared Key** | The key shared with the hub. Once a key is stored, leave the field empty to keep it. | 8–64 printable characters, the same as on the hub. No spaces, quotes (`'` `"`), backquotes, backslashes, or `$ ; \| & < >`. Required until a key is stored. |
| **Node ID** | This router's name at the hub. | 1–32 letters, digits, `-` or `_`. Required. |
| **Overlay Address** | This router's address and mask in the hub's overlay network. The hub is `.1`. | `A.B.C.D/M` with a mask of 8–24, for example `10.254.1.71/24`. Not the network, broadcast or `.1` address. Required. |
| **Other Traffic** | What happens to traffic that no rule matches. | Local internet breakout (default), Send through the tunnel |
| **WAN Selection** | How the router picks a WAN when more than one is up. **Best quality**: the link in the best health. **Load balance**: share traffic by weight. **Lowest cost (by priority)**: the link with the lowest priority number. | Best quality (default), Load balance, Lowest cost (by priority) |

## WAN Links

Tick **Use** for each WAN that should build a tunnel to the hub. Choose at least one. The table shows
each WAN with its **Device** and **Address** (or "no address", or "not present" for a WAN that is
gone).

| Column | What it does | Values |
|---|---|---|
| **Weight** | The WAN's share of traffic with **Load balance**. | 1–100. Default 100. |
| **Priority** | The order with **Lowest cost (by priority)**. A lower number is used first. | 1–255. Default 10. |

If no WAN is set up yet, the page says so: set an Ethernet port to WAN or turn the cellular modem on
first.

## SD-WAN Rules

Rules decide, by source, destination, protocol and port, whether traffic goes through the tunnel or
out of a local WAN, and on which WAN. The router checks them from the top. Click **Add Rule** for a
new row; it comes after the rules you have. **Remove** clears a row. Up to 32 rules.

| Column | What it does | Values |
|---|---|---|
| **Name** | Names the rule. | 1–32 letters, digits, spaces, `-`, `_` or `.` |
| **Source** | Where the traffic comes from. | IPv4 address or network. Empty: any. |
| **Destination** | Where the traffic goes. | IPv4 address or network. Empty: any. |
| **Protocol** | The protocol. | Any, TCP, UDP, ICMP |
| **Port** | The port, for TCP or UDP only. | `N` or `N-M`, 1–65535. |
| **Action** | **Tunnel**: through the hub. **Breakout**: straight out of a local WAN. | Tunnel (default), Breakout |
| **WAN** | Which WAN: one of the three **WAN Selection** methods, or one fixed WAN. A fixed WAN must be one of the WAN links in use. | Best quality (default), Load balance, Lowest cost (by priority), or a WAN |
| **Enable** | Turns the rule on or off. | Ticked (default) or not |

## Networks Behind the Hub

Extra networks reached through the tunnel, for example a data centre network behind the hub. The
hub's own LAN is learned from the hub, so you do not need to add it. Click **Add Network** for a new
row, and **Remove** to clear one. Up to 16 networks.

| Column | Values |
|---|---|
| **Network** | An IPv4 network with its mask, for example `172.16.0.0/16`. |
| **Metric** | 1–9999. Default 10. |
| **Enable** | Ticked (default) or not |

## Health Checks

**Hub Monitor (through the tunnel)** pings the hub through each tunnel.
**Internet Monitor (local breakout)** checks the WANs used for local breakout.

| Setting | What it does | Values |
|---|---|---|
| **Interval** | Time between checks. Both monitors. | 1–60 seconds. Default 1 (Hub Monitor), 2 (Internet Monitor). |
| **Failures to Down** | Failed checks in a row before a path counts as down. Both monitors. | 1–10. Default 3. |
| **Successes to Up** | Good checks in a row before a path counts as up again. Both monitors. | 1–10. Default 3. |
| **Target** | Internet Monitor: the address to ping. | IPv4 address. Default `8.8.8.8`. |
| **Max Latency** | Internet Monitor: the highest latency allowed. | 1–5000 ms. Empty: no limit. |
| **Max Loss** | Internet Monitor: the highest packet loss allowed. | 1–100 %. Empty: no limit. |

## IPsec

Set these the same as on the hub.

| Setting | Values |
|---|---|
| **IKE Encryption** | aes256 (default), aes128, aes256gcm16, aes128gcm16 |
| **IKE Hash** | sha256 (default), sha384, sha512 |
| **DH Group** | modp2048 (default), modp3072, modp4096, ecp256, ecp384 |
| **ESP Encryption** | aes256gcm16 (default), aes128gcm16, aes256, aes128 |
| **DPD Interval** | 5–300 seconds. Default 30. |
| **Rekey Time** | 600–86400 seconds. Default 14400. |

## Connect the router to the hub

1. Go to **VPN > SD-WAN Fabric**.
2. Under **Basic Settings**, turn on **SD-WAN Fabric**. Enter the **Hub Address**,
   **Pre-shared Key**, **Node ID** and **Overlay Address** from the hub's administrator.
3. Under **WAN Links**, tick **Use** for each WAN that should reach the hub, for example the
   Ethernet WAN and the cellular modem. With **Lowest cost (by priority)**, give the cellular link a
   higher **Priority** number so that the Ethernet WAN is used first.
4. Choose **WAN Selection** and **Other Traffic**.
5. Under **IPsec**, set the values the hub uses.
6. Click **Save**. The page shows "Applying the settings..." and then the status.
7. Check that **Overlay** shows Up and each WAN's **Tunnel** shows Established.

> [!TIP]
> To keep video calls or other cloud services off the tunnel, add a rule with **Action** **Breakout**
> for their destination networks. Rules are checked from the top and a new rule goes after the others,
> so add the breakout rule before any rule that sends the same traffic through the tunnel.

## Related

- [IPSec](@vpn/ipsec): a plain site-to-site tunnel without a hub.
