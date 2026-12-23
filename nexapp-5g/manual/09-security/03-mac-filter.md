---
title: MAC Filter
description: Accept or drop traffic from particular devices by their MAC address.
menu: Security > MAC Filter
---

MAC Filter accepts or drops traffic by the sender's MAC address, so a rule follows the device even when its IP address changes. Like [IP Filter](@security/ip-filter), it has two tables, each with its own rules and its own **Filter mode**:

- **INPUT Filter**: traffic from the device to the router itself, for example to the web interface.
- **FORWARD Filter**: traffic from the device through the router, for example to the internet.

> [!NOTE]
> A MAC address is only seen on the router's own local network (LAN and Wi-Fi). Traffic from beyond another router carries that router's MAC address. Many phones and laptops also use a different, random MAC address for each Wi-Fi network; check the address the device uses on your network.

## The rule tables

| Column | Shows |
|---|---|
| **MAC Address** | The device's MAC address. |
| **Action** | **Accept** or **Drop**. |
| **Operation** | **Mod** changes the rule, **Delete** deletes it. |

At the bottom of the page: **Add** opens the rule form, **Refresh** reloads the page. Each table holds up to 20 rules.

## Filter mode

Each table has a **Filter mode** with two buttons. The button of the mode in use is greyed out.

| Mode | What it does |
|---|---|
| **Black List** (default) | Traffic from all devices is allowed, except devices with a Drop rule. |
| **White List** | Traffic from all devices is dropped, except devices with an Accept rule. |

When you click the other mode, the router asks you to confirm: "The next step will lead to opposite rules". Click **OK** to switch.

> [!CAUTION]
> **White List on INPUT Filter can lock you out of the router.** As soon as you switch, the router drops traffic to itself from every device without an Accept rule, including your own PC. Add an Accept rule with your own PC's MAC address first, and follow the steps in **Allow only listed devices to manage the router** below.

## Rule settings

Click **Add** (or **Mod** on a rule) to open the form.

| Setting | What it does | Values |
|---|---|---|
| **MAC** | The device's MAC address. | Six pairs of hex digits separated by colons, for example `00:1A:4D:34:B1:8E`. Required. |
| **Default Action** | What the rule does with the device's traffic. | **Accept** (default), **Drop** |
| **Filter mode** | The table the rule goes into. In this form, **Filter mode** chooses the table, not the Black List or White List mode. | **Input** (default), **Forward**, **Both** (adds the rule to both tables; offered only when you add a rule) |

Click **Save** to store the rule, or **Return** to go back without saving.

## Block a device

1. Go to **Security > MAC Filter** and click **Add**.
2. Enter the device's MAC address in **MAC**, for example `00:1A:4D:34:B1:8E`.
3. Set **Default Action** to **Drop**.
4. Set **Filter mode** to **Both**, so the device can reach neither the router nor the internet.
5. Click **Save**.
6. Check that both tables are in **Black List** mode.

## Allow only listed devices to manage the router

Follow the steps in this order.

1. Find the MAC address of your admin PC. On Windows, run `ipconfig /all` and read **Physical Address** of the network adapter you use to reach the router. Windows shows it with dashes; type it with colons.
2. Go to **Security > MAC Filter** and click **Add**.
3. Enter your PC's MAC address, set **Default Action** to **Accept** and **Filter mode** to **Input**. Click **Save**.
4. Add an Accept rule in the same way for every other device that must reach the router itself. In **White List** mode this includes every LAN device that gets its address from the router's DHCP server or uses the router as its DNS server.
5. Check that your PC's MAC address is listed in the **INPUT Filter** table with **Accept**.
6. In **INPUT Filter**, click **White List**, then click **OK** to confirm.
7. Reload the page on your admin PC to check that you still have access.

> [!CAUTION]
> If your PC's MAC address is missing or wrong when you switch, the web page can no longer be reached from it. Connecting through a different adapter (for example Wi-Fi instead of a cable) also changes the MAC address the router sees. If you lose access, see [Cannot reach the router](@troubleshooting/cannot-reach-the-router).

## Related

- [IP Filter](@security/ip-filter): accept or drop traffic by IP address, protocol and port.
- [Wi-Fi Clients](@status/wi-fi-clients): see the devices connected to the Wi-Fi.
