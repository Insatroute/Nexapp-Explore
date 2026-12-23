---
title: Link Backup
description: Switch internet traffic to a backup link when the main link fails, for example from an Ethernet line to 5G.
menu: Network > Link Backup
---

Link Backup watches your internet links and moves traffic to a backup link when the main link fails.
Each link is a rule. The router tests a link by sending pings to an address through it.

- Rule **0** is the main link, or a backup. Rules **1** to **9** are backup links only.
- With several backup links, the smaller rule number has the higher priority.
- The list holds up to 10 rules.

## The rule list

| Column | Shows |
|---|---|
| **Rule Name** | The rule number, 0 to 9. |
| **Running Mode** | main or backup. |
| **Backup Mode** | cold or hot. |
| **Operation** | **Mod** edits the rule. **Del** deletes it. The switch turns it on (**Enabled**) or off (**Disabled**). |

**Add** creates a rule. **Refresh** reloads the list.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Status** | Turns the rule on or off. For a saved rule it takes effect as soon as you flip it. | A switch: **Enabled**, **Disabled**. |
| **Rule Name** | The rule number. A new rule with the number of an existing rule replaces it. | 0–9. Required. |
| **Running Mode** | main: the normal link. backup: used when the links before it fail. Rules 1 to 9 are always backup. | main, backup. |
| **Backup Mode** | How the backup link is kept. Rule 0 as main is always hot. | cold (default), hot. |
| **Running Timeout** | For the main link: how long it must work again before traffic moves back to it. For a backup link: the shortest time traffic stays on it. | 1–65535 s. Optional. |
| **Interface Name** | The link the rule watches. | A cellular profile (**modem** followed by the profile's name), one of the two Wi-Fi links for station mode (2.4 GHz first, then 5 GHz), or an Ethernet port in a WAN mode (under its name from the **Interface Name** column of [Ethernet](@network/ethernet)). Required. |
| **Check IP or Domain** | The address the router pings through the link to test it. | An IP address or a domain name, up to 64 characters. |
| **Normal Interval** | The time between two tests. | 1–65535 s. |
| **Retry Times** | How many tests in a row must fail before the link counts as down. | 1–65535. |

The router tests the link only when **Check IP or Domain**, **Normal Interval** and **Retry Times** are
all filled in. If one of them is empty, the rule is saved without a test.

Use each interface in one rule only.

> [!TIP]
> For **Check IP or Domain**, choose an address on the internet that always answers ping, such as a
> public DNS server. Do not use an address on your own network: it answers even when the internet
> link is down.

## Use Ethernet WAN with 5G as backup

The Ethernet line is the main link. When it fails, traffic moves to the cellular link, and it moves back
when the line works again.

1. Set up the cellular link and check that it connects: see [Modem](@network/modem). Note the
   profile's **Interface Name**, for example `sim1`.
2. Set an Ethernet port, for example ETH1, to **wan-dhcp** (or **wan-static** or **wan-pppoe**) and
   **Zone** **WAN** on [Ethernet](@network/ethernet). Connect it to your line and check that its
   **Status** is up. Note its name in the **Interface Name** column.
3. On [Network Type](@network/network-type), set **Default Route** to the Ethernet port and click
   **Save**.
4. Go to **Network > Link Backup** and click **Add**. Enter the main link:
   - **Rule Name** `0`, **Running Mode** **main**.
   - **Running Timeout** `60`: traffic returns to the line after it has worked for 60 seconds.
   - **Interface Name**: the Ethernet port.
   - **Check IP or Domain**: an internet address that answers ping.
   - **Normal Interval** `10` and **Retry Times** `3`.
5. Click **Save**. In the list, check rule 0's switch. If it shows **Disabled**, turn it on.
6. Click **Add** again and enter the backup link:
   - **Rule Name** `1` (**Running Mode** is backup).
   - **Backup Mode** **hot**.
   - **Running Timeout** `60`.
   - **Interface Name**: the cellular profile, **modem** followed by its name.
   - **Check IP or Domain**, **Normal Interval** `10` and **Retry Times** `3`.
7. Click **Save**. Make sure rule 1 is on as well.
8. Test it: unplug the Ethernet line. After about 30 seconds (3 failed tests 10 seconds apart),
   [Status > Routing Table](@status/routing-table) shows the default route on the cellular link. Plug
   the line back in: traffic returns to it after the **Running Timeout**.

> [!NOTE]
> With these values a failure is noticed after about **Normal Interval** × **Retry Times** seconds.
> Shorter intervals switch faster but send more test traffic, which also counts against the SIM's data
> allowance when the cellular link is tested.

## Use 5G with an Ethernet line as backup

Do the same with the links swapped: rule 0 (**main**) is the cellular profile, rule 1 (**backup**) is
the Ethernet port, and **Default Route** on **Network Type** stays **modem**.

## Related

- [Load Balance](@network/load-balance): use several links at the same time.
- [Status > Routing Table](@status/routing-table): which link carries traffic now.
