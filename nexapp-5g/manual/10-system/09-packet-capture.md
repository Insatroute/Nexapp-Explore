---
title: Packet Capture
description: Record the traffic through the router into a capture file and download it.
menu: System > Packet Capture
who: Administrators. Guest accounts can see the capture status but cannot capture or download.
---

Packet capture records the packets on one interface, or on all of them, into a capture file on the router. Download the file and open it with a packet analyser on your computer. Nexapp support may ask you for one.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Interface** | Where to capture. | `any` (all interfaces), or one interface from the list |
| **Filter (BPF)** | Records only the packets that match a capture filter. The router checks the filter before it starts. | Optional. Up to 256 characters; it must not start with `-`. For example `tcp port 443 and host 10.0.0.1`. |
| **Packet count** | The capture ends after this many packets. | 1–100000. Default `10000`. |
| **Maximum file size (MB)** | The capture ends when the file reaches this size. | 1–16. Default `4`. |
| **Maximum duration (s)** | The capture ends after this time. | 10–3600 seconds. Default `60`. |
| **Snap length (bytes)** | How many bytes of each packet to keep. `65535` keeps whole packets. | 64–65535. Default `65535`. |

## Buttons

| Button | What it does |
|---|---|
| **Start** | Starts a capture. A new capture replaces the previous file. |
| **Stop** | Ends the capture now. |
| **Download PCAP** | Downloads the capture file. |
| **Delete** | Deletes the capture file, after you confirm, to free the router's memory. |

## Capture Status

| Field | What it shows |
|---|---|
| **State** | **No capture**, **Running**, or **Finished** with the reason: packet count reached, file size reached, time limit reached, stopped, error or aborted. |
| **Packets** | Packets recorded so far. |
| **File size** | The size of the file so far. |
| **Elapsed** | Time since the start. |
| **Interface**, **Filter** | What the capture uses. |

## How a capture behaves

- It stops at the first limit it reaches, even if you close the browser.
- Only one capture runs at a time.
- The file is kept in the router's memory and is lost when the router restarts. Download it before you restart.
- Capturing on a busy interface uses processor time.
- Traffic that Hardware NAT forwards may be missing from the capture. To record everything, turn Hardware NAT off during the capture: see [Hardware NAT](@network/hardware-nat).

## Capture the traffic of one device

1. Go to **System > Packet Capture**.
2. Set **Interface** to `any`.
3. Enter the device's address in **Filter (BPF)**, for example `host 192.168.6.50`.
4. Leave the limits at their defaults, or raise **Maximum duration (s)** if the problem takes longer to appear.
5. Click **Start**, then make the problem happen.
6. Click **Stop**, or wait until **State** shows **Finished**.
7. Click **Download PCAP** and open the file with a packet analyser, or send it to Nexapp support.

Other useful filters: `udp port 53` (name lookups only), `icmp` (pings only), `not port 22` (leave out SSH sessions).

## Capture over SSH

An administrator can also stream a capture straight to a file on a computer, with no file on the router. Run this in a terminal on your computer, with the router's address and an administrator account:

```
ssh admin@192.168.6.1 capture any count 5000 filter tcp port 443 > trace.pcap
```

- The options are `capture INTERFACE [count N] [filter EXPRESSION]`. Use `any` for all interfaces.
- Your own SSH session is left out of the capture.
- Press Ctrl+C to stop.
- Do not add `-t` to the `ssh` command, and do not run it in Windows PowerShell: both damage the file.
- SSH to the command line must be allowed from where you are: see [Opening the command line](@command-line/opening-the-command-line).

## Related

- [Network Test](@system/network-test): ping and traceroute.
- [Getting help](@troubleshooting/getting-help): what to send to Nexapp support.
