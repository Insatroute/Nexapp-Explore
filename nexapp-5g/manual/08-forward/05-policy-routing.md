---
title: Policy Routing
description: Send traffic to another gateway or routing table by source, destination, protocol, port, incoming interface or firewall mark.
menu: Forward > Policy Routing
---

Normal routing looks only at where traffic goes. Policy routing can also look at where it comes
from, its protocol and port, the interface it arrives on, or a firewall mark, and send it to another
gateway or routing table. Use it, for example, to send one department's web traffic out of a second
WAN.

Policy routing applies to traffic the router forwards, not to the router's own traffic.

## Rules

Each row of the **Rules** table is one rule. Click **Add rule** for a new row; **Remove** deletes a
row. An empty field means "any".

| Column | What it does | Values |
|---|---|---|
| **ID** | The rule's number. When several rules match, the lowest ID wins. | 1–99. Each ID once. |
| **From** | The source address or network. | `A.B.C.D/M`, for example `10.0.0.0/24`. A single address counts as `/32`. |
| **To** | The destination address or network. | `A.B.C.D/M`, or a single address. |
| **Protocol** | The protocol. | any, tcp, udp, icmp |
| **Port** | The destination port. Needs protocol tcp or udp. | 1–65535 |
| **In interface** | The interface the traffic arrives on. | any, or one of the router's interfaces |
| **Firewall mark** | A mark set by a mangle rule. | `0xV` or `0xV/0xM`, for example `0x10000` |
| **Action** | **table**: look up the route in another routing table. **gateway**: send to a gateway address. | table, gateway |
| **Table / gateway** | The routing table number, or the gateway's address. | Table 1–252, or an IPv4 address. |
| **Out interface** | Action gateway only, optional: the interface to send through. | One of the router's interfaces |

**Save** applies the table. Saving replaces all rules with the rows on the page. If a row is not
valid, the page names it and the reason, for example **Row 2: dport needs proto tcp or udp**, and
changes nothing. **Refresh** reloads the page.

## Send one network's web traffic out of a second WAN

The LAN `192.168.6.0/24` should send its HTTPS traffic through a second WAN, whose gateway is
`10.1.1.1`.

1. Go to **Forward > Policy Routing**.
2. Use an empty row of the **Rules** table, or click **Add rule** for one.
3. Enter **ID** `10` and **From** `192.168.6.0/24`.
4. Choose **Protocol** `tcp` and enter **Port** `443`.
5. Choose **Action** `gateway`, enter `10.1.1.1` in **Table / gateway**, and choose the second WAN in
   **Out interface**.
6. Click **Save**.

## Related

- [Mangle Rules](@security/mangle-rules): set firewall marks for rules to match.
- [Routing](@forward/routing): static routes and simple policy routes.
- [VRF](@forward/vrf): separate routing tables for whole interfaces.
