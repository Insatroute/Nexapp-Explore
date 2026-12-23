---
title: Security and lock-out
description: Messages on the filter and firewall pages, traffic that is blocked or not blocked as expected, and how a security setting can lock you out.
---

Full details: [IP Filter](@security/ip-filter), [MAC Filter](@security/mac-filter), [Domain Filter](@security/domain-filter), [Application Filter](@security/application-filter), [GEO Blocking](@security/geo-blocking), [Zone Firewall](@security/zone-firewall), [Access Control](@security/access-control), [VRF](@forward/vrf), [Cannot reach the router](@troubleshooting/cannot-reach-the-router).

### Settings that can lock you out

| Message or symptom | What it means | What to do |
|---|---|---|
| "The next step will lead to opposite rules" | You clicked the other **Filter mode** on [IP Filter](@security/ip-filter), [MAC Filter](@security/mac-filter) or [Domain Filter](@security/domain-filter). **White List** drops everything that no Accept rule matches. | Click **OK** only after you have added Accept rules for everything that must still work, your own computer first. |
| The web interface stops answering after **White List** on an **INPUT Filter** table | No Accept rule matches your computer, so the router drops all its traffic to the router. | Follow [Cannot reach the router](@troubleshooting/cannot-reach-the-router): use a computer that a rule accepts, or reset the router. |
| A warning that every local service is off, on [Access Control](@security/access-control) | All five services under **Local Access Control** are **Off**. **Save** still applies them, and you lose access from the LAN. | Keep at least the web service you use now **On**. If you saved already, see [Cannot reach the router](@troubleshooting/cannot-reach-the-router). |
| "The interface you are connected through is ticked. It leaves the global routing table, and you may lose access to this router. Continue?" | On [VRF](@forward/vrf), you ticked the interface your own connection uses. | Click **Cancel**, unless you can reach the router another way. |
| SSH and Telnet refuse your sign-in for a while | After several wrong passwords in a row, the router refuses SSH and Telnet sign-ins for a time. | Wait, then sign in with the right password. See [Command-line messages](@troubleshooting/command-line-messages). |

### Filters

| Message or symptom | What it means | What to do |
|---|---|---|
| "The total number of rules is limited" | Each table of IP Filter and MAC Filter, and the Domain Filter list, holds 20 rules. | Delete a rule you no longer need, or use a network such as `192.168.6.0/24` instead of single addresses. |
| "This MAC has a record." | The same MAC address is entered twice in the form. | Enter each MAC address once. |
| A device blocked by [IP Filter](@security/ip-filter) gets through again | The rule follows the IP address, not the device. The device got another address. | Block it by MAC address on [MAC Filter](@security/mac-filter). |
| A website blocked by [Domain Filter](@security/domain-filter) still opens | Domain Filter checks the name lookups (DNS) that devices send. A device that reaches a site by its IP address, or that looks names up over an encrypted connection, is not filtered. | Block the site's addresses with [IP Filter](@security/ip-filter) or the [Zone Firewall](@security/zone-firewall). |
| After **White List** on Domain Filter, updates or apps stop working | **White List** also blocks the sites that devices use in the background. | Add Accept rules for those sites, or switch back to **Black List**. |
| [Application Filter](@security/application-filter) does not block an application | The name must be written exactly as the detection engine reports it, and blocking starts a moment after a flow is recognised: the first packets can pass. | Take the name from **Recently detected** and click **Add to list**. |
| The router is slower with Application Filter | The detection engine inspects all traffic, which uses processor time and lowers the router's top speed. It keeps running while the block list has names. | Keep the block list short, and empty it when you no longer need it. |
| **Number of rules** shows 0 for a country on [GEO Blocking](@security/geo-blocking) | The country's address list has not been downloaded yet. | Click **Update Database**. The router needs internet access for this. |

### Zone Firewall

| Message or symptom | What it means | What to do |
|---|---|---|
| "Rule names are 1-31 letters, digits, . _ or -." | The **Rule Name** has other characters. | Rename the rule. |
| "Enter an address like 10.1.1.5 or a network like 10.1.1.0/24." | An address field is not valid. | Enter one address or one network. |
| "Schedule names are 1-15 letters, digits, _ or -." / "Tick at least one day." | The schedule's name or days are not valid. | Correct the name, and tick a day. |
| "Enter Start and Stop as HH:MM, e.g. 08:00 and 17:30; they cannot be the same (00:00 to 00:00 is the whole day)." | **Time** is not written as `HH:MM`, or Start and Stop are the same. | Correct the times. |
| "Up to 8 group DNs and 16 users per group." | A user group holds too many entries. | Split it into two groups. |
| "Enter 5 to 1440 minutes." | **Login lasts (minutes)** is out of range. | Enter 5 to 1440. |
| "Delete it?" | The page asks before it deletes a row. | Click **OK** to delete, or **Cancel**. |
| A rule you had is gone after you added another | A new rule with the **Order** number of an existing rule replaces that rule. | Leave the **Order** number the page offers, or enter a free number. |
| A schedule opens or closes at the wrong time | Schedules follow the router's clock. **Router time** above the table shows whether NTP and a time zone have set it. | Set NTP and the time zone on [Clock](@system/clock). |
| A schedule or a user group has no **Del** button | It is used by a rule. | Change or delete the rules that use it first. |
| A rule with a **Source user group** matches nobody | Nobody of the group has logged in on the router's login portal, or the group no longer exists. | Check **Logged-in Users**, and the group's DNs and user names. |

### Check a blocked connection

1. Write down the device's address, the destination and the time.
2. Check [Status > User Sessions](@status/user-sessions) and click **Diagnose** on the device's row.
3. On the [Zone Firewall](@security/zone-firewall), look at the **Hits** of each rule and at the **Firewall Log**.
4. Check the filter pages in order: [IP Filter](@security/ip-filter), [MAC Filter](@security/mac-filter), [Domain Filter](@security/domain-filter), [Application Filter](@security/application-filter).
5. Change one rule at a time, and note each change, until you find the rule that blocks the connection.
