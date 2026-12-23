---
title: Set up a backup internet link
description: Make an Ethernet line the main internet link and switch to 5G automatically when the line fails.
menu: Network > Link Backup; Network > Network Type; Status > Routing Table
who: Administrators.
---

Link Backup tests the main link with pings and moves internet traffic to the backup link when the tests fail. Traffic moves back when the main link has worked again for the time you set. In this flow the Ethernet line is the main link and the cellular link is the backup.

## Who can do it

Administrators. (Guest accounts can open the pages but cannot save.)

## Before you start

- Both links must work on their own. Set up the cellular link ([Connect to the internet over 5G](@flows/connect-over-5g)) and note the profile's **Interface Name**, for example `sim1`. Set up the line ([Use an Ethernet port as the internet link](@flows/use-an-ethernet-internet-link)) and note the port's name in the **Interface Name** column of **Network > Ethernet**.
- An address on the internet that always answers ping, such as a public DNS server. Do not use an address on your own network: it answers even when the internet link is down.
- The tests send pings all the time. When the cellular link is tested, they count against the SIM's data allowance.
- The test at the end cuts the internet for about 30 seconds. Pick a quiet time.

## Steps

1. Go to **Network > Network Type**. Check that **Default Route** is the Ethernet port. If it is not, set it and click **Save**.
2. Go to **Network > Link Backup** and click **Add**. Enter the main link:
   - **Rule Name** `0`, **Running Mode** **main**.
   - **Running Timeout** `60`: traffic returns to the line after it has worked for 60 seconds.
   - **Interface Name**: the Ethernet port.
   - **Check IP or Domain**: the address that answers ping.
   - **Normal Interval** `10` and **Retry Times** `3`.
3. Click **Save**. In the list, check rule 0's switch. If it shows **Disabled**, turn it on.
4. Click **Add** again and enter the backup link:
   - **Rule Name** `1` (**Running Mode** is backup).
   - **Backup Mode** **hot**.
   - **Running Timeout** `60`.
   - **Interface Name**: the cellular profile, **modem** followed by its name.
   - **Check IP or Domain**, **Normal Interval** `10` and **Retry Times** `3`.
5. Click **Save**. Check that rule 1's switch shows **Enabled** too.
6. Test it: unplug the Ethernet line. After about 30 seconds (3 failed tests, 10 seconds apart), go to **Status > Routing Table** and click **Refresh**: the default route is on the cellular link.
7. Plug the line back in. After the **Running Timeout**, the default route is back on the Ethernet port.

> [!NOTE]
> A failure is noticed after about **Normal Interval** × **Retry Times** seconds. Shorter intervals switch faster but send more test traffic.

To use 5G as the main link and the line as the backup, swap the links: rule 0 (**main**) is the cellular profile, rule 1 (**backup**) is the Ethernet port, and **Default Route** on **Network Type** stays **modem**.

## What you see after

- **Success:** the rule list shows rule **0** with **Running Mode** main and rule **1** with **Running Mode** backup and **Backup Mode** hot, both **Enabled**.
- While the line works, the default route (**Network** `0.0.0.0`) on **Status > Routing Table** shows the Ethernet port in **Interface**. While the line is down, it shows the cellular link.

## Common errors

- **Error:** “Rule Name can not be empty.”: enter a number from 0 to 9.
- **Error:** “Interface Name can not be empty.”: choose the link the rule watches.
- Traffic does not move when you unplug the line: check that **Check IP or Domain**, **Normal Interval** and **Retry Times** are all filled in. If one of them is empty, the rule is saved without a test. Check that both switches show **Enabled**.
- Traffic moves to the backup even though the line works: the check address does not answer ping through the line. Choose another address on the internet.
- A rule you saved earlier is gone: a new rule with the same **Rule Name** replaces the old one. Give each rule its own number, and use each interface in one rule only.
- The default route stays on the cellular link with the line plugged in: **Default Route** on **Network Type** is not the Ethernet port (step 1), or the **Running Timeout** has not passed yet.

## Reference

See [Link Backup](@network/link-backup) for every setting of a rule.
