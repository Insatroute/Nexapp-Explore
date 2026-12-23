---
title: Set up a WireGuard tunnel
description: Connect a branch router, a server or a laptop to this router over WireGuard.
menu: VPN > WireGuard
who: Administrators.
---

Turn on the router's WireGuard interface and add a peer: another router, a server or a laptop. Each side knows the other by its public key. The router has one WireGuard interface with up to 8 peers, and WireGuard carries IPv4 only.

## Who can do it

Administrators. Guest accounts can open **VPN > WireGuard**, but its fields are greyed out.

## Before you start

- The peer's public key, and its public address and port if it has a fixed one.
- A tunnel network for the router and its peers that is not used anywhere else, for example `10.9.0.0/24`.
- A UDP port for peers to connect to, for example `51820`. The router opens it in its firewall by itself.
- The LAN networks on both sides.

> [!WARNING]
> Turning **WireGuard Service** off and clicking **Save** deletes the WireGuard settings: the key pair, the port, the address and every peer.

This flow uses these example values:

| | This router | Branch |
|---|---|---|
| Public address | `203.0.113.10` | `198.51.100.20` |
| Address in the tunnel | `10.9.0.1/24` | `10.9.0.2/24` |
| LAN | `192.168.6.0/24` | `10.2.0.0/24` |

## Steps

1. Go to **VPN > WireGuard**.
2. If **Public Key** is empty, click **Generate Key Pair** and confirm "Generate a new private key? Remote peers must be updated with the new public key." Do this first: the button saves only the new key and turns **WireGuard Service** on, and other changes on the page are not saved.
3. Turn on the **WireGuard Service** switch.
4. Enter **Listen Port** `51820` and **Interface Address** `10.9.0.1/24`.
5. Click **Add Peer** and fill in the row:
   - **Public Key**: the branch's public key.
   - **Allowed IPs**: `10.9.0.2/32,10.2.0.0/24`, the branch's tunnel address and its LAN.
   - **Endpoint**: `198.51.100.20:51820`, only if the branch has a fixed public address.
   - **Keepalive (s)**: `25`.
6. Click **Save**.
7. On the branch, set up the other side: this router's **Public Key**, the endpoint `203.0.113.10:51820` and the allowed IPs `10.9.0.1/32,192.168.6.0/24`.
8. When the branch is set up, click **Refresh**.

## What you see after

- **Success:** the **Status** box shows the peer with its endpoint, its allowed IPs, "last handshake N s ago" and the bytes received and sent.
- "no handshake yet": the peer has not connected yet.
- From **System > Network Test**, ping the branch's tunnel address `10.9.0.2`.

## Common errors

- **Error:** “Listen port must be 1-65535.”: enter a port number from 1 to 65535.
- **Error:** “Interface address must be A.B.C.D/M.”: enter the router's tunnel address with its mask, for example `10.9.0.1/24`.
- **Error:** “The private key must be 44 base64 characters ending with =.”: a key typed into **Private Key** is not a WireGuard key. Leave the field empty to keep the current key.
- **Error:** the page names the peer row and the field that is wrong, for example “Peer 1: invalid allowed IPs”. Allowed IPs are networks `A.B.C.D/M` separated by commas, up to 16; keys are 44 base64 characters; the endpoint is `HOST:PORT`; keepalive is 0–65535.
- **Error:** “A peer field has a character that is not allowed.”: remove spaces and other characters from the peer row.
- The **Status** box shows "not running or has no peers" or "disabled": **WireGuard Service** is off, or no peer is saved. Turn the switch on, add the peer and click **Save**.
- The peer stays at "no handshake yet": check that each side has the other's public key, that the endpoint and port are right, and that **Listen Port** is not empty. With an empty field the port is random, and peers cannot know it.

## Reference

See [WireGuard](@vpn/wireguard) for every setting on the page.
