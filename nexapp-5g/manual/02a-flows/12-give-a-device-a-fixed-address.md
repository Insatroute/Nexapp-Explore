---
title: Give a device a fixed address
description: Reserve an address on the LAN for one device, so that the router's DHCP server always gives it the same address.
menu: Network > DHCP Server; Status > LAN
who: Administrators.
---

A static lease ties an address to a device's MAC address. The device still gets its address from the router, but always the same one, so port forwards and firewall rules that name it keep working. This flow gives a printer the address `192.168.6.20`.

## Who can do it

Administrators. (Guest accounts can open the pages but cannot save.)

## Before you start

- The device's MAC address: on its label or settings page, or in the **MAC Address** column of **Status > LAN** while it is connected.
- An address in the LAN's subnet that no other device uses, and that is not the router's own address. An address outside the pool the router hands out is a good choice: see [Hand out only part of the subnet](@network/dhcp-server#hand-out-only-part-of-the-subnet).
- The DHCP server must be on, in **server** mode. The table holds up to 10 static leases.

## Steps

1. Go to **Network > DHCP Server**. If the **DHCP Server** switch shows **Disabled**, turn it on: the settings stay greyed out while it is off.
2. In the static lease fields, enter **IP** `192.168.6.20`.
3. Enter the device's **MAC**, for example `00:1A:4D:34:B1:8E`, with colons between the pairs.
4. Enter **Name** `printer`, so that you recognise the entry.
5. Click **Add**. The entry appears in the table.
6. Restart the device, or renew its address, so that it takes the reserved address.

To change an entry, click **Delete** on its row and add it again.

## What you see after

- **Success:** the static lease table shows the entry with its **IP**, **MAC** and **Name**.
- After the device renews, **Status > LAN** lists it in **Client List** with **IP Address** `192.168.6.20`. The **LAN** tab of **Status > Basic Information** shows the same.

## Common errors

- **Error:** “The value of MAC and IP can not be empty.”: fill in both **IP** and **MAC**.
- An address outside the LAN's subnet: the page says the address is not in the LAN network section and clears the box. Use an address in the LAN's subnet, for example `192.168.6.x`.
- The router's own LAN address or the subnet's broadcast address: the page refuses it and clears the box. Choose another address.
- **Error:** “IP value is illegal.”: enter a single IPv4 address, for example `192.168.6.20`.
- **Error:** “The MAC Address length is not correct.”: enter all six pairs, for example `00:1A:4D:34:B1:8E`.
- **Error:** “Invalid MAC address format.”: separate the pairs with colons. Windows shows the address with dashes; type it with colons.
- The static lease section is missing: **DHCP Mode** is **relay**. In relay mode another server hands out the addresses.
- The device keeps its old address: it has not renewed yet. Restart it, or unplug and replug its cable.

## Reference

See [DHCP Server](@network/dhcp-server#fixed-addresses-static-leases) for the static leases and the address pool.
