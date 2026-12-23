---
title: Test a connection from the router
description: Check from the router itself whether it reaches an address, and where the path breaks.
menu: System > Network Test
who: Administrators and guest accounts. Only administrators can run the bandwidth test.
---

Ping an address from the router to see whether the router reaches it, and trace the route to see where the path breaks. The output appears live in **Result** while the test runs.

## Who can do it

Administrators and guest accounts can run **Ping** and **Trace**. Only administrators can run the bandwidth test.

## Before you start

- The address or name to test, for example `8.8.8.8` or `www.google.com`.
- To test a path through a VPN, the router's address on the network the traffic comes from, for example its LAN address `192.168.6.1`. You enter it as **Source**.
- Only one test runs at a time.

## Steps

1. Go to **System > Network Test**.
2. Enter the address or name in **Destination**, for example `8.8.8.8`.
3. Optional: enter **Source**, for example `192.168.6.1`, and the number of pings in **Packets**. Empty sends 4; `0` keeps pinging until you click **Stop**.
4. Click **Ping** (or **Ping6** for an IPv6 address) and read **Result**.
5. Enter a name, for example `www.google.com`, and click **Ping** again.
6. If there is no answer, click **Trace** (or **Trace6**) to list the routers on the way, up to 15 hops.
7. Click **Stop** to end a test early.

The same tests run on the command line, in privileged mode:

```
ping 8.8.8.8 source 192.168.6.1 repeat 5
traceroute 8.8.8.8
```

## What you see after

- **Success:** **Result** shows replies with their times. The router reaches the destination.
- With **Trace**, **Result** lists the routers on the way. The last one that answers is the last working point on the path.
- If the address answers but the name does not, the router's DNS is the problem: see [Network Type](@network/network-type).

## Common errors

- **Error:** “Destination can not be empty.”: enter an address or a name.
- **Error:** “Packets: a number from 0 to 10000.”: enter a number of pings from 0 to 10000, or leave the field empty.
- **Error:** “Invalid destination or source.”: the router did not accept the **Destination** or the **Source**. Check both; a destination is at most 63 characters.
- **Error:** “Only an administrator can run a bandwidth test.”: you are signed in with a guest account.
- No replies at all, also to `8.8.8.8`: the router has no internet. See [No internet](@troubleshooting/no-internet).

## Reference

See [Network Test](@system/network-test) for every setting and the bandwidth test, and [Diagnostics](@command-line/diagnostics) for the same tests on the command line.
