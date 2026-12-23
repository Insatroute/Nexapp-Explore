---
title: Zone Firewall
description: Group interfaces into zones and control the traffic between them and to the router, with time schedules and rules for logged-in users.
menu: Security > Zone Firewall
---

The zone firewall groups the router's interfaces into zones, for example LAN, GUEST, IOT and WAN. You then decide which traffic may pass between the zones and to the router itself. Rules can apply only at set times (schedules), or only to people who have logged in (user groups).

Interfaces that are in no zone are not filtered by this page. A new router has no zones, so the zone firewall changes nothing until you create them.

## How traffic is checked

For traffic that enters from a zone, the router decides in this order:

1. The **Rules**, in their **Order** number.
2. If no rule matches: the **Zone Policy** for the pair of source zone and destination zone.
3. If there is no such policy: the source zone's **Leaving the zone** setting, or its **To the router** setting for traffic to the router itself.

- Replies to connections that were allowed always pass.
- **accept** passes the traffic on to the router's other filters, such as [IP Filter](@security/ip-filter) and [Access Control](@security/access-control). It does not override them.
- **drop** and **reject** end it. **drop** discards the traffic silently. **reject** answers with a TCP reset or an "unreachable" message, so the sender knows at once.

> [!NOTE]
> The zone firewall checks IPv4 traffic only. To filter IPv6 traffic, use [IPv6 Filter](@security/ipv6-filter).

## The page

From top to bottom, the page shows: the **Zone Firewall** switch, **Zones**, **Zone Policies**, **Schedules**, **User Groups**, **Rules**, **Logged-in Users** and **Firewall Log**.

| Button (bottom of the page) | What it does |
|---|---|
| **Add Zone** | Opens the zone form. |
| **Add Rule** | Opens the rule form. |
| **Clear Log** | Empties the **Firewall Log**. |
| **Refresh** | Reloads the page, with new hit counts and log entries. |

### Zone Firewall switch

| Setting | What it does | Values |
|---|---|---|
| **Zone Firewall** | Turns the whole zone firewall on or off. The change applies as soon as you choose it; you do not need to click **Save**. | A switch: **Enabled** (default), **Disabled**. |

### Limits

| Item | Maximum |
|---|---|
| Zones | 16 |
| Interfaces in one zone | 16 |
| Zone policies | 64 |
| Rules | 99 |
| Schedules | 16 |
| User groups | 16, each with up to 8 group DNs and 16 user names |

## Zones

The **Zones** table shows each zone with its **Interfaces**, **To the router** and **Leaving the zone** settings, and **Mod** and **Del** buttons. Click **Add Zone** to create a zone.

| Setting | What it does | Values |
|---|---|---|
| **Zone** | The zone's name. You cannot change it after saving. | 1–15 letters, digits, `_` or `-`, for example `LAN`, `GUEST`, `IOT`, `WAN`. Not `router` or `any`. |
| **Interfaces** | The interfaces in the zone. An interface belongs to one zone only: an interface that is already in another zone is greyed out and shows that zone's name. | Tick boxes for: **LAN bridge** (the LAN); each VLAN, with the SSIDs mapped to it; each Ethernet port in WAN mode, for example **ETH1 (WAN)**; **5G modem, SIM 1** and **5G modem, SIM 2**; **IPsec tunnels**. The list also shows, by the router's short names, the tunnels, PPP links, Wi-Fi uplinks and other Ethernet ports outside the LAN bridge that exist at the moment; an Ethernet port's short name ends in its port number. The **other interface** box is for an interface the list does not show; you do not normally need it. |
| **To the router** | What to do with traffic from this zone to the router itself, for example to its web interface. DHCP and DNS from the zone to the router are always allowed. | **accept** (default), **drop**, **reject** |
| **Leaving the zone** | The default for traffic from this zone to other networks. Rules and zone policies come first. | **accept** (default), **drop**, **reject** |

Click **Save** to store the zone, or **Return** to go back.

