---
title: Wi-Fi Sniffer
description: Capture the Wi-Fi frames on one channel into a file you download and open in a packet analyser.
menu: Status > Wi-Fi Sniffer
who: Administrators. Guest accounts can see the capture state but cannot start, stop, download or delete a capture.
---

This page captures the Wi-Fi frames on one radio and channel into a capture file (pcap). You download the file and open it in a packet analyser on your computer. Use it to study a Wi-Fi problem that the other Status pages cannot explain, or when Nexapp support asks for a capture.

> [!WARNING]
> While the capture runs, the radio you choose stops serving its Wi-Fi clients: they are disconnected until the capture ends. The radio's normal service comes back when the capture stops, reaches its limit or fails. Run a capture at a quiet time.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Radio** | The radio that captures. | 2.4 GHz, 5 GHz |
| **Channel** | The channel to listen on. | The channels of that radio. Default 6 on 2.4 GHz, 36 on 5 GHz. |
| **Bandwidth** | The channel width to listen on. | 20 or 40 MHz; 80 MHz also on 5 GHz. |
| **Duration** | The capture stops after this time. | 60 to 1800 seconds. Default 120. |
| **Size limit** | The capture stops when the file reaches this size. The file is kept in the router's memory, so keep the limit small. | 1 to 32 MB. Default 8. |

## Buttons

| Button | What it does |
|---|---|
| **Start capture** | Starts the capture. The router warns that the radio will stop serving its clients, and asks you to confirm. |
| **Stop** | Stops the capture now. The file is kept. |
| **Download pcap** | Downloads the capture file. |
| **Delete capture** | Deletes the capture file from the router, after you confirm. |

Only one capture runs at a time. The file stays on the router until you delete it or start another capture.

## Capture

| Field | What it shows |
|---|---|
| **State** | **No capture**, **Starting**, **Capturing**, **Restoring the radio** or **Finished**. **Finished** gives the reason: **duration reached**, **size limit reached**, **stopped** or **failed**. |
| **Radio / channel** | The radio and channel being captured. |
| **File size / limit** | The file's size so far, and the size limit. |
| **Elapsed / duration** | The time so far, and the duration you set. |

## Capture the Wi-Fi traffic of a channel

1. Go to **Status > Wi-Fi Sniffer**.
2. Choose the **Radio**, then the **Channel** and **Bandwidth** that the devices you study use. You can read the channel on [Status > WLAN](@status/wlan).
3. Enter a **Duration**, for example `120`, and a **Size limit**, for example `8`.
4. Click **Start capture** and confirm.
5. Wait until **State** shows **Finished**, or click **Stop**.
6. Click **Download pcap** and save the file.
7. Click **Delete capture** to free the router's memory.

## Related

- [Packet Capture](@system/packet-capture): capture the traffic of a wired or other interface.
- [Client Trace](@status/client-trace): Wi-Fi events of each device, without stopping the radio.
- [Getting help](@troubleshooting/getting-help): send a capture to Nexapp support.
