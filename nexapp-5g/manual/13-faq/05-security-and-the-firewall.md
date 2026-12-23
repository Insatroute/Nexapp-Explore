---
title: Security and the firewall
description: The factory security settings, management access, getting back in after a lockout, the zone firewall, NAT, and blocking websites and devices.
---

## Is the router safe with its factory settings?

From the internet side, the web interface, SSH and Telnet are off. From the LAN, every management service is on, including Telnet and the **SSH** maintenance access for Nexapp support. Set a strong administrator password, change or delete the guest account, and turn off on **Security > Access Control** the services you do not use. See [Accounts and access](@introduction/accounts-and-access#keep-the-router-secure) and [Turn off access you do not use](@flows/turn-off-access-you-do-not-use).

## What is the difference between SSH and SSH(CLI) on Access Control?

**SSH(CLI)** is the router's command line over SSH, on port 22. **SSH** is maintenance access for Nexapp support. Keep **SSH** off on both sides; turn it on only when Nexapp support asks you to, and off again afterwards. See [Access Control](@security/access-control).

## How do I get back in after I locked myself out?

If you turned off the web interface under **Local Access Control** and **SSH(CLI)** or **TELNET** is still on, open the command line over SSH or Telnet and turn the web interface back on with the commands in [Cannot reach the router](@troubleshooting/cannot-reach-the-router). If no way in is left, restore the factory settings with the reset button. Then import a backup that you exported before the change, or set the router up again: a backup exported after the change locks you out again.

## I turned on the Zone Firewall but nothing changed. Why?

The zone firewall does not filter interfaces that are in no zone, and a new router has no zones. Create the zones first, for example LAN, GUEST and WAN, then add zone policies and rules. The zone firewall checks IPv4 traffic only; for IPv6, use **Security > IPv6 Filter**. See [Zone Firewall](@security/zone-firewall).

## Do I need a NAT rule for the LAN to reach the internet?

Not for the cellular link. The router already translates the addresses of LAN traffic that goes out to the internet over the cellular modem: with factory settings, the **MASQ** list holds the cellular modem interfaces. If you make an Ethernet port the internet link, add one **MASQ** rule for that port. Other NAT rules are for other jobs, such as opening a port to a device. See [NAT](@forward/nat) and [Use an Ethernet port as the internet link](@flows/use-an-ethernet-internet-link).

## How do I let the internet reach a camera or server on my LAN?

Add a **DNAT** rule (port forwarding) on **Forward > NAT**, so that traffic for a chosen port goes to the device. You can add up to 20 DNAT rules. A rule cannot be changed: to change it, delete it and add it again. See [Open a port to a device](@flows/open-a-port-to-a-device) and [NAT](@forward/nat).

## How do I block a website?

On **Security > Domain Filter**, add a rule with a keyword from the domain name: the keyword `google`, for example, matches `www.google.com`. To block a whole application, such as youtube or bittorrent, use **Security > Application Filter**. See [Block websites](@flows/block-websites) and [Domain Filter](@security/domain-filter).

## How do I keep one device off the network?

**Security > MAC Filter** drops traffic by the device's MAC address, so the rule follows the device even when its IP address changes. For a Wi-Fi device, **Block** on **Status > Wi-Fi Clients** works at once, but only until the Wi-Fi restarts. See [Block a device](@flows/block-a-device) and [MAC Filter](@security/mac-filter).

## Devices get wrong addresses from a rogue DHCP server. How do I stop it?

Use **Security > DHCP Snooping**: the router drops DHCP server replies that arrive on an untrusted port. The Wi-Fi rows are **Untrusted** by default and the LAN ports **Trusted**. Traffic between two LAN ports is switched in hardware, so marking a LAN port **Untrusted** protects the Wi-Fi clients, not the devices on the other LAN ports. See [DHCP Snooping](@security/dhcp-snooping).
