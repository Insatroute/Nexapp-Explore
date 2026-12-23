---
title: IPSec
description: Build encrypted site-to-site IPsec tunnels to other routers and firewalls.
menu: VPN > IPSec
---

IPsec joins the router's networks to the networks of another site over the internet. The other end
can be a second Nexapp router or any router or firewall that speaks IPsec with a pre-shared key.
Both ends must use the same key, the same algorithms and matching networks.

## The tunnel list

**IPsec Tunnels** lists every tunnel. With no tunnels the page says "No tunnel found".

| Column | What it shows |
|---|---|
| **#** | The tunnel's place in the list. |
| **Name** | The tunnel name, with a badge: **Route** and the tunnel interface number for a route-based tunnel, **Policy** for a policy-based one. |
| **Remote** | The other end's address or domain. |
| **Local Networks**, **Remote Networks** | The networks joined by the tunnel. |
| **IKE** | UP or DOWN, and the IKE version. |
| **Child SAs** | How many local/remote network pairs are connected, out of the total: `connected / total`. |
| **Status** | **Enabled** or **Disabled**, and **Connected** or **Disconnected**. |
| **Actions** | A switch that turns the tunnel on or off, **Edit** (pencil) and **Delete** (bin). |

**Delete** also removes the tunnel's Phase 1 and Phase 2 settings, unless another tunnel uses them.

Click **Connected** or **Disconnected** to open the status details: Interface Name, Status, Tunnel
type, the number of local breakout subnets, and one line for each local and remote network pair,
marked **connected** or **disconnected**.

## Add or change a tunnel

Click **Add IPsec Tunnel**. The settings come in three steps. Move between them with **Next** and
**Previous**; **Cancel** (on the first step) or **×** closes without saving. Nothing is saved until you
click **Add tunnel** (or **Save** when you edit a tunnel) on the last step. If the router does not
accept any part of a new tunnel, it saves nothing and says which part was not accepted.

### Step 1: the tunnel

| Setting | What it does | Values |
|---|---|---|
| **Status** | Turns the tunnel on or off. | A switch: **Enabled** (default), **Disabled**. |
| **Route-based** | **Route-based (recommended)**: the tunnel gets its own interface and the router routes the remote networks into it; other traffic is not affected. **Policy-based**: traffic is matched against the network pairs. | Route-based (recommended) (default for a new tunnel), Policy-based |
| **Tunnel name** | Names the tunnel. The name is also used for its Phase 1 and Phase 2 settings. It cannot be changed later. | 1–12 letters, digits, `_` or `-`. Must not be used by another tunnel, Phase 1 or Phase 2. |
| **WAN interface** | The router's side of the tunnel. Its IP address is the local end. | The router's interfaces, by their short names: the cellular modem, the Ethernet ports that are not in the LAN, the LAN, the Wi-Fi radios, and the VPDN and GRE tunnel interfaces. Default: the first Ethernet port when it is not in the LAN, otherwise the cellular modem. |
| **Remote IP address or domain** | The other end's public address. | IPv4 address or domain name, up to 64 characters. Required. For example `198.51.100.20` or `vpn.example.com`. |
| **Networks** | One or more groups of **Local networks** and **Remote networks**. Type a network as `A.B.C.D/M` and click **Add**; the router suggests its LAN networks. A new tunnel starts with the router's first LAN network in **Local networks**; click **×** on it to remove it. | See below. |
| **Local identifier** | Optional. How this router names itself to the other end. | Up to 128 characters. No spaces, quotes, `\` or `?`. For example `@site1`. |
| **Remote identifier** | Optional. The name the other end must use. | Same as **Local identifier**. |

How the networks work:

- Every local network in a group is paired with every remote network in the same group. Each pair is
  one Child SA. A tunnel can have at most 128 pairs in all.
- Enter network addresses, not host addresses: `10.1.0.0/24`, not `10.1.0.5/24`. The page marks a
  network with host bits set in red and shows the correct network.
- A remote network of `0.0.0.0/0` sends all internet traffic of the group's local networks into the
  tunnel. A local network cannot be `0.0.0.0/0`.
- A group needs both local and remote networks, or neither.
- Click **+ Another group** to add a group with different remote networks for other local networks.
  The bin next to a group removes it.

### Step 2: authentication and dead peer detection

| Setting | What it does | Values |
|---|---|---|
| **Pre-shared key** | The shared secret of the two ends. Give the other end the same key. | New tunnel: **Use generated key** (default: a random 32-character key with a **Copy** button) or **Use custom key**. Editing: **Keep the current key** or **Set a new key**. |
| Custom key | Shown with **Use custom key** or **Set a new key**. **Show** and **Hide** reveal and mask it. | 8–64 characters: letters, digits and `@ # % ^ & * ( ) _ + = . , : / ~ -` |
| **Dead peer detection** | Notices when the other end is gone and brings the tunnel up again. | A switch: **Enabled** (default), **Disabled**. |
| **DPD interval (seconds)** | How often the router checks the other end. Shown with **Enabled**. | 1–512. Default 30. |
| **DPD retries** | How many checks may fail before the other end counts as gone. Shown with **Enabled**. | 1–512. Default 4. |

