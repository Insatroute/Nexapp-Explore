---
title: Rate Limits
description: Drop traffic that goes over a set rate, to protect the router and the network from floods.
menu: Security > Rate Limits
---

A rate limit drops traffic that goes over a set number of packets or connections per second. The rate is counted for each source address on its own. It applies both to traffic to the router and to traffic through it. Use it to protect the router and the devices behind it from floods, for example of ping or of login attempts.

## Rule settings

Each row in **Rate Limit Rules** is one rule. Up to 16 rules.

| Column | What it does | Values |
|---|---|---|
| **Name** | A name for the rule. | Up to 15 letters, digits, `_` or `-`. Required. |
| **Count** | What the rate counts. | **packets** (default), **connections** |
| **Rate per second** | The highest rate allowed from one source address. Traffic above it is dropped. | 1–10000. Required. |
| **Protocol** | The protocol to match. | **any**, **tcp**, **udp**, **icmp** |
| **Source address** | Limits the rule to traffic from these sources. | An IPv4 address, with a mask if needed, for example `10.0.0.0/24`. Empty = any. |
| **Port** | The destination port to match. **tcp** and **udp** only. | 1–65535. Empty = any. |

## Buttons

| Button | What it does |
|---|---|
| **Add rule** | Adds an empty row. |
| **Remove** | On each row: clears the row so that the rule is deleted when you click **Save**. |
| **Save** | Checks and stores all rows. If a row is not valid, the router names the row and changes nothing. |
| **Refresh** | Reloads the page and discards changes you have not saved. |

To delete a rule, click **Remove** on its row, then click **Save**.

> [!CAUTION]
> A rate that is too low drops normal traffic too. Start with a generous rate and lower it step by step. Do not limit a protocol or port you use to manage the router so tightly that your own session is cut.

## Limit ping floods

1. Go to **Security > Rate Limits** and click **Add rule**.
2. Enter `ping-limit` in **Name**.
3. Set **Count** to **packets**, **Rate per second** to `10` and **Protocol** to **icmp**.
4. Leave **Source address** and **Port** empty.
5. Click **Save**.

## Related

- [Raw Rules](@security/raw-rules): drop known-bad sources very early.
- [Address Lists](@security/address-lists): block lists of addresses.
- [Access Control](@security/access-control): turn management services on or off.
