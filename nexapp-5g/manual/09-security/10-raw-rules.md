---
title: Raw Rules
description: Drop known-bad traffic very early, or exempt traffic from connection tracking. For advanced users.
menu: Security > Raw Rules
---

> [!WARNING]
> **This is an advanced page.** Raw rules act before the router's firewall and NAT. A wrong rule can cut traffic for the whole network, including your own access to the router. Use the other Security pages unless you know you need this one.

Raw rules act on packets before the router tracks connections. Because of that they are stateless: they look at each packet on its own, without knowing which connection it belongs to. Use them for two jobs:

- Drop traffic from known-bad sources as early as possible, for example during a flood of traffic.
- Exempt traffic from connection tracking (**notrack**).

## Rule settings

Each row is one rule. Rules are applied in the order shown, from the top. Up to 64 rules.

| Column | What it does | Values |
|---|---|---|
| **Chain** | Which packets the rule looks at. **prerouting**: packets that arrive at the router on any interface, whether for the router or to pass through it. **output**: packets the router itself sends. | **prerouting**, **output** |
| **Action** | What to do with matching packets. **drop** discards them. **notrack** lets them pass without connection tracking. | **-** (none), **drop**, **notrack**. A row with **-**, **Protocol** **any** and all boxes empty is not used. A row with **-** and anything filled in is refused: choose an action. |
| **Protocol** | The protocol to match. | **any**, **tcp**, **udp**, **icmp** |
| **Source** | The source address. | An IPv4 or IPv6 address, with a mask if needed, for example `198.51.100.0/24`. Empty = any. |
| **Destination** | The destination address. | Same format as **Source**. Empty = any. |
| **Src port** | The source port. **tcp** and **udp** only. | A port (`N`) or a range written with a colon (`N:M`), for example `1000:2000`. Empty = any. |
| **Dst port** | The destination port. **tcp** and **udp** only. | Same format as **Src port**. |
| **Interface** | For **prerouting**, the interface the packet arrives on; for **output**, the interface it leaves on. A `+` at the end matches every interface whose name starts with the text before it. | Empty = any. This box takes the router's internal interface names; leave it empty unless Nexapp support gives you a name. |

## Buttons

| Button | What it does |
|---|---|
| **Add rule** | Adds an empty row. |
| **Remove** | On each row: clears the row so that the rule is deleted when you click **Save**. |
| **Save** | Checks and stores all rows. If a row is not valid, the router names the row and changes nothing. |
| **Refresh** | Reloads the page and discards changes you have not saved. |

To delete a rule, click **Remove** on its row, then click **Save**.

## Before you add a rule

- **A drop here also drops replies.** If you drop a source address, connections that you start to that address fail too.
- **notrack traffic bypasses NAT and the stateful firewall.** Devices on the LAN that reach the internet through NAT cannot use a connection that is not tracked.

## Drop a known-bad network early

1. Go to **Security > Raw Rules** and click **Add rule**.
2. Set **Chain** to **prerouting**, **Action** to **drop** and **Protocol** to **any**.
3. Enter the network in **Source**, for example `198.51.100.0/24`.
4. Leave the other boxes empty.
5. Click **Save**.

## Related

- [Address Lists](@security/address-lists): block lists of addresses with stateful rules.
- [Rate Limits](@security/rate-limits): drop traffic that goes over a set rate.
- [Mangle Rules](@security/mangle-rules): the other advanced page.
