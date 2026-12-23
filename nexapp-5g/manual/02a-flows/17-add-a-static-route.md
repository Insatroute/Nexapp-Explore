---
title: Add a static route
description: Reach a network behind another router on the LAN, or behind a tunnel, with a static route.
menu: Forward > Routing; Status > Routing Table
who: Administrators.
---

The router knows its own networks and its default route to the internet. To reach any other network, add a static route that names the next router on the way. In this flow, the network `172.16.20.0/24` sits behind another router on the LAN with the address `192.168.6.254`.

## Who can do it

Administrators. (Guest accounts can open the pages but cannot save.)

## Before you start

- The destination network with its prefix length, for example `172.16.20.0/24`.
- The next router's address. It must be on one of the router's own networks, for example `192.168.6.254` on the LAN. For a network behind a tunnel, you choose the tunnel instead.
- The other network needs a route back to your LAN, `192.168.6.0/24`, through the same gateway. Without it, the answers do not come back. Set it up on the other router.

## Steps

1. Go to **Forward > Routing** and click **Add**.
2. Leave **Route Type** at **Static Route**.
3. Enter **Network** `172.16.20.0/24`.
4. Set **Gateway Type** to **static ip** and enter **Gateway** `192.168.6.254`. For a tunnel, set **Gateway Type** to **interface** and choose the tunnel in **Gateway**.
5. Optionally enter a **Priority** from 3 to 252. A bigger number means a lower priority.
6. Click **Save**. The page goes back to the list.
7. Go to **Status > Routing Table** and check the route.
8. Go to **System > Network Test** and ping a device in `172.16.20.0/24`.

To change the route, click **Modify** on it: saving replaces the old route.

## What you see after

- **Success:** the list on **Forward > Routing** shows the route with **Route Type** Static Route, **Network** `172.16.20.0/24` and **Gateway** `192.168.6.254`.
- On **Status > Routing Table**, the **Default routing table** lists `172.16.20.0` with **Subnet Mask** `255.255.255.0`, **Gateway** `192.168.6.254` and **Protocol** Static.
- **Ping** on **System > Network Test** shows replies from the device.

## Common errors

- **Error:** “Network can not be empty.”: enter the destination network.
- **Error:** “Network value is illegal.”: enter the network with its prefix length, for example `172.16.20.0/24`.
- **Error:** “Gateway can not be empty.”: enter the next router's address, or choose an interface.
- **Error:** “Gateway value is illegal.”: enter a single IPv4 address of the next router, for example `192.168.6.254`.
- **Error:** “Priority value is out of range [3 - 252].”: enter a number from 3 to 252, or leave **Priority** empty.
- The route is listed but the ping gets no answer: the other network has no route back to your LAN, or a firewall on the way drops the traffic. Use **Trace** on **System > Network Test** to see where the path ends.

## Reference

See [Routing](@forward/routing) for every route setting and for policy routes.
