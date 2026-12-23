---
title: Timing
description: Schedule tasks that restart the router, keep a modem online during set hours, or run commands at set times.
menu: Applications > Timing
---

A timing task runs at a set time or repeats at an interval. It can restart the router, keep a cellular modem online during a time window, or run a command.

> [!IMPORTANT]
> Tasks follow the router's clock. Set the time and time zone before you switch a task on: see [Clock](@system/clock).

## The task list

The page lists your tasks. You can have up to 10.

| Column | Shows |
|---|---|
| **Task Name** | The task's name. |
| **Operating Time** | When the task runs. |
| **Task Type** | What the task does. |
| **Operation** | **Mod** opens the task. **Del** deletes it. The switch turns it on (**Enabled**) or off (**Disabled**). |

Click **Add** to create a task.

## Task settings

| Setting | What it does | Values |
|---|---|---|
| **Task Name** | Names the task. | Up to 12 letters or digits. Required. |
| **Task Type** | What the task does. | **modem-online**: keep the cellular modem online during the time window. **modem2-online**: the same for the second modem (routers with two modems). **reboot**: restart the router. **custom** (default): run the command in **Schedule**. |
| **Schedule** | The command to run. Shown for **custom** only. | Up to 64 characters, without `!`, `?`, `"` and the backslash. Required for **custom**. |
| **Time Type** | How the time is set. | **range**: a clock time or a time window, on chosen days. **interval**: repeat every few minutes; for **reboot** and **custom** only. |
| **Interval** | How often the task repeats. **interval** only. | 1–65535 minutes. |
| **Clock** | A start and an end time, `HH:MM`–`HH:MM`, two digits in each field. **range** only. | `00:00`–`23:59`. The end cannot be earlier than the start. For **reboot** and **custom**, set the start and the end to the same time (one moment); **Clock** is required. For **modem-online** and **modem2-online**, set a window: the start and the end must differ. |
| **Day** | The days of the month, as a range. **range** only. | `01`–`31`, for example `01`–`31` for every day. Fill in both fields or neither. The end cannot be before the start. |
| **Week** | The days of the week, as a range. **range** only. | `1`–`7`: `1` is Monday, `2` Tuesday, `3` Wednesday, `4` Thursday, `5` Friday, `6` Saturday and `7` Sunday. For example `1`–`5` for Monday to Friday, `6`–`7` for the weekend, `1`–`7` for every day. Fill in both fields or neither. The end cannot be before the start. |
| **Status** | Switches the task on or off. | A switch: **Enabled**, **Disabled**. |

With **range**, fill in at least one of **Clock**, **Day** and **Week**. An empty **Day** means every day of the month, and an empty **Week** means every day of the week. When you fill in both **Day** and **Week**, the task runs only on the days that match both.

**Save** stores the task. **Return** goes back to the list without saving.

## Restart the router every night at 03:00

1. Check the router's time on [Clock](@system/clock).
2. Go to **Applications > Timing** and click **Add**.
3. Enter a **Task Name**, for example `nightly`, and set **Task Type** to **reboot**.
4. Set **Time Type** to **range**.
5. Set **Clock** to `03`:`00` – `03`:`00`.
6. Set **Day** to `01` – `31` and **Week** to `1` – `7`.
7. Click **Save**.
8. In the list, check the task's switch. If it shows **Disabled**, turn it on.

## Related

- [ICMP Check](@applications/icmp-check): reset the modem or restart the router when a server stops answering.
- [Clock](@system/clock): the router's time and time zone.
