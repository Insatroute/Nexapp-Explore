---
title: Create a separate network (VLAN)
description: Give one Ethernet port a network of its own, with its own subnet and DHCP addresses, as a VLAN.
menu: Network > VLANs; Network > Ethernet; Status > Basic Information
who: Administrators.
---

A VLAN is a separate network that shares the router's ports with the LAN. In this flow, port ETH3 (marked LAN3 on the case) leaves the LAN and becomes VLAN 10, with the router at `172.16.10.1` and a DHCP pool. A device on ETH3 then gets an address in `172.16.10.0/24`. To carry the VLAN to a managed switch instead, see the note under the steps.

## Who can do it

Administrators. (Guest accounts can open the pages but cannot save.)

## Before you start

- The port must be in **bridge** mode on **Network > Ethernet**. Only ports in bridge mode can join a VLAN.
- Do not use the port your computer is connected to. A port set to **Untagged** leaves the LAN, and a device on it loses its connection to the LAN.
- Choose a VLAN ID from 2 to 4089 and a subnet that no other network on the router uses. The router holds up to 14 VLANs.
- The router routes between a VLAN that has an address and the LAN. To keep the two apart, you also need the zone firewall (step 8).

## Steps

1. Go to **Network > Ethernet** and check that **ETH3** is in **bridge** mode.
2. Go to **Network > VLANs** and click **Add**.
3. Enter **VLAN ID** `10`.
4. In **Ports**, set **ETH3** to **Untagged**. Leave the other ports at **Not a member**.
5. Enter **Address** `172.16.10.1/24`.
6. Set **DHCP Server** to **Enable**. Enter **DHCP Pool Start** `172.16.10.100` and **DHCP Pool End** `172.16.10.199`, or keep the pool the page fills in.
7. Click **Save**.
8. Optional: to stop traffic between VLAN 10 and the LAN, put the VLAN in a zone of its own and drop traffic to the LAN on **Security > Zone Firewall**. The steps are the same as in [Isolate guest Wi-Fi from the LAN](@security/zone-firewall#isolate-guest-wi-fi-from-the-lan).

> [!NOTE]
> To carry the VLAN to a managed switch or access point, set that port to **Tagged** instead of **Untagged** in step 4, and set the switch's uplink port to carry VLAN 10 tagged. A tagged port stays in the LAN for untagged traffic, and the same port can be **Tagged** in several VLANs.

## What you see after

- **Success:** the VLAN list shows **VID** 10, its **Address**, the pool under **DHCPS**, and ETH3 under **Untagged Ports**. **Status** shows Up when a device is connected to ETH3, and **Clients** counts the devices.
- On **Status > Basic Information**, the **VLAN** tab shows VLAN 10 with **Router IP** `172.16.10.1`, **DHCP** On, and ETH3 marked **U**. The **VLAN Clients** table lists its devices.
- A device on ETH3 gets an address from `172.16.10.100` to `172.16.10.199`, with `172.16.10.1` as its gateway.

## Common errors

- **Error:** “Please enter the vlan id!”: enter a **VLAN ID**.
- **Error:** “The VLAN ID must be a number from 2 to 4089.”
- **Error:** “This VLAN ID already exists.”: choose another ID, or click **Mod** on the existing VLAN.
- **Error:** “This VLAN ID is already used by an Ethernet port in VLAN mode.”: a port in vlan mode on **Network > Ethernet** has this ID. Choose another.
- **Error:** “Address value is illegal.”: enter an address with its prefix length, for example `172.16.10.1/24`.
- **Error:** “Address can not be empty.”: the DHCP server needs an **Address**. Enter one, or set **DHCP Server** to **Disable**.
- **Error:** “Please enter the DHCP pool start and end addresses.”
- **Error:** “This address overlaps the subnet of VLAN”, followed by a VLAN and its address: choose a subnet that no other VLAN uses.
- **Error:** “The DHCP pool must be inside the VLAN's subnet.”, “The DHCP pool start must not be after its end.” or “The DHCP pool must not include the router's own address.”: correct the pool.
- A port cannot be chosen: it is not in bridge mode. The row shows why, with a link to **Network > Ethernet**, where you can set it back to **bridge**.
- **Status** shows **No port** or **Down**: no port is a member, or nothing is connected to ETH3. Check the cable.

## Reference

See [VLANs](@network/vlans) for every VLAN setting, and [Ethernet](@network/ethernet) for the port modes.
