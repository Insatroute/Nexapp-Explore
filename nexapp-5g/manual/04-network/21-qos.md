---
title: QoS
description: Share the bandwidth of the 5G and WAN links between traffic classes, so that voice and business traffic go first.
menu: Network > QoS
---

QoS shapes the traffic of an internet link to the link's real speed, so that the queues stay in the
router and priorities work. You give each link its upload and download speed, create traffic classes,
and write rules that put traffic into the classes.

- Each class is guaranteed its share and may borrow unused bandwidth up to its limit. Its priority
  decides who borrows and sends first.
- Rules are checked from the top; the first match wins. Replies stay in the same class as the
  connection. Traffic that no rule matches goes to the default class.

The status line shows **QoS is off**, **On - add an interface to start shaping**, or
**Active - shaping n interface(s)**. A switch next to it turns QoS **Enabled** or **Disabled**.

> [!NOTE]
> While QoS is active, hardware NAT is off so that every packet can be shaped. Routed throughput is
> then limited by the router's processor. See [Hardware NAT](@network/hardware-nat).

## Interfaces

The links to shape. **+ Add Interface** adds one; **Edit** and **Delete** change one.

| Setting | What it does | Values |
|---|---|---|
| **Interface** | The internet link to shape: the 5G modem or a WAN port. The list leaves out links that are already shaped and marks the link in use as active. **Other interface...** lets you type a name. Fixed once the interface is added. | A link from the list, or a name of 1–15 letters, digits, `.`, `_` or `-`. |
| **Upload**, **Download** | The link's speed in each direction. Enter about 90% of the speed you measure on the link. Empty or 0 does not shape that direction. | A whole number in Mbit/s or kbit/s (choose the unit next to the box), up to 10000 Mbit/s. At least one direction. |

## Classes

**+ Add Class** adds a class. While there is no class yet, **Add Recommended Classes** creates a ready
set: Voice, Video, Business, Default and Bulk, with rules that put DSCP ef into Voice, af41 into Video
and cs1 into Bulk.

| Setting | What it does | Values |
|---|---|---|
| **Name** | The class name. | 1–15 letters, digits, `_` or `-`. |
| **Priority** | Higher priority classes send first and borrow spare bandwidth first. | 1 - Highest, 2 - Very high, 3 - High, 4 - Normal (default), 5 - Low, 6 - Very low, 7 - Lowest. |
| **Guaranteed** | Always available to this class. | A percentage of the interface speed (1–100) or a fixed rate in kbit/s or Mbit/s. A new class starts at 10 Mbit/s. |
| **Limit** | The most the class may use when other classes leave bandwidth unused. | A percentage or a rate. Not 0 and not below **Guaranteed**. A new class starts at 100 Mbit/s. |
| **Parent class** | Puts the class under another class, which shares out its bandwidth to its child classes. A parent has no queue of its own: it cannot be the default class and rules cannot point to it. | None (directly under the interface), or a class. |
| **Burst** | Lets the class send a short burst at line speed after it has been idle. | 2–65536 KB. Empty means automatic. |
| **Ceil burst** | The burst allowed at the limit rate. | 2–65536 KB. Empty means automatic. |
| **Default** | Traffic that no rule matches goes to this class. | A switch: Default or No (a new class starts at No). |

The page shows how much bandwidth of each interface is guaranteed. If the guarantees add up to more
than 100%, they are shared out in proportion.

## Rules

**+ Add Rule** adds a rule. You need a class first. Use the arrows to change the order.

| Setting | What it does | Values |
|---|---|---|
| **Order** | Lower numbers are checked first. | 1–99. A new rule gets the next free number. |
| **Name** | The rule's name. | Up to 31 letters, digits, `.`, `_` or `-`. Optional. |
| **Class** | The class that matching traffic goes into. | A class without child classes, shown with its priority. |
| **Protocol** | The traffic's protocol. | Any (default), TCP, UDP, TCP + UDP, ICMP. |
| **Source Address**, **Destination Address** | A host or a network. For outgoing traffic the LAN device is the source. | For example `192.168.6.50` or `10.10.0.0/16`. |
| **Source Ports**, **Destination Ports** | Ports and ranges. | For example `80,443,8000-8080`. Empty means any. |
| **DSCP** | Matches packets already marked with this DSCP. | Any (default), a named marking such as ef (46), or Number (0-63) with a number you type. |
| **Re-mark DSCP** | Writes this DSCP into matching packets sent out of the WAN. | Leave as is (default), a named marking, or Number (0-63) with a number you type. |
| **Rule** | Turns the rule on or off. The **On** column of the list does the same. | Enabled (default), Disabled. |

## Live Statistics

Refreshes every 5 seconds. For each class, a bar shows the current rate against the class limit; a line
marks the guarantee. The tab also shows packets, drops, queued packets and rule hits.

**Remove QoS** deletes all interfaces, classes and rules and stops shaping. It asks you to confirm.

## Give voice priority on the 5G link

1. Measure the speed of the 5G link with a speed test from a computer on the LAN.
2. Go to **Network > QoS** and set it to **Enabled**.
3. On **Interfaces**, click **+ Add Interface**. Choose the 5G modem and enter about 90% of the measured
   speeds, for example **Upload** `45` and **Download** `180`. Save.
4. On **Classes**, click **Add Recommended Classes**.
5. On **Rules**, check the rules the recommended set created. Add your own, for example a rule that
   puts **Destination Ports** `5060` with **Protocol** **UDP** into the Voice class.
6. Watch **Live Statistics** during a call.

## Related

- [Simple Queues](@network/simple-queues): limit single devices on the LAN.
- [Packet Duplication](@network/packet-duplication): protect voice against loss.
