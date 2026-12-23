---
title: IP Filter
description: Accept or drop IPv4 traffic to the router or through it, by protocol, address and port.
menu: Security > IP Filter
---

IP Filter checks IPv4 traffic against simple rules. It has two tables, and each has its own rules and its own **Filter mode**:

- **INPUT Filter**: traffic addressed to the router itself, for example the web interface or a ping to the router.
- **FORWARD Filter**: traffic that passes through the router, for example from a LAN device to the internet.

For IPv6 traffic, use [IPv6 Filter](@security/ipv6-filter).

## The rule tables

| Column | Shows |
|---|---|
| **Action** | What the rule does with matching traffic: `permit` (accept) or `deny` (drop). |
| **Protocol** | The protocol the rule matches. |
| **SRC Address** | The source address or network. |
| **Source Port** | The source port or port range, if any. |
| **Destination IP** | The destination address or network. In **INPUT Filter**: the router interface the rule applies to, or `any`. |
| **Destination Port** | The destination port or port range, if any. |
| **Operation** | **Mod** changes the rule, **Del** deletes it. |

At the bottom of the page: **Add** opens the rule form, **Refresh** reloads the page.

Each table holds up to 20 rules.

## Filter mode

Each table has a **Filter mode** with two buttons. The button of the mode in use is greyed out.

| Mode | What it does |
|---|---|
| **Black List** (default) | All traffic is allowed, except what a Drop rule matches. |
| **White List** | All traffic is dropped, except what an Accept rule matches. The router keeps this block at the end of the table by itself; you do not add it. |

When you click the other mode, the router asks you to confirm: "The next step will lead to opposite rules". Click **OK** to switch.

> [!CAUTION]
> **White List on INPUT Filter can lock you out of the router.** As soon as you switch, the router drops all traffic to itself that no Accept rule matches, including your own connection to the web interface. Always add an Accept rule for your own PC first, and follow the steps in **Allow only your admin PC to reach the router** below.

## Rule settings

Click **Add** (or **Mod** on a rule) to open the form. The settings are under **Basic Settings**.

| Setting | What it does | Values |
|---|---|---|
| **Type** | The table the rule goes into. | **Input** (default): traffic to the router. **Forward**: traffic through the router. |
| **Default Action** | What the rule does with matching traffic. | **Accept** (default), **Drop** |
| **Mirror Rule** | Forward rules only, and only when you add a rule. **En** also adds a reverse rule with source and destination swapped, so both directions are covered. | **En**, **Dis** (default) |
| **Protocol** | The protocol to match. | **all**, **tcp**, **udp**, **icmp** |
| **Source IP** | Where the traffic comes from. | One address (`192.168.6.20`), a network (`192.168.6.0/24`) or `any`. Required. |
| **Source Port** | The source port. Hidden for **icmp**. | 1–65535, or a range such as `1000-2000`. Leave empty for any port. |
| **Destination Type** | Input rules only. **any** matches traffic to any of the router's addresses; **interface** limits the rule to one router interface. | **interface** (default), **any** |
| **Interface** | Input rules only, when **Destination Type** is **interface**. The router interface the rule applies to. | The router's physical and VPN interfaces. |
| **Destination IP** | Forward rules only. Where the traffic goes. | Same format as **Source IP**. Required. |
| **Destination Port** | The destination port. Hidden for **icmp**. | 1–65535, or a range such as `1000-2000`. Leave empty for any port. |

Click **Save** to store the rule, or **Return** to go back without saving.

## Block one device from the internet

1. Go to **Security > IP Filter** and click **Add**.
2. Set **Type** to **Forward** and **Default Action** to **Drop**.
3. Set **Protocol** to **all**.
4. Enter the device's address in **Source IP**, for example `192.168.6.50`.
5. Enter `any` in **Destination IP**.
6. Click **Save**.
7. Check that **Filter mode** of the **FORWARD Filter** is **Black List**.

> [!NOTE]
> The rule follows the IP address, not the device. If the device can get a different address, block it by MAC address instead: see [MAC Filter](@security/mac-filter).

## Allow only your admin PC to reach the router

This blocks all access to the router itself except from the PCs you allow. Follow the steps in this order.

1. Find the IPv4 address of your admin PC, for example `192.168.6.10`. Make sure this address does not change, for example by giving the PC a fixed address.
2. Go to **Security > IP Filter** and click **Add**.
3. Set **Type** to **Input**, **Default Action** to **Accept** and **Protocol** to **all**.
4. Enter your PC's address in **Source IP**: `192.168.6.10`.
5. Set **Destination Type** to **any**, then click **Save**.
6. Add Accept rules for everything else that must still reach the router itself. Think, for example, of other admin PCs, LAN devices that get their address from the router's DHCP server or use the router as their DNS server, VPN connections that arrive from the internet, and the answers to the router's own requests, such as those from its DNS and time servers.
7. Check that your rules are listed in the **INPUT Filter** table.
8. In **INPUT Filter**, click **White List**, then click **OK** to confirm.
9. Reload the page on your admin PC to check that you still have access. Then check from another device that it can no longer open the web interface.

> [!CAUTION]
> If no Accept rule matches your PC when you switch to **White List**, you lose access at once and cannot switch back from the web interface. See [Cannot reach the router](@troubleshooting/cannot-reach-the-router).

## Related

- [IPv6 Filter](@security/ipv6-filter): the same job for IPv6 traffic.
- [MAC Filter](@security/mac-filter): accept or drop devices by MAC address.
- [Access Control](@security/access-control): turn the router's management services on or off.
- [Zone Firewall](@security/zone-firewall): control traffic between whole networks, with schedules.
