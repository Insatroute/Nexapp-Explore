---
title: Restart the router on a schedule
description: Make the router restart by itself at a set time, for example every night at 03:00.
menu: Applications > Timing; System > Clock
who: Administrators.
---

Add a timing task of the type **reboot**, and the router restarts by itself at the time you set, or every few minutes or hours. Each restart interrupts all traffic through the router until it has started again. Your settings are kept.

## Who can do it

Administrators. Guest accounts can open the page but cannot save.

## Before you start

- Tasks follow the router's clock. Check the time and time zone first: see [Set the time and time zone](@flows/set-the-time).
- Choose a quiet time, when nobody needs the network.
- The router holds up to 10 timing tasks.

## Steps

1. Go to **System > Clock** and check that **Sync Status** shows **Sync success** and the time is right.
2. Go to **Applications > Timing** and click **Add**.
3. Enter a **Task Name**, for example `nightly`: up to 12 letters or digits.
4. Set **Task Type** to **reboot**.
5. Set **Time Type** to **range**.
6. Set **Clock** to `03`:`00` – `03`:`00`. For a restart, the start and the end are the same time, with two digits in each field.
7. Set **Day** to `01` – `31` and **Week** to `1` – `7`, for every day. In **Week**, `1` is Monday and `7` is Sunday: `1` – `5` restarts the router from Monday to Friday only.
8. Click **Save**.
9. In the task list, check the task's switch. If it shows **Disabled**, turn it on.

To restart at an interval instead, set **Time Type** to **interval** and enter the minutes in **Interval**, for example `360` for every 6 hours.

## What you see after

- **Success:** the task list shows the task with its **Task Name**, its **Operating Time** and **Task Type** **reboot**, and its switch shows **Enabled**.
- After the set time, **Uptime** on **Status > Basic Information** shows that the router started again at that time.

## Common errors

- **Error:** “Task Name can not be empty.”: enter a name.
- **Error:** “'Clock' should not be empty for reboot action and custom action”: with **range**, a restart needs a **Clock** time.
- **Error:** “start clock must be equal with end clock for reboot action and custom action.”: set the start and the end of **Clock** to the same time.
- **Error:** “Clock value is illegal.”: a **Clock** field does not hold two digits, for example `3` instead of `03`, or the time does not exist.
- **Error:** “Day can not be empty.” or “Week can not be empty.”: fill in both fields of **Day** (or of **Week**), or neither.
- **Error:** “Interval can not be empty.”: with **interval**, enter the minutes, from 1 to 65535.
- **Error:** “The total number of rules is limited”: the router already has 10 tasks. Delete one with **Del**.
- The router does not restart at the time: the task's switch shows **Disabled**, or the router's clock is wrong. Check both.

## Reference

See [Timing](@applications/timing) for every task setting, and [Files](@system/files#restart-the-router) to restart the router at once.
