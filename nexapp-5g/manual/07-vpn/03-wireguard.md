---
title: WireGuard
description: Run a WireGuard VPN interface and connect up to 8 peers to it.
menu: VPN > WireGuard
---

WireGuard is a fast, simple VPN. The router has one WireGuard interface, with up to 8 peers: other
routers, servers or laptops. Each side knows the other by its public key. WireGuard on the router
carries IPv4 only.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **WireGuard Service** | A switch that turns WireGuard on (**Enabled**) or off (**Disabled**). Takes effect when you click **Save**. | A switch: **Enabled**, **Disabled** (default). |
| **Public Key** | This router's public key. Read-only. Give it to every peer. | |
| **Private Key** | This router's private key. It is never shown. Leave the field empty to keep the current key. | Empty, or 44 base64 characters ending in `=`. |
| **Listen Port** | The UDP port peers connect to. The router opens it in its firewall by itself. | 1–65535. Empty: a random port. |
| **Interface Address** | The router's address inside the tunnel, with the tunnel network's mask. | `A.B.C.D/M`, for example `10.9.0.1/24`. |

### Peers

Click **Add Peer** for each peer, up to 8. Each row has:

| Column | What it does | Values |
|---|---|---|
| **Public Key** | The peer's public key. | 44 base64 characters. Required. |
| **Allowed IPs** | The addresses the peer may send from, and the networks the router sends to that peer. `0.0.0.0/0` sends all traffic through the peer. | Up to 16 networks `A.B.C.D/M`, separated by commas. Required. |
| **Endpoint** | Optional. Where the router finds the peer. Leave it empty for a peer that connects to the router, such as a laptop with no fixed address. | `HOST:PORT`, for example `198.51.100.20:51820`. |
| **Keepalive (s)** | Optional. Sends a small packet at this interval to keep the tunnel open through NAT. | 0–65535 seconds. |
| **Preshared Key** | Optional extra key, the same on both sides. Shown masked to accounts that are not administrators. | 44 base64 characters. |

**Remove** deletes a row.

> [!WARNING]
> Turning **WireGuard Service** off and clicking **Save** deletes the WireGuard settings: the
> key pair, the port, the address and every peer. Note the settings before you turn the service off.

## Buttons

- **Save**: applies the settings and the peers.
- **Generate Key Pair**: makes a new private and public key. The router asks you to confirm. It saves
  only the new key, and turns **WireGuard Service** on: other changes on the page are not saved, so
  click it before you fill in the other fields. After a new key, give every peer the new public key, or
  they cannot connect.
- **Refresh**: reloads the page and the status.

## Status

The **Status** box shows each peer with its endpoint, its allowed IPs, the time since the last
handshake ("last handshake N s ago") and the bytes received and sent. Instead it can show:

- "no handshake yet": the peer has not connected.
- "not running or has no peers": WireGuard is off, or no peer is set.
- "disabled": **WireGuard Service** is off.

## Connect a WireGuard peer

This example connects a branch router to this router.

| | This router | Branch |
|---|---|---|
| Public address | `203.0.113.10` | `198.51.100.20` |
| Address in the tunnel | `10.9.0.1/24` | `10.9.0.2/24` |
| LAN | `10.1.0.0/24` | `10.2.0.0/24` |

1. Go to **VPN > WireGuard**.
2. If **Public Key** is empty, click **Generate Key Pair** and confirm.
3. Turn on the **WireGuard Service** switch.
4. Enter **Listen Port** `51820` and **Interface Address** `10.9.0.1/24`.
5. Click **Add Peer** and fill in the row:
   - **Public Key**: the branch's public key.
   - **Allowed IPs**: `10.9.0.2/32,10.2.0.0/24` (the branch's tunnel address and its LAN).
   - **Endpoint**: `198.51.100.20:51820`, if the branch has a fixed public address.
   - **Keepalive (s)**: `25`.
6. Click **Save**.
7. Give the branch this router's **Public Key**, the endpoint `203.0.113.10:51820`, and the Allowed IPs
   `10.9.0.1/32,10.1.0.0/24`.
8. When the branch is set up, click **Refresh**. The **Status** box shows a recent handshake.

> [!TIP]
> Set a fixed **Listen Port** when peers connect to this router. With an empty field the port is
> random, and the peers cannot know it.

> [!NOTE]
> Never share the private key. If you think it has leaked, click **Generate Key Pair** and give every
> peer the new public key.

## Related

- [Routing Table](@status/routing-table): see the routes in use.
- [IPSec](@vpn/ipsec): for peers that do not support WireGuard.
