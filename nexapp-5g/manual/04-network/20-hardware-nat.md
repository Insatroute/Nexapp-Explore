---
title: Hardware NAT
description: Turn hardware acceleration of routed traffic on or off, and keep chosen networks out of it.
menu: Network > Hardware NAT
---

Hardware NAT forwards established connections in the router's switch hardware instead of its
processor. This gives high throughput at low processor load. Traffic that is accelerated this way does
not pass the firewall, QoS or packet capture after its first packets.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Hardware NAT** | On: routed traffic is accelerated in hardware. Off: every packet goes through the processor, the firewall, QoS and packet capture. The change applies to running connections at once. | On (default), Off. |
| **Bypass networks** | Networks that are never accelerated, so the firewall, QoS and capture always see their traffic. One network per row; **Add network** adds a row. | IPv4 or IPv6 networks, for example `192.168.6.0/24` or `2001:db8::/32`. Up to 16. |

**Save** applies the settings. **Refresh** reloads the page.

> [!NOTE]
> [QoS](@network/qos), [Simple Queues](@network/simple-queues), 802.1X sign-in
> ([NAC Policies](@applications/nac-policies)) and a block list on
> [Application Filter](@security/application-filter) keep hardware NAT off while they are active,
> whatever this page says. Routed throughput is then limited by the processor.

## Capture or filter all traffic of one network

1. Go to **Network > Hardware NAT**.
2. Click **Add network** and enter the network, for example `192.168.6.50/32` for one computer.
3. Click **Save**.

Turn **Hardware NAT** **Off** only for troubleshooting: it lowers the top speed of the router.

## Related

- [Packet Capture](@system/packet-capture): capture traffic on the router.
