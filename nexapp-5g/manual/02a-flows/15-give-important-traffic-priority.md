---
title: Give important traffic priority (QoS)
description: Shape the 5G link to its real speed and give voice traffic the first share of the bandwidth.
menu: Network > QoS; Network > Hardware NAT
who: Administrators.
---

QoS shapes an internet link to its real speed, so that the queue stays in the router and priorities work. You give the link its speed, create traffic classes and put traffic into them with rules. In this flow, voice calls on the 5G link go first.

## Who can do it

Administrators. (Guest accounts can open the pages but cannot save.)

## Before you start

- Measure the speed of the 5G link with a speed test from a computer on the LAN, at a busy time of day. A test uses data on the SIM.
- Know how your voice traffic can be recognised: for example the DSCP marking ef, or UDP port `5060` for SIP.
- While QoS is active, hardware NAT is off so that every packet can be shaped. Routed throughput is then limited by the router's processor. See [Hardware NAT](@network/hardware-nat).

## Steps

1. Go to **Network > QoS** and set the switch to **Enabled**. The status line shows “On - add an interface to start shaping”.
2. On **Interfaces**, click **+ Add Interface**. In **Interface**, choose the 5G modem: the list chooses the link that carries internet traffic now and marks it **(active)**.
3. Enter about 90% of the measured speeds in Mbit/s, for example **Upload** `45` and **Download** `180`. Click **Save**.
4. On **Classes**, click **Add Recommended Classes**. It creates Voice, Video, Business, Default and Bulk, with rules that put DSCP ef into Voice, af41 into Video and cs1 into Bulk.
5. On **Rules**, check the rules the recommended set created. To catch SIP calls by port as well, click **+ Add Rule** and set **Class** to the Voice class, **Protocol** to **UDP** and **Destination Ports** to `5060`. Click **Save**.
6. Make a call, and watch **Live Statistics**.

To stop shaping, set the switch to **Disabled**. **Remove QoS** deletes every interface, class and rule after you confirm “Remove all QoS interfaces, classes and rules?”.

## What you see after

- **Success:** the status line shows “Active - shaping 1 interface(s)”.
- **Live Statistics** refreshes every 5 seconds. For each class, a bar shows the current rate against the class limit, and a line marks the guarantee. During a call, the Voice class shows traffic and its rule hits go up.
- The page shows the share of each interface that is guaranteed to the classes.

## Common errors

- **Error:** “Enter a whole number up to 10000 Mbit/s, and a speed for at least one direction.”: enter **Upload**, **Download** or both, as whole numbers.
- **Error:** “Interface names are 1-15 letters, digits, . _ or -.”: with **Other interface...**, type a valid name.
- **Error:** “1-15 letters, digits, _ or -.”: the class **Name** has a character that is not allowed.
- **Error:** “Enter a percentage (1-100) or a rate; the limit cannot be 0 or below the guarantee.”: correct **Guaranteed** or **Limit**.
- **Error:** “Rules put traffic into classes: add a class first.”: create the classes (step 4) before the rules.
- **Error:** “Ports and ranges, e.g. 80,443,8000-8080.”: correct **Source Ports** or **Destination Ports**.
- **Error:** “The values were not accepted.”: the router refused the values. Check each box and save again.
- **Error:** “The class is used by a rule: change or delete that rule first.”: you tried to delete a class that a rule points to.
- Calls still break up: the speeds are set too high, so the queue builds up outside the router. Lower **Upload** and **Download** and test again.
- Routed throughput dropped after you turned QoS on: hardware NAT is off while QoS is active. This is expected.

## Reference

See [QoS](@network/qos) for every interface, class and rule setting. To limit single devices, see [Simple Queues](@network/simple-queues).
