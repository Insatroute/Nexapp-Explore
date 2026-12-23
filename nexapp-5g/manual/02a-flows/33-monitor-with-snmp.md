---
title: Monitor the router with SNMP
description: Let your network management system read the router's status over SNMP, and send traps to it.
menu: Applications > SNMP
who: Administrators.
---

Turn on SNMP so that your network management system can read the router's status. The router answers SNMPv1, SNMPv2c and SNMPv3 requests, and can send traps to one management station.

## Who can do it

Administrators. Guest accounts can open the page but cannot save.

## Before you start

- The SNMP version your tool uses. SNMPv1 and v2c send the community name unencrypted: where your tool supports it, use SNMPv3 with **Auth Priv**, **SHA** and **AES**.
- The port to answer on. The standard SNMP port is 161. Set the same port in your tool.
- For SNMPv1/v2c: a community name of up to 32 characters, without `!`, `?`, `"` and the backslash.
- For SNMPv3: a user name of up to 32 characters, a password of 8–32 characters and an encryption key of 8–32 characters. The router holds up to 10 users.
- For traps (SNMPv1/v2c only): the management station's IPv4 address and its trap port, usually 162.

## Steps

**With SNMPv2c:**

1. Go to **Applications > SNMP** and turn on **SNMP Service**.
2. Set **SNMP Version** to **SNMPv1/v2c**.
3. Enter `161` in **Port**.
4. Enter a **Community**, for example `n3tM0n-ro`.
5. Optional: enter your management station in **Trap IP**, for example `192.168.6.30`, and its **Trap Port**, usually `162`.
6. Click **Save**. If **SNMP Service** shows **Disabled** after saving, turn it on.
7. In your SNMP tool, add the router's address with the same community and port.

**With SNMPv3 instead:**

1. Go to **Applications > SNMP**. If the settings are greyed out, turn on **SNMP Service**.
2. Set **SNMP Version** to **SNMPv3**. Enter `161` in **Port** if it is empty.
3. Under **SNMPv3 Setting**, choose **Mode** **Auth Priv**, enter a **Username** and a **Password**, choose **Hash** and **Encryption**, and enter an **Encryption Key**.
4. Click **Add**. The user appears in the **SNMP V3** table.
5. Click **Save**.
6. In your SNMP tool, add the router's address with the same user, password, hash, encryption and key.

## What you see after

- **Success:** your SNMP tool gets answers from the router.
- **SNMP Service** shows **Enabled**. An SNMPv3 user is listed in the **SNMP V3** table, with its password shown as `********`.
- With **Trap IP** set, the management station receives the router's traps.

## Common errors

- **Error:** “Port can not be empty.” or “Port value is out of range [1 - 65535].”: enter the port, for example `161`.
- **Error:** “Community can not be empty.”: SNMPv1/v2c needs a **Community**.
- **Error:** “Trap IP , Trap Port can not be empty.”: only one of **Trap IP** and **Trap Port** is filled in. Fill in both, or neither.
- **Error:** “Username can not be empty.”: enter the SNMPv3 user name.
- **Error:** “Password must be at least 8 digits” or “encypt key or auth password can not be empty”: with **Auth Priv**, the user needs a password and an encryption key of at least 8 characters each.
- **Error:** “The total number of rules is limited”: the router already has 10 SNMPv3 users. Delete one with **Del**.
- **Add** is greyed out: it works only while **SNMP Service** is on. Turn the switch on first.
- Your tool gets no answer: check that the version, port and community (or the SNMPv3 user) are the same in the tool and on the router, and that the tool's network can reach the router. See [Zone Firewall](@security/zone-firewall).

## Reference

See [SNMP](@applications/snmp) for every setting.
