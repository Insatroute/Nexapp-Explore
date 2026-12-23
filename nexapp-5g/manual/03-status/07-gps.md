---
title: GPS
description: See the router's approximate position, worked out from the mobile cell.
menu: Status > GPS
---

This router has no GPS receiver. This page shows an approximate position, worked out from the mobile cell the modem is connected to. It is the position of the cell tower, so it can be a few hundred metres to several kilometres from the router. The router needs a working internet connection and a SIM connected to the mobile network to look the position up. The router does not send this position to a server: position reports on [Applications > GPS](@applications/gps) need a GPS receiver.

## Fields

| Field | What it shows |
|---|---|
| **GPS Status** | Whether GPS is on (**Enable**) or off (**Disabled**). |
| **UTC** | When the position was last looked up, in UTC. |
| **Last Fix Time** | When the router last worked out its position. |
| **Longitude** | The router's longitude. |
| **Latitude** | The router's latitude. |
| **Speed** | The router's speed over the ground. Always 0 for a position from the mobile cell. |
| **Height** | The router's height. Used only with a GPS receiver. |
| **Number Of Visible Satellites** | The satellites a GPS receiver can see. Used only with a GPS receiver. |
| **Number Of Satellites Used** | The satellites used to work out the position. Used only with a GPS receiver. |
| **Operator (MCC-MNC)** | The country code and network code of the cellular operator. |
| **Location Source** | **Cell tower**: the position comes from the cell the modem is connected to. |
| **Accuracy** | How far the real position may be from the one shown, in metres. |

## Buttons

**Refresh** reads the page again.

## Check the router's position

1. Go to **Status > GPS**.
2. Check that **GPS Status** shows **Enable**.
3. Read **Latitude** and **Longitude**, and check **Location Source**.
4. Check **Accuracy**. The position tells you roughly where the router is, not exactly. If the page shows no position, check on [Status > Modem](@status/modem) that the modem is connected, and that the router can reach the internet.

## Related

- [GPS](@applications/gps): the settings for position reports, which this model does not send.
- [Modem](@status/modem): the cell the modem is connected to.
