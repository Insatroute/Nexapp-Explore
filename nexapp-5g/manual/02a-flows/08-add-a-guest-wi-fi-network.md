---
title: Add a guest Wi-Fi network
description: Give guests their own Wi-Fi network on a VLAN with its own addresses, and keep them away from the LAN.
menu: Network > VLANs; Network > WLAN; Security > Zone Firewall
who: Administrators.
---

A guest network is an extra SSID whose devices join a VLAN of their own, with their own DHCP addresses. The router routes between that VLAN and the LAN, so a zone firewall policy is needed to keep guests away from your LAN devices. Guests keep internet access.

## Who can do it

Administrators. (Guest accounts can open the pages but cannot save.)

## Before you start

- Turn on Wi-Fi first: see [Turn on Wi-Fi](@flows/turn-on-wi-fi). The radios that send the guest SSID must be on and in **ap** mode.
- Choose a VLAN ID (2 to 4089) and a subnet no other network on the router uses. This flow uses VLAN `20` and `172.16.20.0/24`.
- The router serves up to 10 SSIDs in total, and an SSID on both radios counts as 2.
- After you add an SSID, the router may ask for a restart. A restart cuts every user off for a moment, so pick a quiet time.

## Steps

1. Go to **Network > VLANs** and click **Add**.
2. Enter **VLAN ID** `20`. Leave every port at **Not a member**: the guest VLAN needs no Ethernet port.
3. Enter **Address** `172.16.20.1/24`.
4. Set **DHCP Server** to **Enable**. If **DHCP Pool Start** and **DHCP Pool End** are empty, the page fills in `172.16.20.100` and `172.16.20.199`; change them if you want. Click **Save**.
5. Go to **Network > WLAN** and click **Add SSID**.
6. Enter **SSID** `Guest` and set **Radio** to **both**.
7. Set **Security Mode** to **wpa2/wpa3** and **Authentication** to **Pre-shared key**, and enter a **WPA Shared Key** of 8 to 63 characters.
8. Set **VLAN** to VLAN 20. Leave **Enable** ticked. Click **Save**.
9. If the page shows “Reboot the router to apply the new SSID slots:”, restart the router from **System > Files**.
10. Go to **Security > Zone Firewall** and check that the **Zone Firewall** switch shows **Enabled**. Click **Add Zone**, enter `LAN` in **Zone**, tick **LAN bridge** and click **Save**. Click **Add Zone** again, enter `GUEST`, tick the guest VLAN (VLAN 20, shown with the guest SSID's name) and click **Save**. Leave **Leaving the zone** at **accept** for both, so that both keep internet access.
11. In **Zone Policies**, add a policy with **Source Zone** `GUEST`, **Destination Zone** `LAN` and **Rule Action** **drop**. Click **Add**.

Steps 10 and 11 are described in full in [Isolate guest Wi-Fi from the LAN](@security/zone-firewall#isolate-guest-wi-fi-from-the-lan).

## What you see after

- **Success:** the **SSIDs** list on **Network > WLAN** shows `Guest` with **Radio** both, **VLAN** VLAN 20 and **On**.
- The VLAN list on **Network > VLANs** shows VID 20 with its **Address** and, under **DHCPS**, the pool `172.16.20.100 - 172.16.20.199`.
- A device that joins `Guest` gets an address in `172.16.20.0/24`. On **Status > Basic Information**, the **LAN** tab shows it with **Network** VLAN 20, and the **VLAN** tab counts it under **Clients**.
- From a guest device, a website opens, but a LAN device (for example a printer at `192.168.6.50`) does not answer. The policy's **Hits** count on **Security > Zone Firewall** goes up.

## Common errors

- **Error:** “This VLAN ID already exists.”: choose another VLAN ID, or use the VLAN that exists.
- **Error:** “The VLAN ID must be a number from 2 to 4089.”
- **Error:** “This address overlaps the subnet of VLAN”, followed by a VLAN and its address: choose a subnet no other VLAN uses.
- **Error:** “The DHCP pool must be inside the VLAN's subnet.”, “The DHCP pool start must not be after its end.” or “The DHCP pool must not include the router's own address.”: correct **DHCP Pool Start** and **DHCP Pool End**.
- **Error:** “At most 10 SSIDs in total (an SSID on both radios counts as 2).”: delete an SSID you do not need, or set **Radio** to one band.
- **Error:** “The radio has no free SSID slot.”: the radio serves as many SSIDs as it can. Delete an extra SSID on that radio.
- **Error:** “The radio is in station mode; it cannot serve SSIDs.”: a radio in station mode serves no SSIDs. Choose the other radio in **Radio**, or set the radio back to **ap**.
- Guests can reach LAN devices: the zone firewall policy is missing. Do steps 10 and 11, and check that the **Zone Firewall** switch shows **Enabled**.
- Guest devices get no address: check that **DHCP Server** is **Enable** on the VLAN, and that the SSID's **VLAN** is VLAN 20.

## Reference

See [VLANs](@network/vlans), [WLAN](@network/wlan#add-a-guest-ssid) and [Zone Firewall](@security/zone-firewall).
