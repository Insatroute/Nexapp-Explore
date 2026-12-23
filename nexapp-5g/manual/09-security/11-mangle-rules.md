---
title: Mangle Rules
description: Mark or change packets as they pass the router, for policy routing, QoS, DSCP, TTL and TCP MSS. For advanced users.
menu: Security > Mangle Rules
---

> [!WARNING]
> **This is an advanced page.** Mangle rules change packets as they pass the router. A wrong rule can disturb or cut traffic for the whole network, including your own access to the router. Use this page only if you know you need it.

Mangle rules change packets as they pass the router. They can:

- set packet marks and connection marks, for policy routing or QoS;
- set the DSCP value (traffic class) of packets;
- set, raise or lower the TTL;
- set or clamp the TCP MSS (maximum segment size).

## How the rules work

- Each rule belongs to a chain. Rules of one chain run in number order. Up to 64 rules.
- A matching rule does not stop the other rules: every rule that matches is applied.
- Marks may only use the bits `0x1e`, that is values from `0x2` to `0x1e`. The router uses the other mark bits for its own features.
- The MSS actions need **Protocol** set to tcp. They work in the **forward**, **output** and **postrouting** chains, on connection set-up packets only.

## Rule settings

Each row is one rule. Empty boxes match anything.

| Column | What it does | Values |
|---|---|---|
| **No.** | The rule's number. Rules of one chain run in this order. | 1–64. Optional: empty = the lowest free number. The same number cannot be used twice. |
| **Chain** | Where in the router the rule acts. **prerouting**: packets as they arrive. **input**: packets for the router itself. **forward**: packets passing through. **output**: packets the router sends. **postrouting**: packets as they leave. | **prerouting**, **input**, **forward**, **output**, **postrouting** |
| **Protocol** | The protocol to match. | **any**, **tcp**, **udp**, **icmp**. Ports need tcp or udp. |
| **Source** | The source address. | An IPv4 address, with a mask if needed, for example `10.1.1.0/24`. |
| **Destination** | The destination address. | Same format as **Source**. |
| **Src port** / **Dst port** | The source and destination port. tcp or udp only. | A port (`N`) or a range (`N-M`). |
| **In if** / **Out if** | The interface the packet arrives on or leaves on. **In if** cannot be used in the **output** and **postrouting** chains, **Out if** not in **prerouting** and **input**. | These boxes take the router's internal interface names; leave them empty unless Nexapp support gives you a name. |
| **Packet mark** | Match packets that carry this mark. | `V` or `V/M`, for example `0x4` or `0x4/0x1e`. |
| **Conn mark** | Match packets whose connection carries this mark. | Same format as **Packet mark**. |
| **DSCP match** | Match packets with this DSCP value. | 0–63, or a name: `cs0` to `cs7`, `af11` to `af43`, `ef`. |
| **Action** | What to do with matching packets. | See the next table. **-** = none: a row with **-** and all boxes empty is not used. |
| **Value** | The value for the action. | See the next table. |

| Action | What it does | Value |
|---|---|---|
| **set-mark** | Sets the packet mark. | A mark `V` or `V/M`, bits `0x1e` only. |
| **set-connmark** | Sets the connection mark. | A mark `V` or `V/M`, bits `0x1e` only. |
| **save-connmark** | Copies the packet mark to the connection mark. | Empty. |
| **restore-connmark** | Copies the connection mark to the packet mark. | Empty. |
| **set-dscp** | Sets the DSCP value. | 0–63, or a name: `cs0` to `cs7`, `af11` to `af43`, `ef`. |
| **set-ttl** | Sets the TTL. | 1–255. |
| **inc-ttl** | Raises the TTL by the value. | 1–255. |
| **dec-ttl** | Lowers the TTL by the value. | 1–255. |
| **set-mss** | Sets the TCP MSS. | 88–9000. |
| **clamp-mss** | Fits the TCP MSS to the path MTU. | Empty. |

Below the table, the read-only **Rule hits** box shows how many packets and bytes each rule has matched.

## Buttons

| Button | What it does |
|---|---|
| **Add rule** | Adds an empty row. |
| **Remove** | On each row: clears the row so that the rule is deleted when you click **Save**. |
| **Save** | Checks and stores all rows. If a row is not valid, the router names the row and changes nothing. |
| **Refresh** | Reloads the page, with new **Rule hits**, and discards changes you have not saved. |

To delete a rule, click **Remove** on its row, then click **Save**.

## Fit the TCP MSS on traffic through the router

Clamping the MSS helps when large downloads stall over a link or tunnel with a smaller MTU.

1. Go to **Security > Mangle Rules** and click **Add rule**.
2. Leave **No.** empty. Set **Chain** to **forward** and **Protocol** to tcp.
3. Set **Action** to **clamp-mss** and leave **Value** empty.
4. Click **Save**.

## Give a VoIP phone's traffic a priority class

This example sets DSCP `ef` (expedited forwarding) on all traffic from the phone at `192.168.6.40`.

1. Go to **Security > Mangle Rules** and click **Add rule**.
2. Set **Chain** to **forward**.
3. Enter `192.168.6.40` in **Source**.
4. Set **Action** to **set-dscp** and enter `ef` in **Value**.
5. Click **Save**.
6. Make a call, click **Refresh**, and check in **Rule hits** that the rule counts packets.

## Related

- [Policy Routing](@forward/policy-routing): choose the route for traffic.
- [QoS](@network/qos): prioritise traffic.
- [Raw Rules](@security/raw-rules): the other advanced page.
