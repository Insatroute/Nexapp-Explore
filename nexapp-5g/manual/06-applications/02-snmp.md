---
title: SNMP
description: Let SNMP management tools read the router, and send SNMP traps to a management station.
menu: Applications > SNMP
---

SNMP lets a network management system read the router's status. The router answers SNMPv1, SNMPv2c and SNMPv3 requests, and can send traps to one management station.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **SNMP Service** | Switches SNMP on or off. | A switch: **Enabled**, **Disabled**. |
| **SNMP Version** | The SNMP version the router answers. | **SNMPv1/v2c** (default), **SNMPv3** |
| **Port** | The port the router answers SNMP requests on. Set the same port in your SNMP tool. | 1–65535. Required. The standard SNMP port is 161. |
| **Community**, **Community2**, **Community3** | The community names for SNMPv1/v2c. Set the same name in your SNMP tool. | Up to 32 characters each, without `!`, `?`, `"` and the backslash. **Community** is required for SNMPv1/v2c. |
| **Trap IP** | The management station that receives traps. Shown for **SNMPv1/v2c** only. | An IPv4 address. Optional. If you set it, also set **Trap Port**. |
| **Trap Port** | The station's trap port. Shown for **SNMPv1/v2c** only. | 1–65535. |
| **Loopback Status** | **Enable** makes the router send its SNMP traps and replies from its **Loopback Address**, set on [LAN](@network/lan). Without a Loopback Address it changes nothing. | **Enable**, **Disable** (default) |

## SNMPv3 users

With **SNMPv3**, each management tool signs in with a user. Fill in the fields under **SNMPv3 Setting** and click **Add**. The user appears in the **SNMP V3** table below (**Username**, **Password**, **Hash**, **Encryption Key**, **Encryption**), with **Del** to delete it. The table shows passwords as `********`. You can add up to 10 users. **Add** works only while **SNMP Service** is on.

| Setting | What it does | Values |
|---|---|---|
| **Mode** | The security level. | **Auth Priv** (default): password and encryption. **Auth NoPriv**: password, no encryption. **NoAuth NoPriv**: neither. |
| **Username** | The user name. | Up to 32 characters. Required. |
| **Password** | The authentication password. Hidden for **NoAuth NoPriv**. | 8–32 characters. Required for **Auth Priv** and **Auth NoPriv**. |
| **Hash** | The authentication algorithm. | MD5 (default), SHA |
| **Encryption** | The encryption algorithm. Shown for **Auth Priv** only. | AES (default), DES |
| **Encryption Key** | The encryption password. Shown for **Auth Priv** only. | 8–32 characters. Required for **Auth Priv**. |

> [!NOTE]
> With **Loopback Status** on **Enable**, every SNMP message the router sends, its traps and its replies to SNMP requests, comes from the **Loopback Address** on [LAN](@network/lan), whichever link it leaves by. The management station then always sees the router at one address. Point your SNMP tool at the Loopback Address too, and make sure the station can reach it: a tool may ignore a reply that comes from another address than the one it asked.

> [!TIP]
> SNMPv1 and v2c send the community name unencrypted. Where your tool supports it, use SNMPv3 with **Auth Priv**, **SHA** and **AES**.

## Let a management tool read the router (SNMPv2c)

1. Go to **Applications > SNMP** and turn on **SNMP Service**.
2. Set **SNMP Version** to **SNMPv1/v2c**.
3. Enter `161` in **Port**.
4. Enter a **Community**, for example `n3tM0n-ro`.
5. Optionally enter your management station in **Trap IP** (for example `172.16.10.5`) and its **Trap Port** (usually `162`).
6. Click **Save**. If **SNMP Service** shows **Disabled** after saving, turn it on.
7. In your SNMP tool, add the router's address with the same community and port.

## Add an SNMPv3 user

1. Go to **Applications > SNMP**. If the settings are greyed out, turn on **SNMP Service**.
2. Set **SNMP Version** to **SNMPv3**. Enter `161` in **Port** if it is empty.
3. Under **SNMPv3 Setting**, choose **Mode** **Auth Priv**, enter a **Username** and a **Password**, choose **Hash** and **Encryption**, and enter an **Encryption Key**.
4. Click **Add**. The user appears in the table.
5. Click **Save**.

## Related

- [Zone Firewall](@security/zone-firewall): control which networks can reach the router.
- [LAN](@network/lan): set the Loopback Address.
