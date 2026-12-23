---
title: Traffic Statistics
description: See the upload and download rates of each interface, now and over the last 7 days.
menu: Status > Traffic Statistics
---

This page shows how much traffic each of the router's interfaces carries: now, and as averages and peaks over periods from 5 minutes to 7 days. Use it to see how busy a link is and when it is busiest.

## Interface cards

The page has one card for each active interface:

| Card | What it counts |
|---|---|
| **Modem** | The cellular link. |
| **Modem2** | A second cellular modem, on routers that have one. |
| **LAN** | The traffic sent and received by the devices on the LAN. This card is always shown. |
| **ETH-0** to **ETH-4** | The traffic on that Ethernet port (ETH0 to ETH4), for a port that is not in **bridge** mode. |

An interface that is not in use has no card. A port in **bridge** mode has no card of its own: its traffic is part of the **LAN** card.

Each card shows:

- **Upload** and **Download**: the current rates.
- A chart of the upload and download rates over the range you choose.
- A table of the rates over fixed periods:

| Column | What it shows |
|---|---|
| **Period** | 5 min, 10 min, 15 min, 1 hour, 24 hours or 7 days. |
| **Avg upload**, **Avg download** | The average rate over the period. |
| **Peak upload**, **Peak download** | The highest rate in the period. |

## Choose the range

The buttons above the cards set the range of every chart: **Last 5 min**, **10 min**, **15 min**, **1 hour**, **24 hours** or **7 days**. Your browser remembers the choice.

| Range | Each point on the chart is |
|---|---|
| Last 5 min, 10 min, 15 min | A 3-second sample. |
| 1 hour, 24 hours | A 1-minute average. |
| 7 days | A 5-minute average. |

For the longer ranges, the dotted lines show the peaks: the highest 3-second rate in each point's period. Click a peak line in the chart's legend to hide it, so that the averages fill the chart.

## Live status

The line at the top shows **Live · router time** and the router's time while the page is updating. If it shows **Not updating - check the connection**, the browser cannot reach the router.

## Find when a link is busiest

1. Go to **Status > Traffic Statistics**.
2. Click **24 hours** (or **7 days**).
3. Look at the **Modem** card's chart for the highest points, and at **Peak upload** and **Peak download** in its table.
4. If the peaks reach the link's speed, consider sharing the bandwidth with [QoS](@network/qos).

## Related

- [Basic Information](@status/basic-information): total WAN and LAN traffic on the **Traffic** tab.
- [QoS](@network/qos) and [Simple Queues](@network/simple-queues): share or limit bandwidth.
- [User Sessions](@status/user-sessions): traffic of each device.
