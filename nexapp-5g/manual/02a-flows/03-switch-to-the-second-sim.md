---
title: Switch to the second SIM
description: Give the SIM in slot 2 a modem profile of its own and move the cellular connection from SIM 1 to SIM 2.
menu: Network > Modem; Status > Modem
who: Administrators.
---

The modem uses one SIM slot at a time. To use the SIM in slot 2, you give it a profile, then turn the SIM 1 profile off and the SIM 2 profile on. The internet connection drops when you turn the SIM 1 profile off, and comes back when the modem has connected with SIM 2.

## Who can do it

Administrators. (Guest accounts can open the pages but cannot save.)

## Before you start

- The second SIM card, its PIN if it is locked, and its operator's APN and login.
- The SIM goes in with the power off, so the router is off for a moment and every user loses the connection. Pick a quiet time.
- Work from the LAN. If you manage the router over the internet through the cellular link, for example over a VPN, you lose that connection when the SIM 1 profile goes off.
- Note the name of the SIM 1 profile in the list, so that you can switch back.

## Steps

1. Disconnect the router's power. Insert the second SIM card in the slot marked **SIM 2**, connect the power again and wait for the router to start.
2. Sign in and go to **Network > Modem**.
3. Click **Add** and enter an **Interface Name**, for example `sim2`. Use a name no other profile has: a new profile with the name of an existing one replaces that profile.
4. Enter the second operator's **APN**. If the operator uses a login, set **Authentication** and enter the **Username** and **Password**.
5. If the SIM is locked with a PIN, enter it in **PIN**.
6. Set **SIM Card** to **SIM2**. Leave **Network Type** at **auto**, **Protocol Type** at **ipv4** and **Dialup Type** at **dhcp**.
7. Click **Save**.
8. In the list, turn off the switch of the SIM1 profile, so that it shows **Disabled**. The internet connection drops now.
9. Turn on the switch of the SIM2 profile, so that it shows **Enabled**.
10. Go to **Status > Modem**. Click **Refresh** until **SIM card slot in use** shows **SIM 2** and **Data connection state** shows **Connected**.

To go back to SIM 1, turn off the switch of the SIM2 profile and turn on the switch of the SIM1 profile.

## What you see after

- **Success:** on **Status > Modem**, **SIM card slot in use** is **SIM 2**, **SIM card state** is **Inserted**, **Provider** is the second operator, **Operator state** is **Registered, home** (or **Registered, roaming**), **Data connection state** is **Connected**, and **IP address** shows the address from the second operator.
- On **Network > Modem**, the SIM1 profile shows **Disabled** and the SIM2 profile shows **Enabled**. The **SIM Card** column shows which slot each profile uses.
- On **Status > Basic Information**, **Connectivity** shows **Internet** and **Connected**.

## Common errors

- **SIM card slot in use** still shows **SIM 1**: check that the SIM1 profile shows **Disabled** and the SIM2 profile **Enabled**, then click **Refresh** again.
- **SIM card state** shows **Not inserted**: power the router off and check that the second SIM card is fully in the **SIM 2** slot.
- **Operator state** shows **Not registered**, or **Data connection state** stays **Disconnected**: check the second SIM's PIN, APN and login. See [Connect to the internet over 5G](@flows/connect-over-5g#common-errors).
- **Error:** “Interface Name can not be empty.”: enter a name for the new profile.
- The SIM 1 profile has gone from the list: the new profile had the same **Interface Name** and replaced it. Add the SIM 1 profile again with its own name.

## Reference

See [Modem](@network/modem#use-the-sim-in-slot-2) for every setting of the profile, and [Status > Modem](@status/modem) for the readings.
