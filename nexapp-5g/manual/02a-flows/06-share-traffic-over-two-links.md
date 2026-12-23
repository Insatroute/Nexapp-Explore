---
title: Share traffic over two internet links
description: Use the cellular link and an Ethernet line at the same time, each with its share of the connections.
menu: Network > Load Balance; Network > Ethernet; Status > Traffic Statistics
who: Administrators.
---

Load Balance spreads internet traffic over several links at once and gives each link a share. With **Session Base**, each connection stays on one link. The router tests each link with pings and stops using a link that fails. In this flow the cellular link takes 30% and an Ethernet line on ETH0 takes 70%.

## Who can do it

Administrators. (Guest accounts can open the pages but cannot save.)

## Before you start

- The Ethernet line must be on port **ETH0**, marked WAN on the case: of the Ethernet ports, Load Balance offers ETH0 only. Connect your computer to another port first, then set ETH0 to **wan-static** or **wan-dhcp** and connect the line. See [Use an Ethernet port as the internet link](@flows/use-an-ethernet-internet-link).
- The cellular link must work: see [Connect to the internet over 5G](@flows/connect-over-5g).
- The line's gateway address, from your provider.
- An address on the internet that always answers ping, to test each link.

## Steps

1. Go to **Network > Load Balance**. If the **Load Balance Status** switch shows **Disabled**, turn it on. The other settings and **Add** stay greyed out until it is on.
2. Click **Add**. Set **Interface Name** to **modem**, and enter the **Check IP or Domain**, **Normal Interval** `10`, **timeout** `2`, **Retry Times** `3` and **Session Ratio** `30`. Click **Save**.
3. Click **Add** again. Set **Interface Name** to port ETH0, under its name from the **Interface Name** column of **Network > Ethernet**. Enter its **Gateway**, the same check values, and **Session Ratio** `70`. Click **Save**.
4. Set **Session Base** to **Enable** and click **Save**.

> [!NOTE]
> Use **Session Base** for normal internet use. With **Packet Base**, the packets of one connection leave over different links with different public addresses, which many web sites and VPNs reject. Only one of the two can be on.

## What you see after

- **Success:** the table under the settings lists both links, each with its **Gateway**, **Check IP or Domain**, **Normal Interval**, **timeout**, **Retry Times** and **Ratio**.
- On **Status > Traffic Statistics**, the **Modem** card and the **ETH-0** card both show traffic while LAN devices use the internet.

## Common errors

- **Add** and the settings are greyed out: **Load Balance Status** is off. Turn it on (step 1).
- **Error:** “Basic Settings:Any of the input can not be empty.”: fill in all four of **Check IP or Domain**, **Normal Interval**, **timeout** and **Retry Times**, or leave all four empty. With all four empty, the router does not test the link.
- **Error:** “Session Ratio value is out of range [1 - 100].”: enter a share from 1 to 100.
- A link you added earlier has new values: adding a link that is already in the table replaces it. To change a link, add it again with the new values; to remove it, click **Del**.
- Web sites or a VPN fail with **Packet Base** on: set **Session Base** to **Enable** instead.
- All traffic stays on one link: the other link fails its tests and is out of use. Check that its check address answers ping through that link, and that the port's **Status** is up on **Network > Ethernet**.

## Reference

See [Load Balance](@network/load-balance) for every setting, and [Link Backup](@network/link-backup) to use the second link only when the first fails.
