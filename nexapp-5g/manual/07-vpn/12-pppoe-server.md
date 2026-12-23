---
title: PPPoE Server
description: Terminate PPPoE subscribers on the router's ports, with local users or a RADIUS server.
menu: VPN > PPPoE Server
---

The router can act as a PPPoE access concentrator: devices on the chosen ports dial in with PPPoE,
sign in, and get an address. This suits a building or campus network where each subscriber has their
own account. The router accepts at most 64 sessions in all.

Subscribers sign in with PAP, CHAP or MS-CHAP, checked against the router's own user list or a
RADIUS server. A RADIUS server can give a subscriber a fixed address; otherwise the address comes from
the pools.

> [!IMPORTANT]
> The PPPoE server does not set up the firewall or NAT for the subscribers' addresses. Set them up on
> [NAT](@forward/nat) and in the [Security](@security) chapter.

## Status

The **Status** box at the top shows the server's current state.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **PPPoE server** | A switch that turns the server on or off when you click **Save**. | A switch: **Enabled**, **Disabled** (default). |
| **Ports** | The interfaces the server listens on. Type their names, separated by spaces, as the example under the field shows. An Ethernet port set to WAN mode is not a LAN port. | Up to 4 interface names, each 1–15 letters, digits, `_ . -`. |
| **Local Address** | The router's own address in the PPPoE sessions. | IPv4 address. Required. |
| **DNS Server 1**, **DNS Server 2** | The DNS servers the subscribers use. | IPv4 addresses. |
| **Authentication** | Where user names and passwords are checked. With **RADIUS server**, the RADIUS settings below appear and the **Users** table is hidden. | Local users (default), RADIUS server |
| **RADIUS Server** | The RADIUS server's address. | IPv4 address. Required with RADIUS server. |
| **RADIUS Secret** | The shared secret of the RADIUS server. Leave it empty to keep the stored secret. | 1–63 printable characters. No spaces, `?`, `#` or quotes. |
| **RADIUS Auth Port** | The RADIUS authentication port. | 1–65535 |
| **RADIUS Accounting** | Sends accounting records to the RADIUS server. | A switch: **Enabled**, **Disabled** (default). |
| **RADIUS Accounting Port** | The RADIUS accounting port. | 1–65535 |
| **Access Concentrator Name** | The name the router gives as access concentrator. | Up to 32 letters, digits, `_ . -` |
| **Service Name** | The service name the router offers. | Up to 32 letters, digits, `_ . -` |
| **MTU** | The largest packet sent in a session. | 576–1492. Empty: 1492. |

The interface names are the ones in the **Interface** column of
[Routing Table](@status/routing-table).

## Pools and Users

**Address Pools**: the addresses the router gives to subscribers. Click **Add Pool** for a row.

| Column | What it does | Values |
|---|---|---|
| **First Address** | The first address of the pool. | IPv4 address, for example `10.77.0.10`. |
| **Last Octet** | The last number of the last address. | For example `59`: the pool is `10.77.0.10` to `10.77.0.59`. |

Up to 4 pools, with 64 addresses in all (the session limit). The last octets run from 1 to 254, and
pools must not overlap. A pool must not include the **Local Address** or a fixed address of a user.

**Users**: the local user list, used with **Authentication** Local users. Click **Add User** for a
row. Up to 32 users. With Local users, add at least one.

| Column | What it does | Values |
|---|---|---|
| **User Name** | The subscriber's sign-in name. | Up to 32 letters, digits, `_ . @ -` |
| **Password** | The subscriber's password. | Up to 32 letters, digits and `. _ @ % + = : , / ! * ^ ~ -` |
| **Fixed Address** | Optional. The subscriber always gets this address, outside the pools. Each user needs a different one. Empty: an address from a pool. | IPv4 address. |

**Remove** deletes a row.

Buttons: **Save** applies the settings, the pools and the users. **Refresh** reloads the page. When a
value is wrong, the router says which one and keeps the stored settings.

## Sessions

**Sessions** lists the connected subscribers: the port, the session ID, the subscriber's MAC address
and the address it got from a pool. A fixed address from RADIUS or the user list is applied during
the sign-in.

## Serve PPPoE subscribers on the LAN

1. Go to **VPN > PPPoE Server**.
2. Turn on **PPPoE server**.
3. In **Ports**, enter the name of the LAN interface: on [Routing Table](@status/routing-table), the
   **Interface** of the route to the LAN network `192.168.6.0`.
4. Enter **Local Address** `10.77.0.1` and **DNS Server 1** `192.168.6.1`.
5. Set **Authentication** to **Local users**.
6. Add a pool: **First Address** `10.77.0.10`, **Last Octet** `59`.
7. Add a user for each subscriber, with a **User Name** and **Password**.
8. Click **Save**.
9. On [NAT](@forward/nat), add an SNAT rule with **Original Address** `10.77.0.0/24`, **Mapping
   Address Type** interface and the WAN in **Interface**, so that the subscribers reach the internet.
10. Connect a subscriber's router with PPPoE and the user's name and password. The session appears
    under **Sessions**.

## Related

- [SSTP Server](@vpn/sstp-server): the same pools, users and RADIUS settings for SSTP.
- [NAT](@forward/nat): translate the subscribers' addresses.
