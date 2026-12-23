---
title: Address Lists
description: Keep named lists of IPv4 addresses, such as a block list or trusted hosts, and accept or drop them before the IP, MAC and Domain filters.
menu: Security > Address Lists
---

An address list is a named set of IPv4 addresses, for example a list of addresses to block or a list of trusted hosts. Simple rules on the same page accept or drop the traffic of a list. The lists are kept in the router's configuration and restored when it starts.

## Address Lists

Each row is one entry. Entries with the same **List name** form one list.

| Column | What it does | Values |
|---|---|---|
| **List name** | The list the entry belongs to. | Starts with a letter; then letters, digits, `_` and `-`. Up to 24 characters. |
| **Address** | The address or addresses. | A host (`10.1.1.5`), a network (`10.1.2.0/24`) or a range (`10.1.3.1-10.1.3.50`). |
| **Timeout (s)** | Optional. The entry expires this many seconds after it was loaded. Any change to the lists starts the time again. | 1–2147483. Empty = the entry does not expire. |

Up to 256 entries in up to 32 lists.

## Rules

| Column | What it does | Values |
|---|---|---|
| **List name** | The list the rule uses. | The name of a list. |
| **Chain** | Which traffic the rule looks at. **input**: traffic to the router. **forward**: traffic through the router. | **input**, **forward** |
| **Match** | Whether the list is compared with the source address or the destination address. | **source**, **destination** |
| **Action** | What to do with matching traffic. | **accept**, **drop** |

Up to 64 rules. A new rule row starts as **input**, **source**, **accept**.

The router checks these rules before the rules of IP Filter, MAC Filter, Domain Filter and Access Control. When an **accept** rule matches, those pages do not check the traffic. The Zone Firewall and Rate Limits are checked before these rules: an **accept** rule here does not let through traffic that they drop.

> [!WARNING]
> Because these rules come first, a **drop** rule here blocks the traffic even when another page allows it. Never put your own management PC's address in a list that a **drop** rule with **input** uses, or you lose access to the router.

## Buttons

| Button | What it does |
|---|---|
| **Add entry** | Adds an empty row to **Address Lists**. |
| **Add rule** | Adds an empty row to **Rules**. |
| **Remove** | On each row of both tables: clears the row so that it is deleted when you click **Save**. |
| **Save** | Checks and stores both tables. If a row is not valid, the router names the row and saves nothing. |
| **Refresh** | Reloads the page and discards changes you have not saved. |

To delete an entry or a rule, click **Remove** on its row, then click **Save**.

## Block a list of addresses

This example blocks the network `198.51.100.0/24` and the host `203.0.113.7` from reaching the router and the devices behind it.

1. Go to **Security > Address Lists**.
2. Click **Add entry**. Enter `blocked` in **List name** and `198.51.100.0/24` in **Address**.
3. Click **Add entry**. Enter `blocked` in **List name** and `203.0.113.7` in **Address**.
4. Click **Add rule**. Enter `blocked`, and set **Chain** to **input**, **Match** to **source** and **Action** to **drop**.
5. Click **Add rule**. Enter `blocked`, and set **Chain** to **forward**, **Match** to **source** and **Action** to **drop**.
6. Click **Save**.

To block an address for a limited time only, enter the time in **Timeout (s)**, for example `3600` for one hour.

## Related

- [IP Filter](@security/ip-filter): rules by address, protocol and port.
- [Zone Firewall](@security/zone-firewall): control traffic between networks.
- [Rate Limits](@security/rate-limits): drop traffic that goes over a set rate.
