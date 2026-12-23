---
title: Settings are not saved
description: The common alerts that stop Save, what each one means, and how to correct the value.
---

Full details: [The web interface](@getting-started/the-web-interface), [LAN](@network/lan), [VLANs](@network/vlans), [DHCP Server](@network/dhcp-server), [MAC Filter](@security/mac-filter), [How the router reports problems](@troubleshooting/how-the-router-reports-problems).

Many messages start with the name of the field, which the page puts in front of the text. Below, "…" stands for that name: "… can not be empty." appears, for example, as "Old Password can not be empty.".

### Messages that start with a field's name

| Message or symptom | What it means | What to do |
|---|---|---|
| "… can not be empty." | A required field is empty. Required fields are marked with a red `*`. Some pages also show this message when the value in the field cannot be used. | Fill in the field with a value that the page's settings table allows. |
| "… value is out of range [1 - 65535]." (the numbers in brackets change with the field) | The number is outside the range the field allows. The field goes back to its previous value. | Type a number within the range in brackets. |
| "… has illegal characters, must be [ 0 - 9 ]." | A number field holds letters, spaces or signs. | Type digits only. |
| "… value is illegal." | The field needs an IPv4 address, and the value is not four numbers from 0 to 255 separated by dots, or a value written as address/prefix has no `/` part. For the router's own addresses, an address cannot start with `0`, `127`, `224` or `255`, be in `169.254.x.x`, or end in `.0` or `.255`. The field goes back to its previous value. | Write the address like `192.168.6.20`, or `192.168.6.1/24` where a prefix is asked for. |
| "Subnet Mask value is out of range [1 - 31]." | The prefix length after `/` is outside the range in brackets. | Use a prefix length in the range, for example `/24`. |
| "… has illegal characters." followed by a list in brackets, for example (letter,digit) | The field allows only the characters in the list. | Remove the other characters, such as spaces, accents or symbols. |
| "… is not allowed to contain a space." | The field cannot hold spaces. | Remove the spaces. |
| "… has illegal ascii code." | The field holds characters that are not plain letters, digits or punctuation, for example letters with accents or symbols from another alphabet. | Use plain letters, digits and punctuation. |
| An alert that the field has illegal characters, followed by `?` `!` `"` and a backslash | Many text fields refuse these four characters. | Remove them. |

### Lists, rules and addresses

| Message or symptom | What it means | What to do |
|---|---|---|
| "The total number of rules is limited" | The list is full. For example, each table of [IP Filter](@security/ip-filter), [MAC Filter](@security/mac-filter) and [Domain Filter](@security/domain-filter) holds 20 rules, [VPDN](@vpn/vpdn) holds 10 connections of each protocol, and [Certificate](@vpn/certificate) holds 10 files. | Delete an entry you no longer need, or combine rules. |
| "IP1,IP2 could not be in the same network section." (with the names of the two addresses) | On [LAN](@network/lan), two of the addresses **IP1** to **IP4** are in the same subnet. | Give each address its own subnet, or clear the extra one. |
| "This VLAN ID already exists." | Another VLAN has this ID. | Choose a free ID, or click **Mod** on the existing VLAN. |
| "The VLAN ID must be a number from 2 to 4089." | The VLAN ID is out of range. | Use 2 to 4089. |
| "This VLAN ID is already used by an Ethernet port in VLAN mode." | An Ethernet port uses this ID. | Choose another ID, or change the port on [Ethernet](@network/ethernet). |
| "This address overlaps the subnet of VLAN", followed by the VLAN and its address | The VLAN's address is in the subnet of another VLAN. | Give each VLAN its own subnet. |
| "The DHCP pool must be inside the VLAN's subnet." | **DHCP Pool Start** or **DHCP Pool End** is outside the VLAN's subnet. | Choose a pool in the subnet of the VLAN's **Address**. |
| "The DHCP pool start must not be after its end." | Start is higher than End. | Swap them. |
| "The DHCP pool must not include the router's own address." | The VLAN's own address is inside the pool. | Move the pool so that it leaves the router's address out. |
| "Please enter the DHCP pool start and end addresses." | The VLAN's DHCP server is on, and the pool is empty. | Enter both addresses, or let the page fill in a pool for the **Address**. |
| "The MAC Address length is not correct." / "Invalid MAC address format." | The MAC address is not written as six pairs of hexadecimal digits. | Write it like `00:1A:4D:34:B1:8E`, with colons. |
| "The MAC Address cannot be the broadcast address." | `FF:FF:FF:FF:FF:FF` is not a device. | Enter the device's own MAC address. |
| "The second character of MAC must be even number : [0, 2, 4, 6, 8, A, C, E]." | An odd second character marks a group address, which no single device has. | Check the MAC address on the device. |
| "This MAC has a record." | The same MAC address is entered twice in the form. | Enter each MAC address once. |

### Pages that show a short message

The newer pages use their own messages. They name what to correct.

| Message or symptom | What it means | What to do |
|---|---|---|
| "A field has characters that are not allowed." / "A box holds a character that is not allowed." / "A value has characters that are not allowed." | A field on a page such as [Address Lists](@security/address-lists), [Raw Rules](@security/raw-rules), [Mangle Rules](@security/mangle-rules), [Rate Limits](@security/rate-limits), [IPv6 Filter](@security/ipv6-filter), [Policy Routing](@forward/policy-routing) or [Route Filters](@forward/route-filters) has a character that is not allowed. | Check each field against the page's settings table. |
| "The values were not accepted." | On [QoS](@network/qos) or [Packet Duplication](@network/packet-duplication), the router refused the values. | Check the ranges in the page's settings table, and try again. |
| "The limit of rules or interfaces is reached." | [Packet Duplication](@network/packet-duplication) is full. | Delete a rule or an interface first. |
| "Not saved: too many hosts in the queues, or an invalid interface list." | On [Simple Queues](@network/simple-queues), the per-host and fair-share queues hold too many hosts (more than 1024 in all), or the interface list is wrong. | Use smaller targets, fewer queues, or correct the interface list. |
| "Delete it?" | The page asks before it deletes a row. | Click **OK** to delete, or **Cancel**. |

### If Save seems to do nothing

1. Look for an alert box, or a message on the page next to a field or above a table.
2. Check that the page's service switch shows **Enabled**: while it is off, the settings are greyed out and cannot be changed.
3. Check that you are signed in with an administrator account. A guest account can look but not change.
4. Click **Refresh** to see the values the router holds now.
5. If the router showed "store error.", try again. If it repeats, see [Getting help](@troubleshooting/getting-help).
