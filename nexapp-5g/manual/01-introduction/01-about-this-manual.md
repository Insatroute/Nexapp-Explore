---
title: About this manual
description: Who the manual is for, how it is organised and how to read its conventions.
---

This manual explains how to install, set up and look after the Nexapp 5G Router, model IRX100-5G, with firmware 09.02.48. It covers every page of the router's web interface and the router's command line.

## Who it is for

The manual is written for the network administrator or installer who sets up and looks after the router. It assumes that you know networking: IP addresses and subnets, DHCP, VLANs, routing, VPNs and RADIUS. It does not explain those topics.

## How it is organised

| Chapter | What it covers |
|---|---|
| [Introduction](@introduction) | The router, key concepts, its factory settings, accounts and access. |
| [Getting started](@getting-started) | Connecting the router, signing in, the web interface and a quick start. |
| [Flows](@flows) | Step-by-step instructions for the jobs you do most often, from start to finish. |
| [Status](@status) | The pages that show what the router is doing now. |
| [Network](@network) | Ports, the LAN, VLANs, Wi-Fi, the cellular modem, failover, DHCP and QoS. |
| [IPv6](@ipv6) | IPv6 on the LAN and on the internet side. |
| [Applications](@applications) | Services such as SNMP, SMS, RADIUS, the captive portal, DDNS and cloud management. |
| [VPN](@vpn) | IPsec, WireGuard, OpenVPN, GRE tunnels and the VPN servers. |
| [Forward](@forward) | NAT, static and policy routing, and the routing protocols. |
| [Security](@security) | Filters, the zone firewall and management access. |
| [System](@system) | Logs, the clock, accounts, certificates, tests, firmware and backups. |
| [Command line](@command-line) | Managing the router from its command line. |
| [Common errors and troubleshooting](@troubleshooting) | What the router's messages mean, and what to do when something does not work. |
| [Frequently asked questions](@faq) | Short answers to the questions customers ask most. |
| [Glossary](@glossary) | The terms used in the web interface and in this manual, A to Z. |

The chapters from Status to System follow the router's left menu, in the same order. Each page of the web interface has its own section.

## How a page is described

A section that describes a page of the web interface starts with:

- where the page is in the menu, for example **System > Clock**;
- who can use it. "Administrators. Guest accounts can look but not change." means a guest account can open the page and read it. "Administrators only." means a guest account cannot open or use the page.

Then the section gives what the page is for, a table of its settings with their values and defaults, the steps for common tasks, and links to related pages.

## Conventions

| Written as | Means |
|---|---|
| **Save** | Text exactly as the screen shows it: a button, a field, a tab or a message. |
| **Network > LAN** | A page: click **Network** in the left menu, then the **LAN** tab. |
| `192.168.6.1` | A value you type, or text you type on the command line. |
| `192.168.6.1/24` | The router's factory LAN address. Examples use it so that you can follow them on a new router. |
| `10.x.x.x`, `172.16.x.x` | Example addresses for other private networks. Use your own. |
| `203.0.113.x`, `198.51.100.x` | Example public addresses. Use your own. |

## Notes and warnings

| Label | Means |
|---|---|
| Note | Useful information about the step or setting. |
| Tip | A faster or better way to do something. |
| Important | Something you must do or know for the setting to work. |
| Warning | A step that can disconnect you from the router or stop a service. |
| Caution | A step that erases settings or data and cannot be undone. |

## Firmware version

This edition of the manual matches firmware 09.02.48. To see the version your router runs, look at **Software Version** on [Basic Information](@status/basic-information). Another firmware version can add pages or change some labels.

## Related

- [The router](@introduction/the-router): the IRX100-5G at a glance.
- [Quick start](@getting-started/quick-start): get a new router online.
- [Getting help](@troubleshooting/getting-help): contact Nexapp support.
