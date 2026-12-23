---
title: Change the router's LAN address
description: Move the router and its LAN to another subnet, then reconnect to the web interface at the new address.
menu: Network > LAN; Network > DHCP Server; Status > LAN
who: Administrators.
---

Change the LAN address when `192.168.6.0/24` is already used on your network, or to fit your addressing plan. The LAN address is also the address of the web interface, so saving it cuts your browser session: you reconnect at the new address. This flow moves the LAN from `192.168.6.1/24` to `172.16.50.1/24`.

## Who can do it

Administrators. (Guest accounts can open the pages but cannot save.)

## Before you start

- Choose the new address and prefix, for example `172.16.50.1/24`, in a subnet no other network on the router uses. Write it down: you need it to reconnect.
- Every device on the LAN needs an address in the new subnet afterwards. Devices that get their address from the router take a new one when they reconnect or renew; devices with a fixed address must be changed by hand.
- Settings that name addresses in the old subnet are not changed for you: a custom DHCP pool, static leases and firewall rules. List them before you start.
- LAN users lose their connection until their device has a new address. Pick a quiet time.

## Steps

1. Go to **Network > LAN**.
2. Enter the new address in **IP1**, for example `172.16.50.1/24`.
3. Click **Save**. If your browser is connected through the old address, it moves to the new address after a moment.
4. Make your computer take an address in the new subnet: unplug and replug its cable, or renew its address. A computer with a fixed address needs a new fixed address in the new subnet, for example `172.16.50.200` with mask `255.255.255.0` and gateway `172.16.50.1`.
5. Open `http://172.16.50.1` and sign in again.
6. Go to **Network > DHCP Server**. If **IP Pool** is **custom**, change **Start** and **End** to the new subnet, for example `172.16.50.100` and `172.16.50.200`, and click **Save**. Change or delete static leases with addresses in the old subnet.
7. Update the other settings you listed, such as firewall rules and port forwards that name old addresses.

## What you see after

- **Success:** the web interface opens at `http://172.16.50.1`.
- On **Status > LAN**, **IP** shows `172.16.50.1` and **Subnet Mask** `255.255.255.0`. The **Client List** shows the devices with their new addresses.
- On **Status > Basic Information**, the **LAN** card shows the new **IP Address** and **Subnet Mask**.

## Common errors

- **Error:** “IP1 can not be empty.”: enter the router's main address.
- **Error:** “IP1 value is illegal.”: enter an address with its prefix length, for example `172.16.50.1/24`. The address must not end in `.0` or `.255`.
- **Error:** “Subnet Mask value is out of range [1 - 31].”: the prefix length after the `/` must be 1 to 31.
- **Error:** “IP1,IP2 could not be in the same network section.” (or another pair of boxes): two of **IP1** to **IP4** are in the same subnet. Put each in a different subnet, or empty the extra box.
- The browser does not open the new address: your computer still has an address in the old subnet. Renew it, or give it a fixed address in the new subnet. On Windows, `ipconfig` shows the address and the **Default Gateway**, which is the router's new address.
- You no longer know the address: let your computer take an address from the router and read its **Default Gateway**, which is the router's address. See [Cannot reach the router](@troubleshooting/cannot-reach-the-router). As a last resort, a factory reset restores `192.168.6.1`, but it erases every setting.

## Reference

See [LAN](@network/lan) for the LAN settings, and [DHCP Server](@network/dhcp-server) for the address pool and static leases.
