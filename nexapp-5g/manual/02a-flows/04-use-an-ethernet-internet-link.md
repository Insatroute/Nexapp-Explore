---
title: Use an Ethernet port as the internet link
description: Connect an Ethernet port to a wired internet line and make it the link that carries internet traffic.
menu: Network > Ethernet; Network > Network Type; Forward > NAT; Status > Routing Table
who: Administrators.
---

At the factory all five Ethernet ports are LAN ports, and internet traffic goes over the cellular modem. To use a fibre, cable or DSL line, set one port to an internet (WAN) mode, make it the default route, and add a **MASQ** rule so that LAN devices can share the port's address. When you save the default route, internet traffic moves from the cellular link to the port.

## Who can do it

Administrators. (Guest accounts can open the pages but cannot save.)

## Before you start

- Find out from your provider how the line gives its address: automatically (**wan-dhcp**), as a fixed address with a gateway and a DNS server (**wan-static**), or with a PPPoE user name and password (**wan-pppoe**).
- Choose a port your computer is not connected to. This flow uses ETH1, marked LAN1 on the case. As soon as you save, the port leaves the LAN, and a computer on it loses its connection to the router.
- To share traffic between the line and 5G later with Load Balance, use ETH0 instead: Load Balance offers ETH0 only. See [Share traffic over two internet links](@flows/share-traffic-over-two-links).
- A cable from the port to your provider's modem or fibre terminal.

## Steps

1. Go to **Network > Ethernet** and click **Mod** on **ETH1**.
2. Set **Mode** to **wan-dhcp** and **Zone** to **WAN**.
   - For a fixed address, choose **wan-static** and enter **IP** (for example `203.0.113.10/24`), **Gateway** (for example `203.0.113.1`) and **DNS** from your provider.
   - For a PPPoE line, choose **wan-pppoe** and enter **Username** and **Password**. Enter **Service Name** only if your provider gives you one.
3. Click **Save**.
4. Connect the port to your provider's equipment.
5. In the port list, check the row of ETH1: **Status** shows up and **IP Address** shows the address. Note the port's name in the **Interface Name** column.
6. Go to **Network > Network Type**.
7. Set **Default Route** to the port, under its name from the **Interface Name** column.
8. Leave **DNS Type** at **interface** and set **Interface Name** to the same port.
9. Click **Save**. Internet traffic now goes over the port.
10. Go to **Forward > NAT** and click **Add**. Set **NAT Type** to **MASQ**, choose the port in **Interface** under its name from the **Interface Name** column, and click **Save**. With factory settings the **MASQ** list holds only the cellular modem: without this rule the router itself reaches the internet over the port, but devices on the LAN do not.
11. Go to **System > Network Test**, enter `8.8.8.8` in **Destination** and click **Ping**. Then ping a name, for example `www.google.com`. Then open a website on a computer on the LAN.

To go back to the cellular link, set **Default Route** and **Interface Name** on **Network > Network Type** back to **modem**. The **MASQ** rule for the port can stay.

## What you see after

- **Success:** on **Network > Ethernet**, the port's row shows **Mode** wan-dhcp (or the mode you chose), **Status** up, and the address in **IP Address**. For wan-static, **Detail** shows the gateway and the DNS server.
- On **Forward > NAT**, the **MASQ** list shows the port next to the cellular modem.
- On **Status > Routing Table**, the default route (**Network** `0.0.0.0`, **Subnet Mask** `0.0.0.0`) shows the port in **Interface**.
- On **System > Network Test**, **Result** shows replies with times for the address and for the name.

## Common errors

- **Status** shows down: the cable or the line has no link. Check the cable, and that the provider's equipment is on.
- **Status** is up but **IP Address** stays empty in wan-dhcp mode: the line gives no address. Check with your provider; the line may need **wan-pppoe** or **wan-static**.
- **Error:** “IP value is illegal.”: enter **IP** as an address with its prefix length, for example `203.0.113.10/24`.
- **Error:** “Subnet Mask value is out of range [1 - 31].”: the prefix length after the `/` must be 1 to 31.
- **Error:** “Gateway value is illegal.” or “DNS value is illegal.”: enter a single IPv4 address, for example `203.0.113.1`.
- **Error:** “DNS1 can not be empty.”: on **Network Type**, **DNS Type** is **custom**. Enter **DNS1**, or set **DNS Type** back to **interface**.
- The port is not in the **Default Route** list: only ports that are not in bridge mode are listed. Save the port in a WAN mode first, then reload **Network Type**.
- **System > Network Test** gets replies, but computers on the LAN cannot reach the internet: the **MASQ** rule for the port is missing. Add it on **Forward > NAT** (step 10).
- Pings to the address work but names do not: the DNS servers do not answer. Check that **Interface Name** on **Network Type** is the port, or use your own DNS servers with **DNS Type** **custom**.
- The web interface stopped answering after you saved the port: you changed the port your computer is connected to. Connect the computer to another LAN port and open `http://192.168.6.1` again.

## Reference

See [Ethernet](@network/ethernet) for the port modes and settings, and [Network Type](@network/network-type) for the default route and DNS.
