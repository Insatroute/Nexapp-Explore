---
title: VRRP
description: Share one gateway address between two or more routers, so that the LAN keeps working when one router fails.
menu: Network > VRRP
---

With VRRP, two or more routers on the same LAN share a virtual IP address. Devices use that address as
their gateway. One router, the master, holds the address; when it fails, a backup router takes it
over.

All routers of the group need an IPv4 address in the same subnet on the shared interface, and the same
**Virtual Router ID**, **Virtual IP Address** and **Advert Interval**. After a switch-over the new
master announces the address itself, so devices need no change.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **VRRP Service** | Starts or stops the virtual router on the interface below. | Enabled, Disabled (default). |
| **Virtual Router ID** | The group's number. The same on all routers of the group. | 1–255. Required when **VRRP Service** is Enabled. |
| **Virtual IP Address** | The shared gateway address, held by the master only. | One IPv4 address, or up to 8 separated by commas. Required when **VRRP Service** is Enabled. |
| **Interface** | The interface that carries the VRRP messages and the virtual address. For the LAN, enter the LAN's internal name: it is the example in the note under the box, and the name of the first **IP Pool** choice on [DHCP Server](@network/dhcp-server). | The name of an interface the router has, up to 15 letters, digits, `.`, `_` or `-`. Required when **VRRP Service** is Enabled. |
| **Priority** | The highest priority becomes master. 255 means this router owns the address and is always master. | 1–255. Empty means 100. |
| **Preempt** | Enabled: this router takes over again when its priority is higher than the current master's. | Enabled (default), Disabled. |
| **Advert Interval (s)** | Time between the master's messages. A backup waits about 3 intervals before it takes over. | 1–255 s. Empty means 1. |
| **Current State** | MASTER or BACKUP, while the service runs. | Read-only. |

**Save** applies the settings. **Refresh** reloads the page and updates **Current State**.

## Share a gateway between two routers

Router A is `192.168.6.1/24`, router B is `192.168.6.2/24` (set on [LAN](@network/lan)). Devices will
use `192.168.6.254` as their gateway.

1. On router A, go to **Network > VRRP**.
2. Set **VRRP Service** to **Enabled**, **Virtual Router ID** `10`, **Virtual IP Address**
   `192.168.6.254`, **Interface** the LAN, **Priority** `200`, **Preempt** **Enabled** and
   **Advert Interval (s)** `1`. Click **Save**.
3. On router B, enter the same values but **Priority** `100`. Click **Save**.
4. **Current State** shows MASTER on router A and BACKUP on router B.
5. Give devices `192.168.6.254` as gateway: on [DHCP Server](@network/dhcp-server), set **Gateway Type**
   to **custom** and **Gateway** to `192.168.6.254`.

> [!IMPORTANT]
> Run only one DHCP server on the shared LAN, or give the two routers pools that do not overlap.
> Otherwise both routers may hand out the same address.

## Related

- [Link Backup](@network/link-backup): a backup internet link on one router.
