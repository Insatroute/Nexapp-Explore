---
title: Open a port to a device on the LAN (port forwarding)
description: Let the internet reach a camera, server or other device on the LAN on a chosen port.
menu: Forward > NAT; Status > Modem
who: Administrators.
---

A DNAT rule (port forward) sends traffic that reaches the router's public address on one port to a device on the LAN. In this flow, a camera's web page at `192.168.6.50` port 80 is opened to the internet on port 8080. Anyone on the internet who knows the address and the port can reach the device, so open only what you need.

## Who can do it

Administrators. (Guest accounts can open the pages but cannot save.)

## Before you start

- Give the device a fixed address, so that the rule keeps pointing at it: see [Give a device a fixed address](@flows/give-a-device-a-fixed-address).
- Find the router's public address. For the cellular link it is the **IP address** on **Status > Modem**.
- Some mobile operators give the router a private address behind their own NAT. The router then cannot be reached from the internet, and no port forward helps. Ask your operator for a public IP address.
- Choose an outside port that the router itself does not use for remote management.
- If you use the zone firewall, the forwarded traffic must also be allowed there. See [Zone Firewall](@security/zone-firewall).

## Steps

1. Go to **Forward > NAT**. Check that **Dnat enable** is **Enable**. If it is not, set it and click **Save**.
2. Click **Add**.
3. Choose **NAT Type** **DNAT** and **Protocol** **tcp**.
4. Leave **Original Address Type** at **interface**, and choose the internet link in **Interface**. With factory settings, that is the cellular modem.
5. Enter **Original Port** `8080`.
6. Enter **Mapping Address** `192.168.6.50` and **Mapping Port** `80`.
7. Click **Save**.
8. From outside your network, for example from a phone on mobile data with its Wi-Fi off, open `http://203.0.113.10:8080`, where `203.0.113.10` is the router's public address.

Rules can only be deleted. To change a rule, click **Del** on it and add it again.

> [!WARNING]
> A DMZ host is open to everything that reaches the interface. Prefer port forwards for the services you need.

## What you see after

- **Success:** the **DNAT** table shows the rule with **Protocol** tcp, **Original Port** 8080, **Mapping Address** `192.168.6.50` and **Mapping Port** 80.
- From the internet, `http://203.0.113.10:8080` opens the camera's web page.

## Common errors

- **Error:** “Mapping Address can not be empty.”: enter the device's address.
- **Error:** “Original Address can not be empty.”: with **Original Address Type** **static**, enter the address the traffic is sent to, or choose **interface**.
- **Error:** “Original port and mapping port must be empty or not at the same time .”: fill in both ports, or leave both empty.
- **Error:** “Make sure the original port has the same kind,and the same discrepancy with the mapping port.”: a range must have the same size on both sides, for example `8000-8010` to `9000-9010`.
- **Error:** “Original Port value is out of range [1 - 65535].” or “Mapping Port value is out of range [1 - 65535].”: enter a port from 1 to 65535.
- The page does not open from the internet: check the public address on **Status > Modem**, and that it is not a private address. Check that the device answers on its own port from the LAN, and that the zone firewall allows the traffic.
- The rule is listed under **DMZ** instead of **DNAT**: it has **Protocol** all and no ports, which does the same as a DMZ host. Delete it and add it again with the protocol and the ports.

## Reference

See [NAT](@forward/nat) for every NAT setting and the port rules.
