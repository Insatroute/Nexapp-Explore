---
title: Simple Queues
description: Limit the upload and download speed of single devices or subnets on the LAN.
menu: Network > Simple Queues
---

A simple queue limits the speed of one address or one subnet on the LAN. Rates are seen from the
device: upload is from the device to the router, download from the router to the device. A more specific
target wins over a wider one, so a queue for one computer overrides a queue for its whole subnet.

- Queues work for IPv4 only.
- Traffic between two devices on the same LAN is not limited.
- While queues are active, hardware NAT is off. See [Hardware NAT](@network/hardware-nat).

## Settings

| Setting | What it does | Values |
|---|---|---|
| **LAN Interfaces** | The interfaces the limits apply on. Do not use an interface that QoS also shapes. | Interface names separated by spaces. Empty means the LAN. |

**Queues** has one row per queue. **Add Queue** adds a row and **Remove** deletes one. Up to 32 queues.

| Setting | What it does | Values |
|---|---|---|
| **Name** | The queue's name. Each name once. | Letters, digits, `_` and `-`, up to 15. Required. |
| **Target** | The device or subnet to limit. | An address such as `192.168.6.50`, or a subnet such as `192.168.6.0/24` (prefix 8–32). |
| **Upload (kbit/s)** | The upload limit. 1000 is 1 Mbit/s. | 0–1000000. 0 means no limit. Set upload, download or both. |
| **Download (kbit/s)** | The download limit. | 0–1000000. 0 means no limit. |
| **Mode** | Shared (limit): the target as a whole gets the rate. Fair share: the target gets the rate and its active devices share it equally. Per host: every device of the target gets the rate for itself. | Shared (limit) (default), Fair share, Per host. Fair share and Per host need a /24 or smaller target. All Fair share and Per host queues together cover at most 1024 hosts (a /24 counts as 254). |
| **Disabled** | Keeps the queue without applying it. | Tick box. |

**Status** shows the queues in use. **Save** applies the queues. **Refresh** reloads the page.

## Limit every device on the LAN

1. Go to **Network > Simple Queues**. Leave **LAN Interfaces** empty.
2. Click **Add Queue**.
3. Enter **Name** `lan-users`, **Target** `192.168.6.0/24`, **Upload (kbit/s)** `5000` and
   **Download (kbit/s)** `20000`, and set **Mode** to **Per host**.
4. Click **Save**.

Each device on the LAN can now send at up to 5 Mbit/s and receive at up to 20 Mbit/s.

## Give one computer more

Add a second queue with **Target** `192.168.6.50`, **Download (kbit/s)** `100000` and **Mode**
**Shared (limit)**. The more specific target wins for that computer.

## Related

- [QoS](@network/qos): priorities on the internet link.