### Step 3: Phase 1 (IKE)

These settings must match the other end.

| Setting | Values |
|---|---|
| **IKE version** | IKEv2 (default), IKEv1 |
| **IKE mode** | main (default), aggressive. Used with IKEv1 only; IKEv2 ignores it. |
| **Encryption algorithm** | AES 256 (default), AES 192, AES 128, 3DES, DES |
| **Integrity algorithm** | SHA256 (default), SHA1, MD5 |
| **Diffie-Hellman group** | 2048 bit (DH-14) (default), 3072 bit (DH-15), 4096 bit (DH-16), 6144 bit (DH-17), 8192 bit (DH-18), 1536 bit (DH-5), 1024 bit (DH-2), 768 bit (DH-1), Curve25519 (DH-31), ML-KEM-768 only (post-quantum), Curve25519 + ML-KEM-768 |
| **Post Quantum Cryptography Additional Key Exchanges** | Shown for IKEv2 with a classical group. Up to 7 rows, each a **Transform type** (ADDKE1 to ADDKE7) and a **KE group** (ML-KEM-512, ML-KEM-768, ML-KEM-1024). Each transform type and each KE group can be used in one row only. The other end must offer the same rounds, or the tunnel does not come up. |
| **Key life time (seconds)** | 120–86400. Default 28800. |

### Step 3: Phase 2 (ESP)

| Setting | Values |
|---|---|
| **Encryption algorithm** | As in Phase 1. Default AES 256. |
| **Integrity algorithm** | As in Phase 1. Default SHA256. |
| **Diffie-Hellman group (PFS)** | **No group: no perfect forward secrecy**, or any group of Phase 1. Default 2048 bit (DH-14). With a classical group you can add post-quantum rounds, as in Phase 1. |
| **Key life time (seconds)** | 120–86400. Default 3600. |
| **Mode** | Tunnel (default), Transport. Tunnel mode needs at least one local and one remote network in step 1. |
| **Local breakout** | Optional. Up to 64 destination subnets that leave through the router's own WAN even when a `0.0.0.0/0` remote network sends all traffic into the tunnel. For example the address ranges of a cloud security service. |

### Step 3: Route-based

Shown only for a route-based tunnel.

| Setting | What it does | Values |
|---|---|---|
| **Tunnel interface number** | Numbers the tunnel's own interface. Every route-based tunnel needs its own number. Needs **Mode** Tunnel. | 1–64. Default: the first free number. |
| **When the tunnel is down** | What happens to traffic for the remote networks while the tunnel is down. | **Use normal routing** (default): the traffic follows the router's other routes. **Drop the traffic**. |

When you edit a tunnel whose Phase 1 or Phase 2 is also used by another tunnel, the page says so:
your changes apply to that tunnel too.

## Join two sites with IPsec

This example joins two sites, each with a Nexapp router.

| | Site A | Site B |
|---|---|---|
| Public address of the WAN | `203.0.113.10` | `198.51.100.20` |
| LAN | `10.1.0.0/24` | `10.2.0.0/24` |

**On the router of site A:**

