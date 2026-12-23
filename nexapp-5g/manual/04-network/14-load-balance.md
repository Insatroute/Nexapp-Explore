---
title: Load Balance
description: Share internet traffic over the cellular link, an Ethernet line and VPN links at the same time.
menu: Network > Load Balance
---

Load Balance spreads traffic over several links at once and gives each link a share. The router
tests each link with pings and stops using a link that fails.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Load Balance Status** | Turns load balancing on or off. Takes effect as soon as you flip it. | A switch: **Enabled**, **Disabled**. |
| **Session Base** | Spreads connections over the links: each connection stays on one link. | Enable, Disable. |
| **Packet Base** | Spreads single packets over the links. | Enable, Disable. |

Only one of **Session Base** and **Packet Base** can be on. **Save** applies the settings, **Add**
adds a link and **Refresh** reloads the page.

The table under the settings lists each link with its **Gateway**, **Check IP or Domain**, **Normal
Interval**, **timeout**, **Retry Times** and **Ratio**. **Del** removes a link.

**Each link** (click **Add**):

| Setting | What it does | Values |
|---|---|---|
| **Interface Name** | The link. Adding a link that is already in the table replaces it. | **modem** (the cellular modem), **modem2** (a second modem, if fitted), port ETH0 (under its name from the **Interface Name** column of **Network > Ethernet**), or a VPN link. |
| **Gateway** | The next router on the link, for port ETH0. Shown only when **Interface Name** is port ETH0. | An IPv4 address. Optional. |
| **Check IP or Domain** | The address the router pings through the link to test it. | An IP address or domain name, up to 64 characters. |
| **Normal Interval** | The time between two tests. | 5–600 seconds. |
| **timeout** | How long the router waits for each ping answer. | 1–10 seconds. |
| **Retry Times** | How many tests in a row must fail before the link is taken out of use. | 1–10. |
| **Session Ratio** | The link's share of the traffic. | 1–100 %. |

Fill in all four of **Check IP or Domain**, **Normal Interval**, **timeout** and **Retry Times**, or
leave all four empty: with them empty, the router does not test the link.

Click **Save** to add the link, or **Return** to go back without saving.

## Share traffic between 5G and an Ethernet line

1. Set port ETH0 to **wan-static** (or **wan-dhcp**) on [Ethernet](@network/ethernet) and connect it to
   your line.
2. Go to **Network > Load Balance** and turn on the **Load Balance Status** switch. While it is off,
   every other control on the page, including **Add** and **Save**, is greyed out.
3. Click **Add**. Set **Interface Name** to **modem**, enter a **Check IP or Domain** on the internet that answers
   ping, **Normal Interval** `10`, **timeout** `2`, **Retry Times** `3` and **Session Ratio** `30`.
   Click **Save**.
4. Click **Add** again. Set **Interface Name** to port ETH0, enter its **Gateway** (from your provider),
   the same check values, and **Session Ratio** `70`. Click **Save**.
5. Set **Session Base** to **Enable** and click **Save**.

> [!NOTE]
> Use **Session Base** for normal internet use. With **Packet Base**, the packets of one connection
> leave over different links with different public addresses, which many web sites and VPNs reject.

## Related

- [Link Backup](@network/link-backup): use a second link only when the first fails.
- [Performance SLA](@network/performance-sla): choose a link by quality.
