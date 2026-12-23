---
title: Serial
description: Connect serial devices to the network as a serial-to-IP gateway, for Modbus RTU, or for AT access to the modem.
menu: Applications > Serial; Applications > Serial2; Applications > Serial3
---

The router can pass data between a device on its serial port and a server or application on the network. **Serial**, **Serial2** and **Serial3** are the pages for the first, second and third serial port. They have the same settings. Each page works only on routers that have that port.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **DTU Service** | Switches the serial gateway on or off for this port. | A switch: **Enabled**, **Disabled**. |
| **Connection Type** | The work mode. Under **Mode Type**. | **dtu-server** (default): the router waits for a connection on **Local Port**. **dtu-client**: the router connects to the servers under **Server Settings**. **modbus-rtu-master** and **modbus-rtu-slave**: for Modbus RTU devices. **at**: AT mode for the modem chosen in **Module**. |
| **Protocol** | The network protocol. **dtu-server** and **dtu-client** only. | **TCP** (default), **UDP** |
| **Local Port** | The router's port for the connection. **dtu-server** and **modbus-rtu-slave** only. | 1–65535. Required for **dtu-server**. For **modbus-rtu-slave**, empty means the router picks a port at random. |
| **Received Timeout** | The timeout for data received from the network. Not shown for **at**. | 1–65535 ms. Required. |
| **Serial Data Timeout** | The timeout for data received on the serial port. Not shown for **at**. | 1–65535 ms. Required. |
| **Module** | The modem for AT mode. Under **Module Select**, **at** only. | **modem** (default), **modem2** (routers with two modems) |

### Server Settings

Shown for **dtu-client** and **modbus-rtu-master**. Up to three servers:

| Setting | What it does | Values |
|---|---|---|
| **Server1 IP**, **Server2 IP**, **Server3 IP** | A server's address. | An IP address or domain name, up to 64 characters. **Server1 IP** is required. |
| **Server1 Port**, **Server2 Port**, **Server3 Port** | That server's port. | 1–65535. **Server1 Port** is required. |

### Heartbeat Settings

Shown for **dtu-client**.

| Setting | What it does | Values |
|---|---|---|
| **Heartbeat Data** | Data the router sends to the server to show the link is alive. | Up to 64 characters. |
| **Heartbeat Interval** | How often the router sends it. | 1–65535 seconds. |

### Serial Settings

Set these to match the device on the serial port.

| Setting | Values |
|---|---|
| **Rate** | 300, 600, 1200, 2400, 4800, 9600 (default), 19200, 38400, 57600, 115200, 230400 |
| **Parity** | none (default), even, odd |
| **Databits** | 5, 6, 7, 8 (default) |
| **Stopbits** | 1 (default), 2 |

Click **Save** to store the settings. **Refresh** reloads the page.

## Send serial data to a central server

1. Go to **Applications > Serial** and turn on **DTU Service**.
2. Set **Connection Type** to **dtu-client** and **Protocol** to **TCP**.
3. Under **Server Settings**, enter **Server1 IP**, for example `203.0.113.20`, and **Server1 Port**, for example `5000`. Optionally add a second and third server.
4. Optionally set **Heartbeat Data** and **Heartbeat Interval**.
5. Under **Serial Settings**, set the device's rate, parity, data bits and stop bits, for example `9600`, `none`, `8`, `1`.
6. Click **Save**.
7. If **DTU Service** shows **Disabled** after saving, turn it on.
8. Check the connection on [Serial status](@status/serial).

## Let an application connect to the serial device

1. Go to **Applications > Serial** and turn on **DTU Service**.
2. Set **Connection Type** to **dtu-server** and choose the **Protocol**.
3. Enter a **Local Port**, for example `4001`.
4. Set the **Serial Settings** to match the device.
5. Click **Save**.
6. If **DTU Service** shows **Disabled** after saving, turn it on.
7. In the application, connect to the router's address and the local port, for example `192.168.6.1` port `4001`.

## Related

- [Serial status](@status/serial): the state of each serial port.
- [Zone Firewall](@security/zone-firewall): control which networks can reach the router.
