---
title: Performance SLA
description: Measure the quality of the internet links and send chosen traffic over the best link.
menu: Network > Performance SLA
---

Performance SLA measures each link with pings to a server: latency, jitter and packet loss. Rules then
send matching traffic out of a link you choose, or of the link that best meets your targets. The rule
table shows the link each rule uses now.

## Base settings

The **Performance SLA Base** section sets how links are measured.

| Setting | What it does | Values |
|---|---|---|
| **Protocol** | The test method. | ping. |
| **Server** | The address the router pings to measure the links. | An IP address on the internet that answers ping. |
| **SLA Target** | enable: judge each link against the three thresholds below. | enable, disable. |
| **Latency Threshold(ms)** | The highest latency a link may have. | 1–65535 ms. |
| **Jitter Threshold(ms)** | The highest jitter a link may have. | 1–65535 ms. |
| **Packet Loss(%)** | The highest packet loss a link may have. | A percentage. |
| **Check Interval (s)** | The time between two measurements. | 1–65535 s. |
| **Failures Before Inactive** | How many failed checks in a row take a link out of use. | 1–65535. |
| **Auto Update Static Route** | enable: the router updates static routes from the result. | enable, disable. |

**Save** applies the base settings. **Refresh** reloads the page.

## Rules

The **Rule table** lists each rule's **Name**, **Source**, **Destination** and **Outgoing Mode**, with its **Current Interface**. **Add** creates a rule; **mod** and
**del** on a row edit and delete it. The table holds up to 10 rules.

| Setting | What it does | Values |
|---|---|---|
| **Name** | The rule's name. Fixed once the rule exists. | Letters and digits, up to 8. Required. |
| **Source** | The traffic's source network. | A network, for example `192.168.6.0/24`. Required. |
| **Destination** | The traffic's destination network. | A network, for example `203.0.113.0/24`. Required. |
| **Protocol** | The traffic's protocol. | all, tcp, udp. |
| **Port** | The traffic's port, for tcp or udp. | 1–65535, or `none` for any port. Required: a rule without a port is not saved. |
| **Outgoing Mode** | How the link is chosen. manual: always **Manual Interface**. qua: the link with the best quality. lowest_cost: the link with the lowest cost. max_bandwidth: the link with the most bandwidth. | manual, qua, lowest_cost, max_bandwidth. |
| **Manual Interface** | The link for manual mode. | A router interface. |

## Send voice traffic over the best link

1. Go to **Network > Performance SLA**.
2. Enter a **Server** on the internet that answers ping, and set **SLA Target** to **enable**.
3. Enter **Latency Threshold(ms)** `150`, **Jitter Threshold(ms)** `30` and **Packet Loss(%)** `2`.
4. Enter **Check Interval (s)** `5` and **Failures Before Inactive** `3`. Click **Save**.
5. Click **Add** and enter **Name** `voice`, **Source** `192.168.6.0/24`, **Destination** the network of
   your voice provider, for example `203.0.113.0/24`, **Protocol** **udp** and **Port** `none`.
6. Set **Outgoing Mode** to **qua** and click **Save**.
7. Check **Current Interface** in the rule table.

## Related

- [Link Backup](@network/link-backup): move all traffic to a backup link.
- [Load Balance](@network/load-balance): share traffic over several links.
