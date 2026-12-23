---
title: Link Aggregation
description: Combine two or more LAN ports into one link to a switch or server, for more bandwidth and a backup path.
menu: Network > Link Aggregation
---

Link aggregation joins two or more LAN ports into one logical link. Traffic is shared over the member
ports, and if one cable fails the others keep the link up. The joined ports replace the single ports
in the LAN.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Link Aggregation** | Turns link aggregation on or off. | Enabled, Disabled (default). |
| **Mode** | 802.3ad (LACP): the ports form one link with the other device, which must run LACP on the same ports. Active-backup: one port carries the traffic and another takes over if it fails; the other device needs no setup. | 802.3ad (LACP) (default), Active-backup. |
| **LACP Rate** | How often LACP messages are exchanged. Shown when **Mode** is 802.3ad (LACP). | Slow (30 s) (default), Fast (1 s). |
| **Transmit Hash** | How the router chooses the member port for each flow. Shown when **Mode** is 802.3ad (LACP). | Layer 2 (MAC) (default), Layer 2+3 (MAC and IP), Layer 3+4 (IP and ports). |
| **Member Ports** | The ports to join, one tick box per port, labelled 0 to 4 for ETH0 to ETH4. A port in a WAN mode is greyed out. Ports in vlan mode or disabled ports are skipped. | Tick at least two LAN ports. |
| **State** | The current state of the link (read-only). | See below. |

**State** shows one of:

- **Active**: the link is up.
- **Not active: fewer than two usable LAN ports**: tick more ports, or set them to bridge mode on
  [Ethernet](@network/ethernet).
- **Disabled** or **Not configured**: link aggregation is off.
- **Unknown (changes apply within about 10 seconds, reload the page)**: click **Refresh** after a
  few seconds.
- **Error**: the link could not be built; the router keeps trying.

> [!NOTE]
> Traffic over the joined ports is handled by the router's processor and is not hardware-accelerated,
> so its top speed can be lower than on a single port. Do not choose ports that you use on
> [VLANs](@network/vlans).

## Connect two ports to a switch with LACP

1. On the switch, put the two switch ports in one LACP group.
2. Connect one cable only, for example from ETH2 to the switch.
3. On the router, go to **Network > Link Aggregation**.
4. Set **Link Aggregation** to **Enabled** and, in **Member Ports**, tick **2** and **3** (ETH2 and ETH3).
5. Set **Mode** to **802.3ad (LACP)**, **LACP Rate** to **Fast (1 s)** and **Transmit Hash** to
   **Layer 2+3 (MAC and IP)**.
6. Click **Save**. After about 10 seconds click **Refresh**.
7. Connect the second cable, from ETH3 to the switch. **State** shows **Active**.

> [!WARNING]
> Connect the second cable only after both sides are set up. Two cables between the same LAN and
> switch without aggregation make a loop.

## Related

- [Ethernet](@network/ethernet): port modes.
- [Spanning Tree](@network/spanning-tree): protection against loops.
