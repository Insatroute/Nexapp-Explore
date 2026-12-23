---
title: Connect to the internet over 5G
description: Set up the modem profile for the SIM in slot 1, check the connection, and keep the modem on 5G.
menu: Network > Modem; Status > Modem; Status > Basic Information
who: Administrators.
---

The router reaches the internet through its built-in 5G/4G modem. You enter your operator's settings in a modem profile, and the modem connects with them. At the factory the cellular modem is already the router's internet link, so no other page needs to change.

## Who can do it

Administrators. (Guest accounts can open the pages but cannot save.)

## Before you start

- A SIM card with a data plan, and its PIN if the SIM is locked.
- The operator's APN, and the user name, password and authentication type (chap, pap or chap+pap) if the operator uses a login.
- Whether the operator offers 5G at the site, and whether it offers 5G standalone (SA) on your SIM.
- Insert or change the SIM card only with the power off. Every user loses the connection while the router is off.

## Steps

1. Disconnect the router's power. Insert the SIM card in the slot marked **SIM 1**, connect the power again and wait for the router to start.
2. Sign in and go to **Network > Modem**.
3. If the list has a profile with **SIM Card** SIM1, click **Mod** on it. Otherwise click **Add** and enter an **Interface Name**, for example `sim1`: letters and digits, up to 12. You cannot change the name later.
4. Enter the **APN** from your operator.
5. If your operator uses a login, set **Authentication** to the type it gives you and enter the **Username** and **Password**. Otherwise leave **Authentication** at **none**.
6. If the SIM is locked with a PIN, enter it in **PIN**.
7. Set **SIM Card** to **SIM1**.
8. Leave **Network Type** at **auto**, **Protocol Type** at **ipv4** and **Dialup Type** at **dhcp**.
9. Click **Save**.
10. In the list, check the profile's switch. If it shows **Disabled**, turn it on.
11. Go to **Status > Modem**. Click **Refresh** until **SIM card state** shows **Inserted**, **Operator state** shows **Registered, home** (or **Registered, roaming**) and **Data connection state** shows **Connected**.
12. Read **Network type** on the **Connection** card: it shows the network in use, for example **5G (NSA)** or **LTE (4G)**.
13. To keep the modem on 5G, go back to **Network > Modem** and click **Mod** on the profile. Set **Network Type** to **5g**. If your operator offers 5G SA on your SIM, set **Support SA** to **ON**; otherwise leave it at **OFF**. Click **Save**.
14. On **Status > Modem**, click **Refresh** and check that **Network type** shows a 5G network, for example **5G (NSA)**.

> [!WARNING]
> A wrong PIN entered several times can block the SIM card. If the modem does not connect after you enter the PIN, check the PIN with your operator before you try again.

> [!NOTE]
> If the modem does not connect with **Network Type** set to **5g**, for example where there is no 5G coverage, set **Network Type** back to **auto**.

## What you see after

- **Success:** on **Status > Modem**, **SIM card state** is **Inserted**, **Operator state** is **Registered, home** or **Registered, roaming**, **Data connection state** is **Connected**, and **IP address** shows the address from the operator.
- **Network type** shows the network in use, for example **5G (NSA)**. The **Bands** table lists the bands in use, for example **5G N78**, with a quality badge (**Excellent**, **Good**, **Fair** or **Poor**) on each signal value.
- On **Status > Basic Information**, the **System** tab shows **Connectivity**: **Internet** and **Connected**.

## Common errors

- **SIM card state** shows **Not inserted**: power the router off and check that the SIM card is fully in the slot. Check that **SIM Card** in the profile is the slot the SIM is in.
- **Operator state** shows **Not registered**: check that the SIM is active, that the PIN is in the profile if the SIM needs one, and that the site has coverage. Set **Network Type** to **auto**, and leave **Band Lock** empty unless your operator gave you bands.
- **Operator state** is **Registered** but **Data connection state** is **Disconnected**: the APN, user name or password is wrong. Check them with your operator and correct the profile.
- **Network type** shows **LTE (4G)** with **Network Type** at **auto**: the modem uses 4G at this place. Check the signal in the **Bands** table, move the router if the badges are **Fair** or **Poor**, or set **Network Type** to **5g** as in step 13.
- **Error:** “Interface Name can not be empty.”: enter a name for the profile.
- **Error:** “Interface Name has illegal characters.(letter,digit)”: use letters and digits only in **Interface Name**.
- **Username** or **Password** contains `!`, `?`, `"` or `\`: the page says the field has illegal characters and puts back the previous value. Ask the operator whether another login is possible.

## Reference

See [Modem](@network/modem) for every setting of the profile, [Status > Modem](@status/modem) for the readings, and [No internet](@troubleshooting/no-internet) for a full check.
