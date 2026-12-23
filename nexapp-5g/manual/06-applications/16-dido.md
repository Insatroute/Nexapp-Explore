---
title: DIDO
description: Set up the router's digital input and output, and the SMS messages it sends on input events.
menu: Applications > DIDO
---

DIDO stands for digital input, digital output. This page sets up one digital input, called GPI, and one digital output, called GPO. DIDO watches the input. Depending on **Type**, it switches the output and can send an SMS when the input reaches a set state (**alarm**), or it sends an SMS each time the input changes (**switch**).

> [!IMPORTANT]
> Ask Nexapp support before you use DIDO: whether your router supports it, how to wire the input and output, and whether the SMS messages are available.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **DIDO Service** | Switches the digital input and output on or off. | A switch: **Enabled**, **Disabled**. |
| **Type** | What DIDO does. Under **DIDO Type**. | **alarm** (default): switches the output, and can send an SMS, when the input reaches the state set under **Trigger Settings**. Shows **Trigger Settings** and **Alarm Settings**. **switch**: holds the output high and sends an SMS each time the input changes. Shows **Switch Setting**. |

### Switch Setting

Shown for **switch**.

| Setting | What it does | Values |
|---|---|---|
| **GPO Status** | The level of the output while DIDO runs. | HIGH |
| **GPI RAW Message** | **Enable**: the SMS holds only your text. **Disable**: the router adds a first line with its serial number and host name before your text. | **Enable**, **Disable** (default) |
| **GPI Power-on Message** | **Enable**: about 10 seconds after the router starts, it sends the SMS for the input's current level. **Disable**: no SMS at start-up. | **Enable**, **Disable** (default) |
| **GPI Trigger Time** | How long the input must stay at its new level before the router sends the SMS. Shorter changes are ignored. | 1–65535, in units of 0.1 seconds. Required. |
| **GPI Low SMS** | The text sent when the input changes to low. | SMS text, up to 100 characters. Required. |
| **GPI High SMS** | The text sent when the input changes to high. | SMS text, up to 100 characters. Required. |

### Trigger Settings

Shown for **alarm**. They set what raises an alarm.

| Setting | What it does | Values |
|---|---|---|
| **GPI** | **HIGH**: an alarm when the input stays high for the **Filtering** time. **LOW**: an alarm when the input stays low for the **Filtering** time. **SQUARE-WAVE COUNT**: an alarm when **Counter Trigger** pulses arrive on the input within **Counter Period**. | **HIGH** (default), **LOW**, **SQUARE-WAVE COUNT** |
| **Filtering** | How long the input must stay at a level before the router counts it. Shorter changes are ignored. | 1–65535, in units of 0.1 seconds. Required. |
| **Counter Trigger** | The number of pulses that raises an alarm. | 1–100. Required. Only when **GPI** is **SQUARE-WAVE COUNT**. |
| **Counter Period** | The time in which the **Counter Trigger** pulses must arrive. | 1–65535, in units of 0.1 seconds. Required. Only when **GPI** is **SQUARE-WAVE COUNT**. |
| **Counter Active** | Which change counts as a pulse: **LO_TO_HI** from low to high, **HI_TO_LO** from high to low. | **LO_TO_HI** (default), **HI_TO_LO**. Only when **GPI** is **SQUARE-WAVE COUNT**. |
| **Counter Start** | How long the router waits after DIDO starts before it starts counting. | 1–65535, in units of 0.1 seconds. Required. Only when **GPI** is **SQUARE-WAVE COUNT**. |

### Alarm Settings

Shown for **alarm**. They set what happens on an alarm.

| Setting | What it does | Values |
|---|---|---|
| **GPO Enable** | Whether an alarm switches the output. | **Enable** (default), **Disable** |
| **Alarm Action** | What the output does on an alarm. **HIGH**: goes high for the **Keep On** time. **LOW**: goes low for the **Keep On** time. **SQUARE-WAVE COUNT**: after **Delay**, sends **Output** pulses, each one low for the **Low** time and then high for the **High** time. Afterwards the output returns to **Power On Status**. | **HIGH** (default), **LOW**, **SQUARE-WAVE COUNT** |
| **Power On Status** | The level of the output when DIDO starts and between alarms. | **HIGH**, **LOW** (default) |
| **Delay**, **Low**, **High** | The wait before the first pulse, and how long each pulse stays low and high. | 1–65535, in units of 0.1 seconds. Required. Only when **Alarm Action** is **SQUARE-WAVE COUNT**. |
| **Output** | The number of pulses. | 1–65535. Required. Only when **Alarm Action** is **SQUARE-WAVE COUNT**. |
| **Recover Time** | How long the router waits after an alarm before it watches the input again. With **GPI** at **HIGH** or **LOW**, the alarm repeats after this time for as long as the input stays at that level. | 1–65535 seconds. Required. |
| **Keep On** | How long the output stays at the **Alarm Action** level. | 1–65535, in units of 0.1 seconds. Required. Only when **Alarm Action** is **HIGH** or **LOW**. |
| **SMS Enable** | Whether an alarm also sends an SMS. | **Enable**, **Disable** (default) |
| **SMS Msg** | The text of the alarm SMS. | SMS text, up to 64 characters. Shown and required when **SMS Enable** is **Enable**. |

Turn on **DIDO Service** to change the settings. Click **Save** to store them; if **DIDO Service** then shows **Disabled**, turn it on. **Refresh** reloads the page.

## Switch the output when the input goes high

This example sets the output high for 5 seconds each time the input has been high for 1 second.

1. Go to **Applications > DIDO** and turn on **DIDO Service**.
2. Set **Type** to **alarm**.
3. Under **Trigger Settings**, set **GPI** to **HIGH** and **Filtering** to `10`.
4. Under **Alarm Settings**, set **GPO Enable** to **Enable**, **Alarm Action** to **HIGH** and **Power On Status** to **LOW**.
5. Enter `50` in **Keep On** and `60` in **Recover Time**.
6. Click **Save**. If **DIDO Service** shows **Disabled** after saving, turn it on.

## Related

- [SMS](@applications/sms): the router's SMS service and phone numbers.
- [The router](@introduction/the-router): the router's ports and interfaces.