> [!CAUTION]
> Setting **To the router** to **drop** or **reject** blocks the router's web interface for every device in that zone. Never do this for the zone your own PC is in.

> [!TIP]
> To give a Wi-Fi network its own zone, map its SSID to a VLAN first: create the VLAN on [VLANs](@network/vlans), then choose it in the SSID's **VLAN** setting on [WLAN](@network/wlan). The VLAN then appears in the **Interfaces** list with the SSID's name.

## Zone Policies

A zone policy sets what happens to traffic from one zone to another when no rule matches. The table shows **Source Zone**, **Destination Zone**, **Rule Action**, **Log**, **Hits** and a **Del** button.

To add a policy, use the empty row at the bottom of the table (it appears once a zone exists):

| Setting | What it does | Values |
|---|---|---|
| **Source Zone** | Where the traffic comes from. | A zone. |
| **Destination Zone** | Where the traffic goes. | A zone. |
| **Rule Action** | What to do with the traffic. | **accept**, **drop**, **reject** |
| **Log** | Tick to record matching traffic in the **Firewall Log**. | Ticked or not. |

Then click **Add**. Up to 64 policies.

## Rules

Rules come before zone policies. They can match ports and addresses, apply only at set times, or apply only to logged-in users. The **Rules** table shows: **#** (the order), **Rule Name**, **Source Zone** (with the user group, if any), **Destination Zone**, **Service**, **Addresses**, **Schedule** (with **open** or **closed** now), **Rule Action**, **Log** and **Hits**.

Each rule has these buttons:

| Button | What it does |
|---|---|
| **Disable** / **Enable** | Turns the rule off or on. A disabled rule is shown faded. |
| **Up** / **Down** | Moves the rule up or down in the order. |
| **Mod** | Opens the rule form to change the rule. |
| **Del** | Deletes the rule, after you confirm "Delete it?". |

Click **Add Rule** to create a rule. Up to 99 rules.

| Setting | What it does | Values |
|---|---|---|
| **Order** | Where the rule sits. Rules are checked from the lowest number up, before zone policies. If you enter the number of an existing rule, the new rule replaces that rule. | 1–99. A new rule is offered the last rule's number plus 10, at most 99. If the last rule is already 99, enter a free number. |
| **Rule Name** | A name to recognise the rule in the table and the log. Optional. | 1–31 letters, digits, `.`, `_` or `-`. |
| **Source Zone** | Where the traffic comes from. | **any** or a zone. |
| **Source user group** | Limits the rule to the addresses of logged-in members of a group. See **User Groups** below. | **Anyone** (default: no login needed) or a user group. |
| **Destination Zone** | Where the traffic goes. | **any**, **router** (the router itself) or a zone. |
| **Protocol** | The protocol to match. | **any** (default), **tcp**, **udp**, **tcp-udp**, **icmp** |
| **Source Ports** | The source ports to match. **tcp**, **udp** and **tcp-udp** only. | Ports and ranges separated by commas, for example `80,443,8000-8080`. Up to 15 entries. Empty = any. |
| **Destination Ports** | The destination ports to match. **tcp**, **udp** and **tcp-udp** only. | Same format as **Source Ports**. |
| **Source Address** | Limits the rule to one source address or network. | `a.b.c.d` or `a.b.c.d/m`, for example `10.1.1.5` or `10.1.1.0/24`. Empty = any. |
| **Destination Address** | Limits the rule to one destination address or network. | Same format as **Source Address**. |
| **Schedule** | When the rule applies. | **Always** (default) or a schedule. |
| **Rule Action** | What to do with matching traffic. | **accept**, **drop** (default), **reject** |
| **Log** | Tick to record matching packets in the **Firewall Log**: at most 20 packets a minute for each rule. | Ticked or not (default). |
| **Enable** | Untick to save the rule switched off. | Ticked (default) or not. |

Click **Save** to store the rule, or **Return** to go back.

