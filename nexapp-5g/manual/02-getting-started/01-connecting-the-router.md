---
title: Connecting the router
description: Insert the SIM card, connect your computer and power the router on.
---

Before you can sign in, the router needs a SIM card, power and a cable to your computer.

## What is in the box

- The router.
- The power adapter and its power cable.
- The cellular antennas.
- The Wi-Fi antennas.

## What you need

- A standard-size SIM card (Mini-SIM, 25 × 15 mm) with a data plan, and its PIN if the SIM is locked. For a smaller SIM card, use a SIM adapter.
- The APN of your mobile operator, with a user name and password if the operator uses them.
- A computer with an Ethernet port and a web browser.
- An Ethernet cable.
- For a wired internet link (optional): a cable from your modem or internet line.

Use only the power adapter supplied with the router.

The input voltage and current are printed on the adapter.

## Insert the SIM card

Insert the SIM card before you power the router on.

1. Make sure the router is not connected to power.
2. Insert the SIM card into the slot marked **SIM1**. The router uses SIM 1 unless you choose SIM 2.
3. If you have a second SIM card, insert it into **SIM2**. You choose which slot a modem profile uses on [Network > Modem](@network/modem).

## Fit the antennas

1. Screw the cellular antennas onto the connectors marked **Cellular-1** to **Cellular-8**.
2. Screw the Wi-Fi antennas onto **WIFI-1** and **WIFI-2**.
3. Tighten them by hand only.

Fit the antennas before you power the router on. The connectors are on two sides of the case.

## Connect your computer

1. Connect an Ethernet cable from your computer to one of the ports marked **LAN1** to **LAN4**. In the factory settings the port marked **WAN** is a LAN port too.
2. Set your computer's network adapter to get an IP address automatically (DHCP).

The router's DHCP server gives the computer an address in `192.168.6.0/24`, with `192.168.6.1` as its gateway.

## Power the router on

1. Plug the power adapter into the connector marked **POWER** and switch on the power.
2. Wait for the router to start. The **SYS** light is on when it is running.
3. Check your computer's network adapter. When it has an address that starts with `192.168.6.`, the router is ready.

Continue with [Signing in](@getting-started/signing-in).

## If your computer gets no address

Give the computer a fixed address on the router's LAN:

| Setting | Value |
|---|---|
| IP address | An unused address in the LAN, for example `192.168.6.200` |
| Subnet mask | `255.255.255.0` |
| Default gateway | `192.168.6.1` |
| DNS server | `192.168.6.1` |

Then open `http://192.168.6.1`. If the page still does not open, see [Cannot reach the router](@troubleshooting/cannot-reach-the-router).

> [!NOTE]
> Someone may have changed the router's LAN address. If you cannot find it, restore the factory settings. See [Factory settings](@introduction/factory-settings).

## Connect a wired internet link

The factory settings use the cellular modem for internet. To use a wired link as well, or instead:

1. Sign in and set one port to an internet (WAN) mode on [Network > Ethernet](@network/ethernet).
2. Connect that port to your modem or internet line.
3. To switch between the cellular and wired links automatically, set up [Link Backup](@network/link-backup).

## Related

- [The router](@introduction/the-router): the ports and slots.
- [Factory settings](@introduction/factory-settings).
