---
title: Modem
description: Connect the router to the internet with a SIM card: APN, login, PIN, network type, 5G band lock and SA, and the SIM slot.
menu: Network > Modem
---

The router connects to the internet through its built-in 5G/4G modem. A **profile** holds the settings
your mobile operator gives you for one SIM: the APN, the login if any, the SIM PIN and the network
type. Each profile is tied to one of the two SIM slots, SIM1 or SIM2. The list holds up to 10 profiles.

At the factory the cellular modem is the router's internet connection.

## The profile list

| Column | Shows |
|---|---|
| **Interface Name** | The profile's name. |
| **APN** | The access point name. |
| **Username** | The login name, if the operator needs one. |
| **SIM Card** | The SIM slot the profile uses: SIM1 or SIM2. |
| **Operation** | **Mod** edits the profile. **Del** deletes it. The switch turns it on (**Enabled**) or off (**Disabled**). |

**Add** creates a profile. **Refresh** reloads the list. The table is headed **modem**, the router's
built-in modem. A second table, **modem2**, appears only on routers with a second modem.

## Profile settings

Click **Add**, or **Mod** on a profile.

| Setting | What it does | Values |
|---|---|---|
| **Auto-Dialup** | **Enabled**: the router uses the profile to connect to the mobile network. **Disabled**: the profile is not used, and its settings are greyed out. For a saved profile it takes effect as soon as you flip it, like the switch in the list. | A switch: **Enabled**, **Disabled**. |
| **Interface Name** | The profile's name. It cannot be changed later. A new profile with the name of an existing one replaces that profile. | Letters and digits, up to 12. Required. |
| **Module Type** | The modem the profile uses. Fixed once the profile exists. | modem (the built-in modem), modem2. Choose modem2 only on a router with a second modem. |
| **APN** | The access point name from your operator. | Up to 64 characters; keep it under 32. |
| **SIM Card** | The SIM slot the profile uses. | SIM1 (default), SIM2. |
| **Authentication** | How the router signs in to the operator, if the operator asks for a login. | none (default), chap, pap, chap+pap. |
| **Username**, **Password** | The login from your operator. Shown when **Authentication** is not none. Enter both: if one is empty, neither is saved. | Up to 64 characters each. |
| **PIN** | The SIM card's PIN, if the SIM is locked with one. | Up to 64 characters. Leave empty for a SIM without a PIN. |
| **MTU** | The largest packet sent over the mobile link. | 1–1500. Leave empty for the default. |
| **Protocol Type** | The IP versions the router asks the operator for. | ipv4 (default), ipv6, ipv4v6. |
| **Network Type** | The mobile network type. auto lets the modem choose. 2g, 3g, 4g or 5g limits the modem to that type. | auto, 2g, 3g, 4g, 5g. |
| **Dialup Type** | How the modem takes its address from the operator. | dhcp (default) and two other types. Leave it at dhcp unless your operator or Nexapp support tells you otherwise. |
| **Band Lock** | Limits the modem to chosen frequency bands. Shown when **Network Type** is 4g or 5g; with 5g the note reads **5G Band Lock**. With 4g you enter 4G (LTE) band numbers; with 5g, 5G (NR) band numbers. Empty: the modem uses every band it supports. | Band numbers separated by commas, without letters or spaces, for example `3,40` or `78`. Up to 64 characters. Optional. |
| **Support SA** | ON: the modem may also use 5G standalone (SA) networks. OFF: 5G non-standalone (NSA) only, where 5G works together with 4G. Shown when **Network Type** is 5g. | ON, OFF (default). |
| **NAT Mode** | Leave it at the value shown unless Nexapp support asks you to change it. | ON, OFF (default). |

Click **Save** to store the profile, or **Return** to go back to the list without saving.

