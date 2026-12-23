---
title: Static DNS
description: Give names to devices on your network, and set the router's DNS cache and local domain.
menu: Network > Static DNS
---

Devices on the LAN use the router as their DNS server. On this page you add your own names, which the
router answers before it asks the internet, and you set how the router's DNS server works.

## Host Records

Each record is a name and an address. The router answers the name with the address, and the address
with the name (reverse lookup). A record overrides the same name from the internet.

| Setting | What it does | Values |
|---|---|---|
| **Name** | The name devices look up. | Up to 63 letters, digits, dots and dashes, starting and ending with a letter or digit, for example `nas.office`. Required. |
| **Address** | The address the name stands for. | An IPv4 or IPv6 address, for example `192.168.6.20` or `2001:db8::20`. Required. |

**Add Record** adds a row and **Remove** deletes one. Up to 64 records.

## DNS Server Settings

| Setting | What it does | Values |
|---|---|---|
| **Cache Size** | How many DNS answers the router keeps. 0 turns the cache off. | 0–10000. Empty means 150. |
| **Local Domain** | Names in this domain are answered only from the host records and from the names devices give when they take a DHCP address. They are never sent to the internet. | Letters, digits, dot and dash, for example `office`. Empty means none. |
| **Answer LAN Only** | Enabled: the router answers DNS queries only from its local subnets. | Enabled, Disabled (default). |

**Save** applies the records and settings. **Refresh** reloads the page.

## Give a storage device a name

1. Go to **Network > Static DNS**.
2. Click **Add Record**. Enter **Name** `nas.office` and **Address** `192.168.6.20`.
3. Click **Save**.

Devices on the LAN now reach the storage device as `nas.office`. Give the device a fixed address so that
the record stays right: see [DHCP Server](@network/dhcp-server).

## Related

- [Network Type](@network/network-type): the DNS servers the router asks.
