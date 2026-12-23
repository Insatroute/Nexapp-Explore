---
title: Block a device
description: Stop one device on the router's LAN or Wi-Fi from reaching the internet and the router, by its MAC address.
menu: Security > MAC Filter
who: Administrators.
---

Add a Drop rule with the device's MAC address to both tables of the MAC filter. The device can then reach neither the internet nor the router itself. The rule follows the device even when its IP address changes.

## Who can do it

Administrators. Guest accounts can open the page but cannot save.

## Before you start

- The device's MAC address. On **Status > Basic Information**, the **LAN** tab lists the devices with their **Hostname**, **IP Address** and **MAC Address**. **Status > Wi-Fi Clients** shows the devices on the Wi-Fi.
- A MAC address is seen only on the router's own local network (LAN and Wi-Fi). For a device behind another router, block its IP address on [IP Filter](@security/ip-filter) instead.
- Many phones and laptops use a different, random MAC address for each Wi-Fi network. Check the address the device uses on your network.
- Each table holds up to 20 rules.

## Steps

1. Go to **Security > MAC Filter** and click **Add**.
2. Enter the device's MAC address in **MAC**, with colons, for example `00:1A:4D:34:B1:8E`.
3. Set **Default Action** to **Drop**.
4. Set **Filter mode** to **Both**, so that the rule goes into both tables.
5. Click **Save**.
6. Check that both tables are in **Black List** mode.

## What you see after

- **Success:** the MAC address is listed with **Drop** in the **INPUT Filter** table and in the **FORWARD Filter** table.
- The device can no longer reach the internet or the router's web interface.
- To unblock the device, click **Delete** on its row in both tables.

## Common errors

- **Error:** “MAC can not be empty.”: enter the MAC address.
- **Error:** “Invalid MAC address format.”: the address is not six pairs of hex digits separated by colons. Windows shows MAC addresses with dashes: type them with colons.
- **Error:** “The total number of rules is limited”: a table already holds 20 rules. Delete a rule you no longer need.
- **Message:** “The next step will lead to opposite rules”: you clicked **White List**. Click **Cancel** to stay in **Black List**. **White List** on **INPUT Filter** drops traffic to the router from every device without an Accept rule, including your own PC.
- The device still gets through: it uses another MAC address on your network, or it is behind another router. Check its address again, or block it by IP address on [IP Filter](@security/ip-filter#block-one-device-from-the-internet).

## Reference

See [MAC Filter](@security/mac-filter) for every setting.