**Hits** in the rule and policy tables count the packets matched since the zone firewall was last applied.

## Schedules

A schedule is a weekly time window. A rule with a schedule applies only while the schedule is open.

Above the table, **Router time** shows the router's clock and whether it has been set by NTP with a time zone. Schedules follow this clock. Set NTP and the time zone first on [Clock](@system/clock).

The table shows each schedule's **Days**, **Time**, **Now** (**open** or **closed**) and **Used by rules** (the rule numbers that use it). To add a schedule, use the empty row at the bottom of the table:

| Setting | What it does | Values |
|---|---|---|
| **Schedule** | The schedule's name. | 1–15 letters, digits, `_` or `-`, for example `WORK`. |
| **Days** | The days on which the schedule opens. | Tick at least one day, Mon to Sun. |
| **Time** | Start and Stop. The schedule opens at Start on each ticked day and closes at Stop. | `HH:MM`, for example `08:00` and `17:30`. Start and Stop cannot be the same, except `00:00` to `00:00`, which means the whole day. A Stop earlier than Start runs past midnight into the next morning. Stop `00:00` is midnight. |

Then click **Save**. To change a schedule, click its **Mod** button: this loads it into the bottom row, where you change it and click **Save**. A schedule can only be deleted while no rule uses it; until then it has no **Del** button. Up to 16 schedules.

When a schedule opens or closes, the router checks running connections again. A block takes effect at once, and an allowed window ends on time.

## User Groups

A user group collects the people who may use a rule: members of directory (LDAP) groups and single user names. A rule with a **Source user group** applies only to the addresses of group members who have logged in on the router's login portal.

People log in on the portal with their directory (LDAP) account. The router's directory server is set on [LDAP](@applications/ldap). The note next to **Login lasts (minutes)** on this page gives the portal's address on the router.

To add a group, use the empty row at the bottom of the table:

| Setting | What it does | Values |
|---|---|---|
| **User group** | The group's name. | 1–15 letters, digits, `_` or `-`. Not `router` or `any`. |
| **LDAP group DNs (one per line)** | The directory groups whose members belong to this group. | Up to 8, one per line. Each 3–159 characters with name=value pairs, for example `CN=Staff,OU=Groups,DC=example,DC=com`. No quotes, and no spaces at the start, at the end or twice in a row. |
| **LDAP users (one per line)** | Single users who belong to this group. | Up to 16, one per line. Each 1–63 letters, digits, `.`, `_`, `-` or `@`. |

Then click **Save**. **Mod** loads a group into the bottom row to change it. A group can only be deleted while no rule uses it. A rule that names a group that no longer exists matches nobody.

## Logged-in Users

| Setting | What it does | Values |
|---|---|---|
| **Login lasts (minutes)** | How long a portal login stays valid. Applies to new logins. Click **Save** next to it. | 5–1440. Default 480. |

The table shows each login: **IP Address**, **User**, **User Groups**, **Since** and **Until**. **Log out** ends a login at once.

When a person logs out, or the login runs out, the rules for their groups stop matching their address, and the connections those rules allowed end. Logins are kept until the router restarts.

## Firewall Log

The **Firewall Log** shows the last 100 entries recorded by rules and policies with **Log** ticked: **Time**, **Rule Name**, **Interfaces**, **Addresses** and **Service**. **Clear Log** empties it.

## Isolate guest Wi-Fi from the LAN

In this example the LAN is on **LAN bridge** and the guest SSID is mapped to VLAN 20. Guests keep internet access but cannot reach LAN devices.

