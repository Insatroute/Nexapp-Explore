---
title: Reach the router by name (DDNS)
description: Keep a host name pointing at the router's public address, so that you can reach it by name when the address changes.
menu: Applications > DDNS; Status > Modem
who: Administrators.
---

A cellular link often gets a new IP address when it reconnects. Dynamic DNS (DDNS) keeps a host name, for example `branch1.example.net`, pointing at the router's current address: the router sends its address to your DDNS provider at the interval you set. In this flow the router uses an account with a DDNS provider.

## Who can do it

Administrators. (Guest accounts can open the pages but cannot save.)

## Before you start

- An account with a DDNS provider, and the host name created in that account. Note the account's user name and password; for DuckDNS, the token.
- The router needs a public address. Check the **IP address** on **Status > Modem**. Some mobile operators give the router a private address behind their own NAT: the host name then cannot be reached from the internet. Ask your operator for a public IP address.
- A name only finds the router. To reach a device behind it, also forward a port: see [Open a port to a device on the LAN](@flows/open-a-port-to-a-device). Keep management of the router from the internet off; to manage it remotely, connect over a VPN.

## Steps

1. Go to **Applications > DDNS** and turn on the **DDNS Service** switch. The settings stay greyed out while it is off.
2. Choose your **Service Provider**.
3. Enter your **Username** and **Password**, and the host name in **User Domain**, for example `branch1.example.net`.
   - For **duckdns**, also enter the **Token**. The page still needs a value in **Username** and **Password**: enter any text without spaces, for example your DuckDNS account name.
   - For **custom**, also enter the provider's update server in **Server IP or Domain**.
4. Leave **Server Port** empty to use port 80, unless your provider gives another port.
5. Set **Update Interval**, for example `600` seconds.
6. Click **Save**.
7. If **DDNS Service** shows **Disabled** after saving, turn it on.

## What you see after

- **Success:** the page keeps your settings, and **DDNS Service** shows **Enabled**.
- The page does not show the result of the updates. Check the name itself: after one **Update Interval**, look it up from a computer, for example with `nslookup branch1.example.net`. The answer is the router's public address, the **IP address** on **Status > Modem**.

## Common errors

- **Error:** “The values of User Name, User Domain and Update Interval can not be empty .”: it appears when **Username**, **Password** or **User Domain** is empty. Fill in all three.
- **Error:** “Server IP or Domain can not be empty.”: with **custom**, enter the update server.
- **Error:** “Update Interval value is out of range [120 - 86400].”: enter 120 to 86400 seconds.
- The fields are greyed out: **DDNS Service** is off. Turn it on (step 1).
- The name points to an old address: wait for the next update, then check the user name, password and host name with your provider.
- The name points to the right address, but nothing answers: the address on **Status > Modem** is private, or no port is forwarded to the device you want to reach.

## Reference

See [DDNS](@applications/ddns) for every setting.
