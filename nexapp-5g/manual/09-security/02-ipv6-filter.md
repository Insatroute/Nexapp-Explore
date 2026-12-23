---
title: IPv6 Filter
description: Accept or drop IPv6 traffic to the router or through it, and open single IPv6 servers to the internet.
menu: Security > IPv6 Filter
---

IPv6 Filter holds the router's IPv6 firewall rules. You edit the rules directly in a table: one row per rule. For IPv4 traffic, use [IP Filter](@security/ip-filter).

## How the rules work

- The router checks the rules from the top row down. The first rule that matches decides.
- **permit** accepts the packet and skips the rest of the router's IPv6 firewall. IPv6 has no NAT, so a **permit** rule for traffic from the internet opens an inbound "pinhole": devices on the internet can then reach that LAN address directly.
- **deny** drops the packet.
- Traffic that matches no rule is handled as normal.
- Neighbour discovery and router advertisements sent to the router itself are always accepted. A rule cannot block them.
- The table holds up to 128 rules.

## Rule settings

| Column | What it does | Values |
|---|---|---|
| **Action** | What the rule does with matching traffic. | **permit**, **deny** |
| **Chain** | Which traffic the rule looks at. **forward**: traffic through the router. **input**: traffic to the router itself. | **forward**, **input** |
| **Protocol** | The protocol to match. | **all**, **tcp**, **udp**, **icmpv6** |
| **Source** | Where the traffic comes from. | An IPv6 address with an optional prefix, for example `2001:db8:1:2::50` or `2001:db8::/32`. Empty = any. |
| **Destination** | Where the traffic goes. | Same format as **Source**. Empty = any. |
| **Source port** | The source port. **tcp** and **udp** only. | A port (`N`) or a range (`N-M`), 1–65535. Empty = any. |
| **Dest. port** | The destination port. **tcp** and **udp** only. | Same format as **Source port**. Empty = any. |

A new row starts as **permit**, **forward**, **all** with all boxes empty.

> [!IMPORTANT]
> A row that is **permit**, **forward**, **all** with every box empty counts as unused and is not saved. To keep such a rule (permit everything through the router), type `any` in **Source**.

## Buttons

| Button | What it does |
|---|---|
| **Add rule** | Adds an empty row to the table. |
| **Remove** | On each row: clears the row so that it is deleted when you click **Save**. |
| **Save** | Checks and stores all rows. If a row is not valid, the router names the row and changes nothing. |
| **Refresh** | Reloads the page and discards changes you have not saved. |

To delete a rule, click **Remove** on its row, then click **Save**.

## Let the internet reach one IPv6 server on the LAN

This example opens HTTPS (TCP port 443) to the LAN server `2001:db8:1:2::10`.

1. Go to **Security > IPv6 Filter** and click **Add rule**.
2. In the new row, set **Action** to **permit**, **Chain** to **forward** and **Protocol** to **tcp**.
3. Enter `2001:db8:1:2::10` in **Destination** and `443` in **Dest. port**. Leave **Source** empty to allow any address on the internet.
4. Click **Save**.

> [!WARNING]
> A **permit** rule makes the server reachable from the whole internet on that port. Open only the ports the server needs, and only to the server's own address, not to a whole prefix.

## Block one LAN device from the internet over IPv6

1. Go to **Security > IPv6 Filter** and click **Add rule**.
2. Set **Action** to **deny**, **Chain** to **forward** and **Protocol** to **all**.
3. Enter the device's IPv6 address in **Source**, for example `2001:db8:1:2::50`.
4. Check that no **permit** row higher in the table also matches the device's traffic. The first match decides, so such a row would let the traffic through.
5. Click **Save**.

## Related

- [IP Filter](@security/ip-filter): the same job for IPv4 traffic.
- [Access Control](@security/access-control): turn the router's management services on or off, for IPv4 and IPv6.
- [IPv6 LAN](@ipv6/lan): the router's IPv6 settings for the LAN.
