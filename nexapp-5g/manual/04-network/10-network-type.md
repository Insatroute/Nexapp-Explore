---
title: Network Type
description: Choose the link that carries internet traffic (the default route) and the DNS servers the router uses.
menu: Network > Network Type
---

This page sets two things: the **Default Route**, which is the link that carries all internet traffic,
and where the router gets its DNS servers. At the factory both are the cellular modem.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Default Route** | The interface that carries internet traffic. | The router's interfaces and VPN tunnels. Factory setting: **modem**, the cellular modem. |
| **DNS Type** | interface: use the DNS servers the router learns on one link. custom: use DNS servers you enter. | custom, interface (default). |
| **Interface Name** | The link whose DNS servers the router uses. Shown when **DNS Type** is interface. | The router's interfaces and VPN tunnels. Default **modem**. |
| **DNS1** | The first DNS server. Shown when **DNS Type** is custom. | An IPv4 address. Required. |
| **DNS2** | A second DNS server. Shown when **DNS Type** is custom. | An IPv4 address. Optional. |

**Save** applies the settings. **Refresh** reloads the page.

In the lists, the cellular modem is **modem**. An Ethernet internet port appears under the name in the
**Interface Name** column of [Ethernet](@network/ethernet); only ports that are not in bridge mode are
listed. The two Wi-Fi radios are listed too, for use in station mode: the 2.4 GHz radio comes before
the 5 GHz radio.

## Make an Ethernet line the internet link

1. Set the port to **wan-dhcp**, **wan-static** or **wan-pppoe** on [Ethernet](@network/ethernet),
   and check that its **Status** is up.
2. Go to **Network > Network Type**.
3. Set **Default Route** to the port.
4. Leave **DNS Type** at **interface** and set **Interface Name** to the same port.
5. Click **Save**.

To go back to the cellular link, set **Default Route** and **Interface Name** to **modem**.

> [!TIP]
> To switch to another link automatically when the main link fails, use
> [Link Backup](@network/link-backup).

## Use your own DNS servers

1. Go to **Network > Network Type**.
2. Set **DNS Type** to **custom**.
3. Enter **DNS1**, for example `198.51.100.53`, and optionally **DNS2**.
4. Click **Save**.

> [!NOTE]
> Make sure the DNS servers can be reached over the internet link. If they cannot, devices on the LAN
> cannot resolve names and the internet seems to be down.

## Related

- [Modem](@network/modem): the cellular connection.
- [Static DNS](@network/static-dns): local names and the router's DNS cache.
- [Status > Routing Table](@status/routing-table): the routes in use.
