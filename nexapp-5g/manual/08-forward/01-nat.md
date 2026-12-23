---
title: NAT
description: Forward ports to devices on the LAN, translate source addresses, and set up masquerading and a DMZ host.
menu: Forward > NAT
---

NAT (network address translation) maps addresses and ports between the router's networks. Use it to:

- **DNAT** (port forwarding): let the internet reach a camera, server or other device on the LAN on
  a chosen port.
- **SNAT**: change the source address of traffic as it leaves the router.
- **MASQ** (masquerading): hide the addresses of traffic leaving through an interface behind that
  interface's own address.
- **DMZ**: send the incoming traffic of an interface to one device on the LAN.

The router already translates the addresses of LAN traffic that goes out to the internet over the
cellular link: with factory settings, the **MASQ** list holds the cellular modem interfaces. You do
not need a rule for that. If you make an Ethernet port the internet link, add a **MASQ** rule for
that port: the router translates only the traffic that leaves through an interface in the **MASQ**
list. See [Use an Ethernet port as the internet link](@flows/use-an-ethernet-internet-link).

## The NAT page

| Section | What it shows |
|---|---|
| **MASQ** | The interfaces with masquerading: **Interface**, and a **Delete** button under **Operation**. |
| **Snat enable** | Turns all SNAT rules on or off. Default Enable. |
| **SNAT** | The SNAT rules: **Protocol**, **Original Address**, **Original Port**, **Mapping Address**, **Mapping Port**, and a **Del** button under **Operation**. |
| **Dnat enable** | Turns all DNAT rules on or off. Default Enable. |
| **DNAT** | The DNAT rules, with the same columns as SNAT. |
| **DMZ** | The DMZ hosts: **Interface**, **Mapping Address**, and a **Del** button under **Operation**. |

Buttons: **Save** applies the two enable settings. **Add** opens a new rule. **Refresh** reloads the
page.

Rules can only be deleted. To change a rule, delete it and add it again. A DNAT rule with protocol
all and no ports does the same as a DMZ host, and the page lists it under **DMZ**.

## Add a rule

Click **Add** and choose the **NAT Type**: DNAT (the default), SNAT, MASQ or DMZ. You can add up to
20 DNAT rules, 20 SNAT rules and 20 MASQ rules. **Save** adds the rule; **Return** goes back to the
list without saving.

### DNAT (port forwarding)

| Setting | What it does | Values |
|---|---|---|
| **Protocol** | The protocol to forward. | all, tcp, udp, icmp |
| **Original Address Type** | How you give the address the traffic arrives on. **interface**: choose the interface in **Interface**, usually the WAN. **static**: type the address in **Original Address**. | interface (default), static |
| **Interface** | With interface: the interface the traffic arrives on. | The router's interfaces, such as the cellular modem. |
| **Original Address** | With static: the address the traffic is sent to. | An address such as `192.168.8.1`, a network such as `192.168.8.0/24`, or `any`. Required with static. |
| **Original Port** | The port the traffic arrives on. | 1–65535, or a range such as `100-200`. |
| **Mapping Address** | The device on the LAN that receives the traffic. | IPv4 address. Required. |
| **Mapping Port** | The port on that device. | 1–65535, or a range of the same size as **Original Port**. |

### SNAT

| Setting | What it does | Values |
|---|---|---|
| **Protocol** | The protocol to translate. | all, tcp, udp, icmp |
| **Original Address** | The source address or network to translate. | Address, network, or `any`. Required. |
| **Original Port** | The source port to translate. | 1–65535, or a range. |
| **Mapping Address Type** | What to translate to. **interface**: the address of the interface chosen in **Interface**. **static**: the address in **Mapping Address**. | interface (default), static |
| **Mapping Address** | With static: the new source address. | IPv4 address. Required with static. |
| **Mapping Port** | The new source port. | 1–65535, or a range of the same size. |

### MASQ

| Setting | What it does |
|---|---|
| **Interface** | Traffic leaving through this interface gets the interface's own address as its source. Use it, for example, for a tunnel whose far end does not know your LAN. |

### DMZ

| Setting | What it does |
|---|---|
| **Interface** | The interface whose incoming traffic is sent on, usually the WAN. |
| **Mapping Address** | The DMZ host on the LAN. |

### Port rules

- Fill in both the original and the mapping port, or leave both empty.
- A range must have the same size on both sides: `8000-8010` maps to `9000-9010`, not to `9000-9020`.
- With protocol icmp the port fields are hidden.
- Keep ranges under 100 ports, as the help on the page advises.

## Forward a port to a camera on the LAN

This example opens a camera's web page, at `192.168.6.50` port 80, to the internet on port 8080.

1. Go to **Forward > NAT**. Check that **Dnat enable** is **Enable**.
2. Click **Add**.
3. Choose **NAT Type** **DNAT** and **Protocol** **tcp**.
4. Leave **Original Address Type** at **interface**, and choose the WAN in **Interface**. With factory
   settings, that is the cellular modem.
5. Enter **Original Port** `8080`.
6. Enter **Mapping Address** `192.168.6.50` and **Mapping Port** `80`.
7. Click **Save**.
8. From outside your network, open `http://203.0.113.10:8080`, where `203.0.113.10` is the router's
   public address.

> [!TIP]
> Give the camera or server a fixed address, or reserve one for it on
> [DHCP Server](@network/dhcp-server), so that the rule keeps pointing at it.

> [!NOTE]
> Do not forward a port that the router itself uses for remote management. Choose another outside
> port instead.

> [!WARNING]
> A DMZ host is open to everything that reaches the interface. Prefer port forwards for the services
> you need.

## Related

- [Zone Firewall](@security/zone-firewall): allow or block the forwarded traffic.
- [Routing](@forward/routing): routes for translated traffic.
