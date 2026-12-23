---
title: GEO Blocking
description: Allow or block new incoming connections on a WAN link by the country they come from.
menu: Security > GEO Blocking
---

GEO Blocking allows or blocks new connections that arrive on one WAN link, by the country of their source address. It works for IPv4 only. The router keeps an address list for each country you add and downloads it from the internet. About once an hour it checks the lists, and downloads again any list that is missing or more than 7 days old.

## Settings

Under **Basic Settings**:

| Setting | What it does | Values |
|---|---|---|
| **Interface** | The WAN link to protect. You can choose one link. | The WAN links: the 5G modem on SIM 1 or SIM 2, and each Ethernet port set to WAN. The list shows the router's short names for them. An Ethernet WAN port set to VLAN is listed with its VLAN ID; the name of another Ethernet WAN port ends in its port number. |
| **Default Action** | What to do with connections from countries that are not in the **Zone List**. | **permit** (default), **deny** |

Click **Save** to store these two settings.

The **Zone List** shows the countries you have added:

| Column | Shows |
|---|---|
| **Zone** | The country code. |
| **Number of rules** | How many address blocks the country's list holds. 0 means the list has not been downloaded yet. |
| **Action** | **permit** or **deny** for this country. |
| **Operation** | **Del** removes the country. |

## Buttons

| Button | What it does |
|---|---|
| **Add** | Opens a form to add a country: **Zone** and **Action**. |
| **Save** | Stores **Interface** and **Default Action**. |
| **Update Database** | Downloads fresh address lists for the countries. The router needs internet access for this. It also stores **Interface** and **Default Action**. |
| **Refresh** | Reloads the page. |

In the **Add** form:

| Setting | What it does | Values |
|---|---|---|
| **Zone** | The country. | Its two-letter country code in lower case, for example `cn`, `ru` or `in`. |
| **Action** | What to do with new connections from this country. | **permit**, **deny** |

Click **Save** to add the country, or **Return** to go back.

## How it works

- Only **new** connections that arrive on the chosen link are checked, both to the router itself and through it. Replies to connections that were started from the LAN are never blocked.
- Blocking only starts when at least one country has the opposite action to **Default Action**. A setup that would block everything, or nothing, is not applied.
- With **Default Action** set to **deny**, connections from private source addresses are still allowed.
- After a restart the router may need to download the lists again. It does so by itself.

## Block one country

1. Go to **Security > GEO Blocking**.
2. Set **Interface** to the WAN link to protect, and **Default Action** to **permit**. Click **Save**.
3. Click **Add**. Enter the country code in **Zone**, for example `cn`, set **Action** to **deny**, and click **Save**.
4. Click **Update Database** to download the country's address list.
5. Click **Refresh** and check that **Number of rules** for the country is no longer 0.

## Allow only your own country

1. Go to **Security > GEO Blocking**.
2. Set **Interface** to the WAN link to protect, and **Default Action** to **deny**. Click **Save**.
3. Click **Add**. Enter your country code in **Zone**, for example `in`, set **Action** to **permit**, and click **Save**.
4. Click **Update Database**, then **Refresh**, and check **Number of rules**.

> [!WARNING]
> With **Default Action** set to **deny**, nobody outside the allowed countries can start a connection to the router or through it on that link. This includes your own staff when they travel: VPN connections and remote management from abroad are blocked too.

## Related

- [Zone Firewall](@security/zone-firewall): control traffic between networks.
- [Access Control](@security/access-control): turn management access from the internet on or off.
