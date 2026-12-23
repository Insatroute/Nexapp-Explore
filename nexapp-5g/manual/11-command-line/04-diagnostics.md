---
title: Diagnostics
description: Ping and trace from the router, and check step by step why one client has no internet.
---

Type these in privileged mode (prompt ending in `#`).

## Ping

```
ping HOST [source ADDRESS] [repeat COUNT]
```

| Part | What it does |
|---|---|
| `HOST` | The IPv4 address or name to ping. |
| `source ADDRESS` | Optional. The router address to send from, for example its LAN address to test a path through a VPN. |
| `repeat COUNT` | Optional. How many pings to send, 0–65535. |

Examples:

```
ping 8.8.8.8
ping www.google.com repeat 5
ping 172.16.1.1 source 192.168.6.1 repeat 10
```

## Traceroute

```
traceroute HOST [source ADDRESS]
```

Lists the routers on the way to `HOST`. The last one that answers is the last working point on the path.

```
traceroute 8.8.8.8
```

## Check one client: diagnose user

```
diagnose user CLIENT
```

`CLIENT` is the client's IP address or MAC address. The router walks the client's path one step at a time: association (Wi-Fi) or port link, authentication, DHCP, gateway, DNS and internet. It shows each step with its result. The last line tells you the result:

- `No failure found on the router side.`: the router sees nothing wrong. Check the client itself, for example its firewall or its proxy settings.
- `It fails at the … step.`: look at that step first.

```
diagnose user 192.168.6.50
diagnose user aa:bb:cc:dd:ee:ff
```

The check changes nothing. The gateway, DNS and internet tests are made by the router, not by the client.

> [!TIP]
> **Diagnose** on [Status > User Sessions](@status/user-sessions) runs the same kind of check from the web interface.

## Related

- [Network Test](@system/network-test): ping, traceroute and the bandwidth test in the web interface.
- [No internet](@troubleshooting/no-internet): a checklist.
