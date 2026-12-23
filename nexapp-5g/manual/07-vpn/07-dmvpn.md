---
title: DMVPN
description: Join a DMVPN network as a spoke, with mGRE, NHRP and IPsec.
menu: VPN > DMVPN
---

DMVPN (Dynamic Multipoint VPN) links many branch routers (spokes) to a central hub. Each spoke
registers with the hub, and spokes can reach each other directly. The router joins as a spoke. It
uses a multipoint GRE (mGRE) tunnel, NHRP to find the other routers, and IPsec to encrypt.

Get the hub's settings from its administrator: all values below must match the hub.

## Settings

### DMVPN Service

The **DMVPN Service** switch turns DMVPN on (**Enabled**) or off (**Disabled**). It takes effect at once. While DMVPN is
off, all the settings below are greyed out: turn it on before you enter them.

### Basic Settings

**Status** shows connect or disconnected. The other settings in this box are the hub's address and the
IPsec settings.

| Setting | What it does | Values |
|---|---|---|
| **Server IP or Domain** | The hub's public address. | IP address or domain name, up to 64 characters. Required. |
| **IKE** | The IKE version. | ikev1 (default), ikev2 |
| **Encrypt** | Phase 1 encryption. | des, 3des, aes256, aes192, aes128 |
| **Hash** | Phase 1 integrity. | sha1, md5, sha2_256 |
| **Group Name** | Phase 1 Diffie-Hellman group. | group768, group1024, group1536, group2048, group3072, group4096 |
| **IKE Lifetime** | Phase 1 key lifetime. | 120–86400 seconds. Required. |
| **Pre Share Key** | The key shared with the hub. | Up to 64 characters. Required. |
| **Self Identify** | Optional. How this router names itself to the hub. | Up to 128 characters. |
| **Match Identify** | Optional. The name the hub must use. | Up to 128 characters. |
| **Lifetime** | Phase 2 key lifetime. | 120–86400 seconds. Required. |
| **SA Algorithm** | Phase 2 encryption and integrity, as one pair. | des, 3des, aes128, aes192 or aes256, each with sha1, sha2_256 or md5. For example aes256-sha2_256. Default des-sha1. |
| **PFS** | Perfect forward secrecy group for Phase 2. | close (off, default), group768, group1024, group1536, group2048, group3072, group4096 |
| **Encrypt Interface** | The router's WAN that faces the hub. | The router's interfaces, including its VPN interfaces. |

### MGRE Settings

| Setting | What it does | Values |
|---|---|---|
| **Local Virtual IP** | This router's address in the DMVPN network. | IPv4 address, for example `10.1.1.1`. Required. |
| **Peer Virtual IP** | The hub's address in the DMVPN network. | IPv4 address, for example `10.1.1.2`. Required. |
| **Tunnel Key** | Optional. The tunnel key of the DMVPN network. The field hides what you type. | 0–4294967295. |
| **MTU** | Optional. The largest packet sent through the tunnel. | 128–16384 bytes. |

### NHRP Settings

| Setting | What it does | Values |
|---|---|---|
| **Nhrp Cisco Secrets** | Optional. The NHRP authentication password of the network. | Up to 64 characters. |
| **Nhrp Holdtime(s)** | Optional. How long other routers keep this router's registration. | 1–65535 seconds. |
| **Nhrp Multicast** | NHRP multicast: lets multicast traffic, such as routing protocol updates, cross the DMVPN network. Set as on the hub. | Enable, Disable (default) |
| **Nhrp Redirect** | NHRP redirect, for direct spoke-to-spoke paths. Set as the hub's administrator says. | Enable, Disable (default) |

Buttons: **Save** applies the settings, **Refresh** reloads the page.

## Join a DMVPN network

1. Go to **VPN > DMVPN**.
2. Turn on **DMVPN Service**. The page reloads and the settings can be changed.
3. Enter the hub in **Server IP or Domain**, for example `198.51.100.20`.
4. Set the IPsec settings to the hub's values: **IKE**, **Encrypt**, **Hash**, **Group Name**,
   **IKE Lifetime**, **Pre Share Key**, **Lifetime**, **SA Algorithm** and **PFS**.
5. Choose the WAN in **Encrypt Interface**.
6. Enter this router's **Local Virtual IP** and the hub's **Peer Virtual IP**, the **Tunnel Key** and,
   if the hub uses one, the **MTU**.
7. Enter the NHRP settings the hub uses.
8. Click **Save**.

To reach the networks of the hub and the other spokes, add routes through the tunnel on
[Routing](@forward/routing).

## Related

- [Tunnel](@vpn/tunnel): plain GRE and mGRE tunnels.
- [IPSec](@vpn/ipsec): site-to-site IPsec tunnels.