1. Go to **VPN > IPSec** and click **Add IPsec Tunnel**.
2. Leave **Status** at **Enabled** and **Route-based** at **Route-based (recommended)**.
3. Enter **Tunnel name** `to-siteB`.
4. Choose the WAN with the address `203.0.113.10` in **WAN interface**.
5. Enter `198.51.100.20` in **Remote IP address or domain**.
6. Under **Networks**, **Local networks** already holds the router's LAN, `10.1.0.0/24`. Add
   `10.2.0.0/24` to **Remote networks**. Click **Next**.
7. Leave **Use generated key** selected. Click **Copy** and keep the key for site B. Leave
   **Dead peer detection** at **Enabled**. Click **Next**.
8. Leave Phase 1 and Phase 2 at their defaults (IKEv2, AES 256, SHA256, 2048 bit (DH-14)).
9. Click **Add tunnel**.

**On the router of site B:**

1. Go to **VPN > IPSec** and click **Add IPsec Tunnel**.
2. Enter **Tunnel name** `to-siteA`.
3. Choose the WAN with the address `198.51.100.20` in **WAN interface**.
4. Enter `203.0.113.10` in **Remote IP address or domain**.
5. Check that **Local networks** holds `10.2.0.0/24`, and add `10.1.0.0/24` to **Remote networks**.
   Click **Next**.
6. Choose **Use custom key** and paste the key from site A. Click **Next**.
7. Leave Phase 1 and Phase 2 at their defaults, the same as site A. Click **Add tunnel**.

**Check the tunnel:**

1. On either router, wait a few seconds and reload **VPN > IPSec**.
2. **IKE** shows UP, **Child SAs** shows `1 / 1` and **Status** shows **Connected**.
3. From a computer on `10.1.0.0/24`, ping a computer on `10.2.0.0/24`.

If the other end is not a Nexapp router, set the same values there: its own LAN as the local network,
`10.1.0.0/24` as the remote network, the same key, IKEv2, AES 256, SHA256, DH group 14 for IKE and as
the PFS group for ESP, and lifetimes of 28800 seconds (IKE) and 3600 seconds (ESP).

> [!TIP]
> If the tunnel stays **Disconnected**, check that both ends use exactly the same key, algorithms,
> Diffie-Hellman groups and networks, mirrored: the local networks of one end are the remote networks
> of the other.

## Advanced objects

Below the list, click **Phase 1 / Phase 2 / IPsec interface objects (advanced)** to show the objects
the tunnels are made of, each with **Mod** (change) and **Del** (delete). An IPsec interface object also has a switch that
turns it on (**Enabled**) or off (**Disabled**). **Add objects** adds a Phase 1,
a Phase 2 and an IPsec Interface object in three steps; each step is saved when you click
**Save & Next** (**Save & Finish** on the last step). Use them only when the tunnel steps above cannot
express what you need.

- **Phase1** objects: **Authentication** `psk` or `xauth`. Xauth adds **Ezvpn group**,
  **Ezvpn group password**, **Ezvpn user** and **Ezvpn user password**, and needs **Initiate Mode**
  `aggr`. Also **Self Identify** and **Match Identify**. Object names are up to 12 letters and digits.
- **Phase2** objects: **Local Protoport** and **Remote Protoport** (protocol:port, ports 0–65535), for
  example `47:0` for GRE over IPsec, and **Subnet pairs**. **PFS** is a switch, **Enabled** by default;
  while it is on, choose the group in **Group Name**.
- **IPSec Interface** objects:
  - **Tunnel address**: optional, the address of the tunnel interface, for example `169.254.10.1/30`.
  - **Tunnel routes**: up to 64 subnets routed into the tunnel interface.
  - **Tunnel source LANs**: up to 64 LAN subnets whose internet traffic (`0.0.0.0/0`) uses the tunnel
    (central breakout). The router's own traffic is not sent into the tunnel.

## Related

- [Routing](@forward/routing): routes through a route-based tunnel.
- [Tunnel](@vpn/tunnel): a GRE tunnel, which you can protect with IPsec.
- [DMVPN](@vpn/dmvpn) and [SD-WAN Fabric](@vpn/sd-wan-fabric): IPsec to a hub.
