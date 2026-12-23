---
title: IPv6 Routing
description: Add static IPv6 routes, including an IPv6 default route.
menu: Forward > IPv6 Routing
---

Static IPv6 routes send traffic for an IPv6 prefix to a next hop, out of an interface, or nowhere
(discard). Each route has a distance: when two routes cover the same prefix, the one with the smaller
distance wins.

## The page

**IPv6 Static Route** lists the routes you added: **Destination Prefix**, **Gateway**, **Interface**,
**Distance**, and **Delete** under **Operation**. Below it, a second table shows the IPv6 routes in
use, with their **Destination Prefix**, **Next Hop**, **Interface** and **Metric**.

With factory settings, the list holds the IPv6 default route, `::/0`, through the cellular modem.

## Add IPv6 Static Route

| Setting | What it does | Values |
|---|---|---|
| **Destination Prefix** | The prefix to route. | IPv6 prefix with its length, for example `2001:db8::/32`. `::/0` is the default route. Required. |
| **Gateway** | Where the traffic goes. | An IPv6 next-hop address, an interface name, or `null0` to discard the traffic. Required. |
| **Interface** | The interface to use with a next-hop address. Required when the gateway is a link-local address (`fe80::…`). Only allowed with an address gateway. | Interface name, up to 15 characters. Optional. |
| **Distance** | The route's priority. A bigger number means a lower priority. | 1–255. Optional. Empty: 1. |

Buttons: **Add** saves the route. **Refresh** reloads the page.

The interface names are the ones in the **Interface** column of the routes in use, in the second
table above the form.

If the router refuses a route, the page shows why in red above the list, for example **Invalid
gateway.** or **A link-local gateway needs an interface.**

## Add an IPv6 route to a branch

1. Go to **Forward > IPv6 Routing**.
2. Enter **Destination Prefix** `2001:db8:20::/48`.
3. Enter the next router's address in **Gateway**, for example `2001:db8:1::2`.
4. Leave **Interface** empty, and enter **Distance** `1`.
5. Click **Add**. The route appears in the list.

To discard traffic for a prefix, for example an unused part of your address space, enter `null0` as
the **Gateway**.

## Related

- [Routing](@forward/routing): static IPv4 routes.
- [WAN](@ipv6/wan) and [LAN](@ipv6/lan): the router's IPv6 addresses.
