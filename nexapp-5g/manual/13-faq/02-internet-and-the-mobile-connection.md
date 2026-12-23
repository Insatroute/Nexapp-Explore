---
title: Internet and the mobile connection
description: The SIM and APN, the two SIM slots, 5G NSA and SA, the signal, wired internet links, backup links and load sharing.
---

## Why is there no internet after I insert the SIM?

Usually the APN is missing. On **Status > Modem**, **SIM card state** must show **Inserted**, **Operator state** **Registered**, and **Data connection state** **Connected**. If the modem is registered but disconnected, enter your operator's **APN**, and its login if it uses one, in the modem profile on **Network > Modem**, and check that the profile's switch shows **Enabled**. If the SIM is locked with a PIN, enter it in **PIN**. Always insert or change the SIM with the power off. See [No internet](@troubleshooting/no-internet) and [Connect over 5G](@flows/connect-over-5g).

## Can I use both SIMs at once?

No. The modem uses one SIM slot at a time, and **SIM card slot in use** on **Status > Modem** shows which one. Each modem profile is tied to SIM1 or SIM2. To use the other SIM, turn off the switch of one profile and turn on the switch of the other. See [Modem](@network/modem#use-the-sim-in-slot-2) and [Switch to the second SIM](@flows/switch-to-the-second-sim).

## What does the 5G (NSA) and SA setting mean?

5G non-standalone (NSA) is 5G that works together with 4G. 5G standalone (SA) is a 5G network on its own. In the modem profile, **Support SA** is shown when **Network Type** is **5g**: **OFF** (the default) keeps the modem on NSA only, and **ON** lets it also use SA networks. Set it to **ON** only if your operator offers SA on your SIM. **Network type** on **Status > Modem** shows the network in use, for example **5G (NSA)**. See [Modem](@network/modem#use-5g).

## Why does Status show LTE (4G) and not 5G?

With **Network Type** at **auto** in the modem profile, the modem chooses the network type itself. To limit it to 5G, set **Network Type** to **5g**. If the modem then does not connect, for example where there is no 5G coverage, set **Network Type** back to **auto**. See [Modem](@network/modem#use-5g).

## How can I tell whether the signal is good enough?

Go to **Status > Modem** and open the **Bands** table. Each signal value (RSRP, RSRQ, SINR) has a badge: **Excellent**, **Good**, **Fair** or **Poor**. With **Fair** or **Poor**, the link may be slow or drop: move the router, for example higher up or nearer a window, click **Refresh** and compare. See [Status > Modem](@status/modem#check-the-signal-when-you-place-the-router).

## Should I fill in Band Lock?

Usually not. Empty, it lets the modem use every band it supports, which gives the best chance of a connection. Fill it in only if you know which bands your operator uses where the router stands, or Nexapp support gives you a value. Write band numbers separated by commas, for example `3,40` for 4G or `78` for 5G. A band your operator does not use there stops the router from connecting, so if **Operator state** shows **Not registered**, empty **Band Lock** first. See [Modem](@network/modem) and [No internet](@troubleshooting/no-internet).

## Can I use a wired internet line instead of 5G, or as well?

Yes. Set a port to **wan-dhcp**, **wan-static** or **wan-pppoe** on **Network > Ethernet** and connect it to your line. The port does not carry internet traffic by itself: make it the **Default Route** on **Network > Network Type**, or use it with Link Backup or Load Balance. See [Ethernet](@network/ethernet) and [Use an Ethernet internet link](@flows/use-an-ethernet-internet-link).

## Can the router switch to 5G when the wired line fails?

Yes, with **Network > Link Backup**. Rule 0 is the main link and rule 1 the backup; the router pings an internet address through each link and moves the traffic when the main link fails. With **Normal Interval** `10` and **Retry Times** `3`, a failure is noticed after about 30 seconds. Traffic returns to the main link once it has worked for the **Running Timeout**. See [Link Backup](@network/link-backup) and [Set up a backup link](@flows/set-up-a-backup-link).

## Can I use two internet links at the same time?

Yes. **Network > Load Balance** spreads traffic over several links at once, such as the cellular link, an Ethernet line and VPN links, and gives each link a share. The router tests each link with pings and stops using a link that fails. See [Load Balance](@network/load-balance) and [Share traffic over two links](@flows/share-traffic-over-two-links).

## The router is online, but web pages do not open. What do I check?

Go to **System > Network Test** and ping `8.8.8.8`, then a name such as `www.google.com`. If the address answers but the name does not, the DNS servers do not answer: on **Network > Network Type**, set **DNS Type** to **custom** and enter **DNS1**. If only one device has the problem, click **Diagnose** on its row on **Status > User Sessions**. See [No internet](@troubleshooting/no-internet) and [Test a connection](@flows/test-a-connection).
