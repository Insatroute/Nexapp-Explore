---
title: Parameter Select
description: Keep one interface in use, check it by its state or by ping, and move to the next rule's interface when the check fails.
menu: Network > Parameter Select
---

Parameter Select keeps one interface in use, for example a cellular profile or a tunnel, and moves
to the next one when it fails. Each rule names an interface and how to check it: by its state, or by
sending pings to an address. Only one rule is in use at a time. The list holds up to 10 rules.

## How the router uses the rules

- While at least one rule is switched on, the router starts with the switched-on rule that has the
  lowest **Rule Name** number. It turns on the interface of that rule and turns off the interfaces of
  all the other rules.
- It checks the interface of the rule in use every **Interval** seconds. When the check fails
  **Retry Times** times in a row, the router moves to the switched-on rule with the next higher
  number. After the highest, it goes back to the lowest. It turns off the interface of the rule it
  leaves and turns on the interface of the new rule.
- When a rule has been in use for longer than its **Running Timeout**, the router goes back to the
  switched-on rule with the lowest number. Without a **Running Timeout**, a rule stays in use until
  its check fails.
- The router saves the configuration after each move. The interface's own page shows it on or off,
  and this stays after a restart.

> [!WARNING]
> Each time Parameter Select starts, for example when the router restarts, it also turns off the
> interfaces named in rules that are switched off. Do not name the link you manage the router through
> in a rule unless Parameter Select may turn it off.

> [!TIP]
> To switch the internet link when a link fails, use [Link Backup](@network/link-backup).

## The rule list

Each row shows one rule: its number, interval, retry times, running timeout, the interface it checks
and the check method, with **Mod**, **Del** and a switch that turns the rule on (**Enabled**) or off
(**Disabled**). **Add** creates a rule. **Refresh**
reloads the list.

## Settings

**Basic Settings**

| Setting | What it does | Values |
|---|---|---|
| **Status** | Turns the rule on or off. | A switch: **Enabled**, **Disabled**. |
| **Rule Name** | The rule number. The lowest number is used first. A new rule with the number of an existing rule replaces it. Fixed once the rule exists. | 0–9. Required. |
| **Interval** | The time between two checks of the rule in use. | 1–512 s. Default 60. |
| **Retry Times** | How many checks in a row must fail before the router moves to the next rule. | 1–512. Default 3. |
| **Running Timeout** | How long this rule stays in use before the router goes back to the rule with the lowest number. Leave it empty to keep the rule until its check fails. | 1–65535 s. Optional. |

**select an interface to check**

| Setting | What it does | Values |
|---|---|---|
| **Interface Name** | The interface to check. | A cellular profile, a tunnel, a VPDN link, an IPsec link, or the OpenVPN link when it is on. The LAN is listed only when **Check Method** is icmp. |
| **Check Method** | state: the check fails when the interface is down. icmp: the router pings **Destination IP**, and the check fails when no reply comes back. The ping follows the router's normal routes, not necessarily the checked interface, so choose an address that is reached only through that interface. | state, icmp. |
| **Destination IP** | The address to ping. Shown when **Check Method** is icmp. | An IP address. Required. |

Click **Save** to store the rule, or **Return** to go back without saving.

## Related

- [Link Backup](@network/link-backup): switch to a backup internet link.
- [Performance SLA](@network/performance-sla): choose a link by its quality.