> [!NOTE]
> When **Band Lock** is empty, the router lets the modem use these bands:
>
> - 4G (LTE): 1, 3, 4, 5, 7, 8, 19, 20, 26, 28, 34, 38, 39, 40, 41, 42, 48, 66.
> - 5G (NR): 1, 2, 3, 5, 7, 8, 12, 20, 25, 28, 38, 40, 41, 48, 66, 71, 77, 78, 79.
>
> Write the number only: `3`, not `B3` or `n3`. If you lock the modem to a band your operator does
> not use where the router stands, the router cannot connect. Leave **Band Lock** empty unless you
> know which bands your operator uses, or Nexapp support gives you a value.

## Connect to the internet with a SIM

Ask your operator for the APN, and for a user name, password and authentication type if they use one.

1. Disconnect the router's power. Insert the SIM card in SIM slot 1, then connect the power again.
2. Sign in to the web interface and go to **Network > Modem**.
3. If the list has a profile with **SIM Card** SIM1, click **Mod** on it. Otherwise click **Add** and
   enter an **Interface Name**, for example `sim1`.
4. Enter the **APN** from your operator.
5. If your operator uses a login, set **Authentication** (chap, pap or chap+pap, as the operator says)
   and enter the **Username** and **Password**. Otherwise leave **Authentication** at **none**.
6. If the SIM is locked with a PIN, enter it in **PIN**.
7. Set **SIM Card** to **SIM1**.
8. Leave **Network Type** at **auto**, **Protocol Type** at **ipv4** and **Dialup Type** at **dhcp**.
9. Click **Save**.
10. In the list, check the profile's switch. If it shows **Disabled**, turn it on.
11. Go to **Status > Modem**. Click **Refresh** until **SIM card state** shows Inserted,
    **Operator state** shows Registered, and **Data connection state** shows Connected.
    See [Status > Modem](@status/modem).
12. Go to **Status > Basic Information**: **Connectivity** shows **Internet – Connected**.

> [!WARNING]
> A wrong PIN entered several times can block the SIM card. If the modem does not connect after you
> enter the PIN, check the PIN with your operator before you try again.

## Use 5G

1. Click **Mod** on the profile.
2. Set **Network Type** to **5g**.
3. If your operator offers 5G standalone (SA) on your SIM, set **Support SA** to **ON**. Otherwise
   leave it at **OFF**.
4. Click **Save**.
5. On **Status > Modem**, **Network type** shows the 5G network in use, for example 5G (NSA).

> [!NOTE]
> If the modem does not connect with **Network Type** set to 5g, for example where there is no 5G
> coverage, set **Network Type** back to **auto**.

## Use the SIM in slot 2

The modem uses one SIM slot at a time. **Status > Modem** shows which slot is in use.

1. Disconnect the router's power, insert the second SIM in SIM slot 2, and connect the power again.
2. On **Network > Modem**, click **Add** and enter an **Interface Name**, for example `sim2`.
3. Enter the second operator's **APN** and login, and the SIM's **PIN** if it has one.
4. Set **SIM Card** to **SIM2** and click **Save**.
5. In the list, turn off the switch of the SIM1 profile and turn on the switch of the SIM2 profile.
6. On **Status > Modem**, check that **SIM card slot in use** shows SIM 2 and the connection comes up.

## IPv6 over the cellular link

Set **Protocol Type** to **ipv6** or **ipv4v6** if your operator offers IPv6. The **IPV6 > WAN** page is
for Ethernet internet ports only. To give the LAN IPv6 addresses, turn on **Address Assignment** on
[IPv6 LAN](@ipv6/lan). The router does not put a delegated prefix from the operator on the LAN; it uses
the **IPV6** address set on that page. The router
translates the IPv6 addresses of the LAN devices to its own cellular IPv6 address, as it does for
IPv4, so the LAN prefix does not have to come from your operator. See
[Turn on IPv6](@flows/turn-on-ipv6).

## Related

- [Status > Modem](@status/modem): SIM state, operator, signal and bands.
- [Network Type](@network/network-type): the internet link and DNS servers.
- [Link Backup](@network/link-backup): use the cellular link as a backup for an Ethernet line.
- [No internet](@troubleshooting/no-internet): when the modem does not connect.
