---
title: SMS
description: Send text messages from the router's modem, and read or delete the messages it has received.
menu: Applications > SMS
---

The router can send and receive SMS text messages through its cellular modem. The SIM card must allow SMS.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **SMS Service** | Switches the SMS service on or off. | A switch: **Enabled** (default), **Disabled**. |
| **Phone Number 1** to **Phone Number 8** | The router's trusted phone numbers, under **SMS Number**. | Up to 18 characters each: digits, with an optional `+` at the start. **Phone Number 1** is required before **Save** works. |
| **Mode Type** | What the lower part of the page shows. | **Send**: write a message. **Read** (default): the received messages. |

### Send

| Setting | What it does | Values |
|---|---|---|
| **Module** | The modem that sends the message. | **modem**, **modem2** (routers with two modems) |
| **SMS Number** | The recipient's phone number. | Up to 32 characters. Required. |
| **Message Content** | The text. | Up to 140 characters. Required. |

### Read

The page lists the messages received by the first modem under **Message Content**. On routers with two modems, the messages of the second modem appear under **Message2 Content**. Each table shows **Status**, **SMS Number**, **Message Content** and **Time**, with a tick box for each message.

## Buttons

- **Save** stores the service settings and phone numbers.
- **Send** sends the message. Shown in **Send** mode only. The page waits up to about 10 seconds for the modem's answer. Do not refresh the page meanwhile. The page then shows **SMS Success**, **SMS Failure** or **SMS Timeout**.
- **Delete** deletes the ticked received messages. Shown in **Read** mode only.
- **Refresh** reloads the page.

## Send a text message

1. Go to **Applications > SMS**. If the settings are greyed out, turn on **SMS Service**.
2. Enter at least **Phone Number 1** and click **Save**.
3. Set **Mode Type** to **Send**.
4. Choose the **Module**, enter the recipient in **SMS Number**, and type the **Message Content**.
5. Click **Send** and wait for the result. The page then shows **Read** mode again.

## Read and delete received messages

1. Go to **Applications > SMS** and set **Mode Type** to **Read**.
2. To delete messages, tick them and click **Delete**.

## Related

- [Modem](@network/modem): the cellular connection and the SIM card.
- [Modem status](@status/modem): signal and registration of the modem.
