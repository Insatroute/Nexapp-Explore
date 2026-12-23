---
title: No internet
description: What to check when the router or its clients cannot reach the internet over the cellular link.
---

Full details: [Basic Information](@status/basic-information), [Status > Modem](@status/modem), [Network > Modem](@network/modem), [Network Type](@network/network-type), [Network Test](@system/network-test), [User Sessions](@status/user-sessions), [ICMP Check](@applications/icmp-check).

At the factory the router reaches the internet through its cellular modem. Work from the SIM card up to the clients: the tables follow that order.

### The overview

Go to [Status > Basic Information](@status/basic-information) and look under **Connectivity**.

| Message or symptom | What it means | What to do |
|---|---|---|
| **Internet** / **Connected** | The router itself is online. | If a client still has no internet, go to **A client has no internet** below. |
| **No Uplink** / **No Internet** | The router has no internet link. | Check the SIM card, the operator and the data connection below, on [Status > Modem](@status/modem). |

### The SIM card

On [Status > Modem](@status/modem), look at the **SIM card** card.

| Message or symptom | What it means | What to do |
|---|---|---|
| **SIM card state**: **Not inserted** | The modem does not see a SIM card. | Turn the router off. Insert the SIM card firmly, the right way round, then turn the router on. Always insert or change the SIM with the power off. |
| **SIM card slot in use** is not the slot your SIM is in | On a router with two SIM slots, the profile uses the other slot. | Choose the slot with **SIM Card** in the profile on [Network > Modem](@network/modem). |
| **SIM card state**: **Inserted**, but nothing else works | The SIM may be locked with a PIN, or not active. | If the SIM has a PIN, enter it in **PIN** in the profile on [Network > Modem](@network/modem). Check with your operator that the SIM is active and has data. |

### The operator

On **Status > Modem**, look at **Operator state** on the **Connection** card.

| Message or symptom | What it means | What to do |
|---|---|---|
| **Registered, home** | The modem is on your operator's network. | Go on with the data connection below. |
| **Registered, roaming** | The modem is on another operator's network. | Check with your operator that roaming data is allowed on your SIM. |
| **Not registered** | The modem has no network. | Check the signal (below). Check that **Network Type** in the profile on [Network > Modem](@network/modem) is `auto`, or a type your operator offers at this place. If it is `4g` or `5g`, check that **Band Lock** is empty, or holds only bands your operator uses at this place. Check with your operator that the SIM is active. |

### The data connection

| Message or symptom | What it means | What to do |
|---|---|---|
| **Data connection state**: **Disconnected**, while the modem is registered | The APN is the usual cause. | Set the APN as in **Set the APN** below. |
| **Data connection state**: **Connected**, with an address in **IP address** | The cellular link is up. | Go on with **The router is online but cannot reach some places**. |
| The profile's settings are greyed out on [Network > Modem](@network/modem) | **Auto-Dialup** is **Disabled**: the router does not use the profile. | Turn **Auto-Dialup** on, so that it shows **Enabled**. |
| The login is not kept after **Save** | **Username** and **Password** are saved only together: if one is empty, neither is saved. | Enter both, then click **Save**. |

### The signal

On **Status > Modem**, open the **Bands** table. Each signal value (RSRP, RSRQ, SINR) has a badge.

| Message or symptom | What it means | What to do |
|---|---|---|
| **Excellent** or **Good** | The signal is not the problem. | Look elsewhere. |
| **Fair** or **Poor** | The link may be slow or drop. | Move the router to where the signal is better, for example higher up or nearer a window, and check the badges again. |
| **Network type** on the **Connection** card is not what you expect, for example **LTE (4G)** instead of **5G (NSA)** | The modem uses the network it finds at this place. | Check that **Network Type** in the profile is `auto` or `5g`, and ask your operator about 5G coverage here. |

### The router is online but cannot reach some places

Go to [System > Network Test](@system/network-test).

| Message or symptom | What it means | What to do |
|---|---|---|
| No replies when you ping `8.8.8.8` | The router does not route to the internet. | Check [Network > Network Type](@network/network-type): **Default Route** must be the link to the internet, which is the modem at the factory. If you use [Link Backup](@network/link-backup) or [Load Balance](@network/load-balance), check that their rules name the right interfaces. |
| `8.8.8.8` answers but a name such as `www.google.com` does not | The DNS servers do not answer. | On **Network > Network Type**, set **DNS Type** to **custom** and enter **DNS1**, for example `8.8.8.8`, then click **Save**. |
| "DNS1 can not be empty." | **DNS Type** is **custom** and **DNS1** is empty. | Enter at least **DNS1**. |

### A client has no internet

Go to [Status > User Sessions](@status/user-sessions), find the client and click **Diagnose** on its row. The router checks the client's path step by step and marks each step **OK**, **Failed** or **Skipped**.

| Message or symptom | What it means | What to do |
|---|---|---|
| "No failure found on the router side" | Every step is OK. The router sees nothing wrong. | Check the client itself, for example its firewall or its proxy settings. |
| "It fails at the step:" **Association / port link** | The client is not connected. | Check the cable or the client's Wi-Fi connection. See [Wi-Fi](@troubleshooting/wi-fi). |
| "It fails at the step:" **Authentication** | The client's Wi-Fi password, 802.1X or captive portal login failed. | If the client shows **Waiting at portal**, it has not logged in yet: see [Portal users cannot sign in](@troubleshooting/portal-users-cannot-sign-in). |
| "It fails at the step:" **DHCP and IP address** | The client has no address from the router. | Check [DHCP Server](@network/dhcp-server), or the DHCP settings of the client's VLAN on [VLANs](@network/vlans). |
| "It fails at the step:" **Gateway connectivity**, **DNS resolution** or **Internet connectivity** | The router's own link or a filter is the problem. | Check the tables above, and the filters in the [Security](@security) chapter. |
| "The diagnostic could not run." | The check did not finish within a minute. | Click **Diagnose** again. |
| The router gets replies on [Network Test](@system/network-test), but no client reaches the internet, after you made an Ethernet port the internet link | The port is not in the **MASQ** list, so the router does not translate the clients' addresses on it. | On [Forward > NAT](@forward/nat), add a **MASQ** rule for the port. See [Use an Ethernet port as the internet link](@flows/use-an-ethernet-internet-link). |

### Set the APN

1. Get the APN, and the user name and password if any, from your operator.
2. Go to [Network > Modem](@network/modem) and click **Mod** on the profile.
3. Enter the **APN**.
4. If your operator requires it, set **Authentication** and enter **Username** and **Password**.
5. Click **Save**.
6. Make sure the profile's **Auto-Dialup** shows **Enabled**.
7. Wait a minute, then click **Refresh** on **Status > Modem**.

### Still no internet

- Restart the router: **System > Files**, **Reboot**.
- Check with your operator that there is no fault in the area and that your data plan has not run out.
- To have the router recover the cellular link by itself in future, set up [ICMP Check](@applications/icmp-check) with the **modem-reset** action.
- See [Getting help](@troubleshooting/getting-help).