1. Make sure the guest SSID is in its own VLAN: create VLAN 20 on [VLANs](@network/vlans) and choose it in the guest SSID's **VLAN** setting on [WLAN](@network/wlan).
2. Go to **Security > Zone Firewall** and check that the **Zone Firewall** switch shows **Enabled**.
3. Click **Add Zone**. Enter `LAN` in **Zone** and tick **LAN bridge**. Leave **To the router** and **Leaving the zone** at **accept**. Click **Save**.
4. Click **Add Zone**. Enter `GUEST` in **Zone** and tick the guest VLAN (VLAN 20, shown with the guest SSID's name). Leave **Leaving the zone** at **accept**, so guests can reach the internet.
5. Optional: set **To the router** to **drop**, so guests cannot open the router's web interface. DHCP and DNS keep working.
6. Click **Save**.
7. In **Zone Policies**, in the bottom row, set **Source Zone** to `GUEST`, **Destination Zone** to `LAN` and **Rule Action** to **drop**. Click **Add**.
8. Optional: add a second policy from `LAN` to `GUEST` with **drop**, so LAN devices cannot start connections to guest devices either.
9. Test from a guest device: a website opens, but a LAN device (for example a printer at `192.168.6.50`) does not answer. The policy's **Hits** count goes up.

## Block web access for IoT devices during working hours

In this example the IoT devices are on VLAN 30. From Monday to Friday, 08:00 to 17:30, they cannot reach websites; outside those hours they can.

1. Check the router's clock: go to **Security > Zone Firewall** and read **Router time** above **Schedules**. If it is not set by NTP with your time zone, set it first on [Clock](@system/clock).
2. Click **Add Zone**. Enter `IOT` in **Zone**, tick VLAN 30, and click **Save**.
3. Click **Add Zone**. Enter `WAN` in **Zone**. Tick every link that carries internet traffic: the Ethernet WAN ports, **5G modem, SIM 1** and **5G modem, SIM 2**. Click **Save**.
4. In the bottom row of **Schedules**, enter `WORK` in **Schedule**, tick **Mon** to **Fri**, and enter `08:00` and `17:30` in **Time**. Click **Save**.
5. Click **Add Rule** and set:
   - **Order**: leave the number that is offered.
   - **Rule Name**: `iot-no-web-work`
   - **Source Zone**: `IOT`
   - **Source user group**: **Anyone**
   - **Destination Zone**: `WAN`
   - **Protocol**: **tcp**
   - **Destination Ports**: `80,443`
   - **Schedule**: `WORK`
   - **Rule Action**: **reject**
   - **Enable**: ticked
6. Click **Save**.
7. Check the **Rules** table: the **Schedule** column shows `WORK` with **open** during working hours and **closed** outside them.

> [!TIP]
> Some web traffic uses UDP port 443. To block it too, set **Protocol** to **tcp-udp** instead of **tcp**.

## Let only logged-in staff reach a server network

In this example the servers are in a zone `SERVERS` and staff PCs are in the zone `LAN`. Staff must log in on the portal before they can reach the servers.

1. Set up the router's directory server on [LDAP](@applications/ldap).
2. With **Add Zone**, create the zone `LAN` (tick **LAN bridge**) and the zone `SERVERS` (tick the servers' VLAN).
3. In the bottom row of **User Groups**, enter `STAFF` in **User group**, enter the staff group's DN in **LDAP group DNs (one per line)**, for example `CN=Staff,OU=Groups,DC=example,DC=com`, and click **Save**.
4. Click **Add Rule**. Set **Source Zone** to `LAN`, **Source user group** to `STAFF`, **Destination Zone** to `SERVERS` and **Rule Action** to **accept**. Click **Save**.
5. In **Zone Policies**, add a policy from `LAN` to `SERVERS` with **drop**. Click **Add**.
6. Staff open the portal address shown next to **Login lasts (minutes)** and log in. Their address then appears under **Logged-in Users**, and they can reach the servers until they log out or the login runs out.

## Related

- [Access Control](@security/access-control): turn the router's management services on or off.
- [Clock](@system/clock): set NTP and the time zone that schedules follow.
- [VLANs](@network/vlans) and [WLAN](@network/wlan): put networks and SSIDs into their own VLANs.
- [LDAP](@applications/ldap): the directory server for portal logins.
