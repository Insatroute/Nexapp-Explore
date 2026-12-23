---
title: Spanning Tree
description: Prevent loops when LAN ports or switches are cabled in a ring.
menu: Network > Spanning Tree
---

Spanning tree finds loops in the LAN, for example two cables between the router and the same switch,
and blocks one path so that traffic does not circle for ever. It runs on the LAN's ports.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Spanning Tree** | Turns spanning tree on or off. | A switch: **Enabled**, **Disabled** (default). |
| **Protocol** | The spanning tree version. RSTP settles faster. | STP (802.1D) (default), RSTP (802.1w). |
| **Bridge Priority** | The router's priority in the election of the root bridge. The lowest value wins. | 0–61440, in steps of 4096. Default 32768. |
| **Hello Time** | Time between spanning tree messages. | 1–10 s. Default 2. |
| **Forward Delay** | Time a port spends listening and learning before it forwards. | 4–30 s. Default 15. |
| **Max Age** | How long a message stays valid. It must be at least 2 × (Hello Time + 1) and at most 2 × (Forward Delay − 1). | 6–40 s. Default 20. |

Leave a box empty to use its default.

**Per port.** There is one row for each link of the LAN, labelled with the router's own short name for
it: all five Ethernet ports, including a port set to a mode other than bridge, and any other link the
LAN includes. Each row has a cost box, a priority box and three choices:

| Setting | What it does | Values |
|---|---|---|
| Cost | The path cost of the port. Lower cost paths are preferred. | 1–200000000. |
| Priority | The port's priority when two paths cost the same. | 0–240, in steps of 16. Default 128. |
| **Edge** | The port leads to an end device, never to a switch. With RSTP, an edge port forwards at once. | Edge: yes, Edge: no. |
| **BPDU guard** | Shuts the port when a spanning tree message arrives on it. Use it on user ports that must never face another switch. | BPDU guard: yes, BPDU guard: no. |
| **Root guard** | Stops the port from becoming the path to the root bridge. | Root guard: yes, Root guard: no. |

Click **Save** to apply. The **Status** box under the settings shows whether spanning tree is on, the
router's bridge ID and the root bridge's ID (with "this unit is the root" when the router is the root),
and the state, cost and priority of each port.

> [!WARNING]
> When you turn spanning tree on, LAN ports can stop forwarding for up to 30 seconds while the tree
> settles. A port shut by BPDU guard stays down until the router restarts.

## Protect the LAN against loops

1. Go to **Network > Spanning Tree**.
2. Turn on the **Spanning Tree** switch and set **Protocol** to **RSTP (802.1w)**.
3. Leave the timers empty to use their defaults.
4. On ports that lead only to computers, set **Edge: yes** and **BPDU guard: yes**.
5. Click **Save**.

To make the router the root bridge, give it a lower **Bridge Priority** than every switch, for
example `4096`.

## Related

- [Link Aggregation](@network/link-aggregation): use two cables to one switch without a loop.
