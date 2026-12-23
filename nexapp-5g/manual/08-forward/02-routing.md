---
title: Routing
description: Add static IPv4 routes, and simple policy routes that choose the way out by source.
menu: Forward > Routing
---

The router knows its own networks and its default route to the internet. To reach any other network,
for example a network behind another router on the LAN or behind a tunnel, add a static route.

A policy route chooses the way out by where traffic comes from instead of where it goes: by source
network or by the interface it arrives on. Policy routes take precedence over static routes.

With factory settings, the list holds one static route: `0.0.0.0/0` through the cellular modem, the
router's default route to the internet.

## The list

| Column | What it shows |
|---|---|
| **Route Type** | Static Route or Policy Route. |
| **Network** | The destination network of a static route, or the source network of a policy route. |
| **Gateway** | The next router, or the interface. |
| **Priority** | The route's priority. A bigger number means a lower priority. |
| **Operation** | Static routes: **Modify** and **Delete**. Policy routes: **Delete** only. |

Buttons under the list: **Add** and **Refresh**.

## Settings of a route

| Setting | What it does | Values |
|---|---|---|
| **Route Type** | **Static Route**: by destination. **Policy Route**: by source. | Static Route (default), Policy Route |
| **Source Type** | Policy routes only. **static ip**: give the source network in **Network**. **interface**: choose the interface the traffic arrives on in **Source Interface**. | static ip (default), interface |
| **Source Interface** | Policy routes with source type interface: the incoming interface. | The router's interfaces. |
| **Network** | Static route: the destination network. Policy route with static ip: the source network. Not needed when the source is an interface. | `A.B.C.D/M`, for example `192.168.8.0/24`. |
| **Gateway Type** | **static ip**: the next router's address. **interface**: one of the router's interfaces, such as the cellular modem or a tunnel. | static ip (default), interface |
| **Gateway** | The next router's address, or the interface. | IPv4 address on one of the router's networks, or an interface from the list. Required. |
| **Priority** | The route's priority. A bigger number means a lower priority. Required for policy routes, optional for static routes. | 3–252 |

**Save** adds the route and goes back to the list; **Return** goes back without saving. **Modify**
opens a static route with its values filled in; saving it replaces the old route.

## Add a static route

This example reaches the network `172.16.20.0/24`, which sits behind another router on the LAN with
the address `192.168.6.254`.

1. Go to **Forward > Routing** and click **Add**.
2. Leave **Route Type** at **Static Route**.
3. Enter **Network** `172.16.20.0/24`.
4. Set **Gateway Type** to **static ip** and enter **Gateway** `192.168.6.254`.
5. Optionally enter a **Priority**.
6. Click **Save**.
7. Go to [Routing Table](@status/routing-table) and check that the route to `172.16.20.0` is listed.

To send a network into a tunnel instead, for example a branch LAN behind a GRE tunnel, set
**Gateway Type** to **interface** in step 4 and choose the tunnel.

> [!NOTE]
> The other network needs a route back to your LAN, `192.168.6.0/24`, through the same gateway.
> Without it, the answers do not come back.

## Send one network's traffic out of a chosen WAN

1. Click **Add** and set **Route Type** to **Policy Route**.
2. Set **Source Type** to **static ip** and enter the source network in **Network**, for example
   `192.168.6.0/25`.
3. Set **Gateway Type** to **interface** and choose the WAN or tunnel in **Gateway**.
4. Enter a **Priority**, for example `10`.
5. Click **Save**.

## Related

- [Routing Table](@status/routing-table): the routes in use.
- [Policy Routing](@forward/policy-routing): richer rules by destination, protocol, port and more.
- [IPv6 Routing](@forward/ipv6-routing): static IPv6 routes.
- [Tunnel](@vpn/tunnel), [VPDN](@vpn/vpdn): tunnels and connections you can choose as the gateway.
