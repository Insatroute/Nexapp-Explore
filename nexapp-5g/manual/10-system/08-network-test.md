---
title: Network Test
description: Ping, trace the route to an address, and measure the speed of a link, from the router itself.
menu: System > Network Test
who: Administrators. Guest accounts cannot run the bandwidth test.
---

Run tests from the router to check what it can reach and how fast a link is. The output appears live in **Result** while the test runs.

## Ping and Traceroute

| Setting | What it does | Values |
|---|---|---|
| **Destination** | The address or name to test. | An IP address or a domain name, up to 63 characters. Required. |
| **Source** | The router address the test is sent from, for example the LAN address to test a path through a VPN. Leave it empty to let the router choose. | Optional |
| **Packets** | How many pings to send. | 0–10000. Empty sends 4. `0` keeps pinging until you click **Stop**. |

| Button | What it does |
|---|---|
| **Ping** | Pings an IPv4 address or name. |
| **Ping6** | Pings an IPv6 address or name. |
| **Trace** | Lists the routers on the way to an IPv4 destination, up to 15 hops. |
| **Trace6** | The same for IPv6. |
| **Stop** | Stops the running test. |

Only one test runs at a time. A test stops by itself about 90 seconds after you close the page, and after 4 hours at most.

## Bandwidth Test

The bandwidth test measures the speed between the router and a compatible bandwidth-test server (ask Nexapp support which one to run). Run the server on a computer the router can reach, for example on your LAN or in a data centre.

| Setting | What it does | Values |
|---|---|---|
| Server (first field) | The address of the bandwidth-test server. | An IP address or a domain name. Required. |
| **Port** | The port the server listens on. | 1–65535. Default `5201`. |
| **Duration (s)** | How long the test runs. | 1–30 seconds. Default `10`. |
| **Direction** | Which way the data flows. | **Upload (router sends)**, **Download (server sends)** |
| **Protocol** | The kind of traffic. | TCP, UDP |
| **UDP Rate (Mbit/s)** | UDP only: the rate to send. | 1–1000. Default `100`. |

Click **Run Test**. The test gives up if it cannot connect to the server within 5 seconds.

> [!NOTE]
> A bandwidth test sends real traffic over the link. On a SIM with a data limit, it counts toward that limit: a 10-second test at 100 Mbit/s moves about 125 MB.

## Check that the router reaches the internet

1. Go to **System > Network Test**.
2. Enter `8.8.8.8` in **Destination** and click **Ping**.
3. Read **Result**. Replies with times mean the router reaches the internet.
4. Enter a name, for example `www.google.com`, and click **Ping** again. If the address works but the name does not, the router's DNS is the problem: see [Network Type](@network/network-type).

## Find where a path breaks

1. Enter the address that cannot be reached in **Destination**.
2. Click **Trace**.
3. Read **Result**: the last router that answers is the last working point on the path.

## Measure the speed of the cellular link

1. Start the bandwidth-test server on a computer on the internet side, and allow its port through any firewall in front of it.
2. Go to **System > Network Test**.
3. Under **Bandwidth Test**, enter the server's address and **Port**.
4. Set **Direction** to **Download (server sends)**, **Protocol** to **TCP** and **Duration (s)** to `10`.
5. Click **Run Test** and read the result.
6. Set **Direction** to **Upload (router sends)** and run it again.

## Related

- [Diagnostics](@command-line/diagnostics): the same ping and traceroute from the command line.
- [No internet](@troubleshooting/no-internet): a checklist when the router has no internet.
