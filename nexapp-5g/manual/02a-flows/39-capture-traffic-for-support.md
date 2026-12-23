---
title: Capture traffic for Nexapp support
description: Record the traffic of a problem into a capture file and send it to Nexapp support.
menu: System > Packet Capture
who: Administrators. Guest accounts can see the capture status but cannot capture or download.
---

When Nexapp support asks for a packet capture, record the traffic while the problem happens, download the capture file and send it. The capture stops by itself at the first limit it reaches, even if you close the browser.

## Who can do it

Administrators. Guest accounts can see the **Capture Status**, but cannot start, stop, download or delete a capture.

## Before you start

- What to record: usually the traffic of one device, by its IP address. On **Status > Basic Information**, the **LAN** tab lists each device's **IP Address**.
- A way to make the problem happen while the capture runs.
- The file is kept in the router's memory and is lost when the router restarts. Download it before you restart the router.
- Capturing on a busy interface uses processor time. Traffic that Hardware NAT forwards may be missing from the capture: if Nexapp support asks for everything, turn Hardware NAT off during the capture (see [Hardware NAT](@network/hardware-nat)).

## Steps

1. Go to **System > Packet Capture**.
2. Set **Interface** to `any`.
3. Enter the device's address in **Filter (BPF)**, for example `host 192.168.6.50`.
4. Leave the limits at their defaults, or raise **Maximum duration (s)** (up to 3600) if the problem takes longer to appear.
5. Click **Start**, then make the problem happen.
6. Click **Stop**, or wait until **State** shows **Finished**.
7. Click **Download PCAP** and keep the file.
8. Send the file to Nexapp support, with the details listed in [Getting help](@troubleshooting/getting-help).
9. Optional: click **Delete** and confirm "Delete the capture file?" to free the router's memory.

## What you see after

- **While it runs:** **State** shows **Running**, and **Packets**, **File size** and **Elapsed** go up.
- **Success:** **State** shows **Finished** with the reason, for example "packet count reached", "time limit reached" or "stopped". **Download PCAP** downloads the capture file.

## Common errors

- **Error:** “The filter must be at most 256 printable characters and must not start with -.”: correct the filter.
- **Error:** “Packet count must be 1-100000.”, “Maximum file size must be 1-16 MB.”, “Maximum duration must be 10-3600 seconds.” or “Snap length must be 64-65535.”: correct the limit named in the message.
- **State** shows **Finished** with "error": the capture could not run. Check the filter, then click **Start** again.
- **Start**, **Download PCAP** or **Delete** is greyed out: a capture is still running, there is no capture file yet, or you are signed in with a guest account.
- The file has few or no packets of the device: check the address in the filter, and whether Hardware NAT forwards the device's traffic.

## Reference

See [Packet Capture](@system/packet-capture) for every setting, more filters and capturing over SSH, and [Getting help](@troubleshooting/getting-help) for what else to send.
