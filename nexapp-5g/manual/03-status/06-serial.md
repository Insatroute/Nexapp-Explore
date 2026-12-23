---
title: Serial
description: Check the serial-to-network link of a serial port and the data it has carried.
menu: Status > Serial; Status > Serial2; Status > Serial3
---

These pages are for routers with serial ports. The router can carry the data of a serial device over the network, to and from a server (the DTU service, set up on [Applications > Serial](@applications/serial)). **Status > Serial** shows that link for the first serial port; **Serial2** and **Serial3** show it for a second and third serial port, on routers that have them.

## DTU Status

| Field | What it shows |
|---|---|
| **DTU Link** | The state of the network link that carries the serial data. |
| **Serial TX (byte)** | The bytes sent out of the serial port. |
| **Serial RX (byte)** | The bytes received on the serial port. |
| **TCP/UDP TX (byte)** | The bytes sent over the network. |
| **TCP/UDP RX (byte)** | The bytes received over the network. |

## Buttons

| Button | What it does |
|---|---|
| **Clear** | Sets the byte counters back to zero. The router asks "Are you sure to clear the flows" first. |
| **Refresh** | Reads the page again. |

## Check that serial data flows

1. Go to **Status > Serial** (or **Serial2**, **Serial3**).
2. Click **Clear** and confirm, to start the counters from zero.
3. Let the serial device send data, then click **Refresh**.
4. Check that **Serial RX (byte)** and **TCP/UDP TX (byte)** have gone up: the data from the device reaches the network.
5. Check that **TCP/UDP RX (byte)** and **Serial TX (byte)** go up when the server sends data.

If **Serial RX (byte)** goes up but **TCP/UDP TX (byte)** does not, check the server settings and the **DTU Link** state. If **Serial RX (byte)** stays at zero, check the cable and the port settings on [Applications > Serial](@applications/serial).

## Related

- [Serial](@applications/serial): set up the serial port and its server.
