---
title: Domain Filter
description: Allow or block websites for the users behind the router by a keyword in the domain name.
menu: Security > Domain Filter
---

Domain Filter allows or blocks websites by a keyword in their domain name. A rule with the keyword `google`, for example, matches `www.google.com`.

## The rule list

| Column | Shows |
|---|---|
| **Domain Address** | The keyword. A keyword longer than 40 characters is shortened with `...`; point at it to see it in full. |
| **Port** | Always `---`. |
| **Action** | `permit` (Accept) or `deny` (Drop). |
| **Operation** | **Mod** changes the rule, **Delete** deletes it. |

At the bottom of the page: **Add** opens the rule form, **Refresh** reloads the page. The list holds up to 20 rules.

## Filter mode

| Mode | What it does |
|---|---|
| **Black List** (default) | All websites are allowed, except those that match a Drop rule. |
| **White List** | All websites are blocked, except those that match an Accept rule. |

When you click the other mode, the router asks you to confirm: "The next step will lead to opposite rules". Click **OK** to switch.

> [!CAUTION]
> **White List blocks every website that is not on the list, for everyone behind the router, including you.** This also blocks sites that devices use in the background, such as software updates and cloud services. Add Accept rules for every site you need before you switch, and follow the steps in **Allow only listed websites** below. The router's web interface stays reachable at its IP address, for example `192.168.6.1`, so you can always switch back.

## Rule settings

Click **Add** (or **Mod** on a rule) to open the form. The settings are under **Basic Settings**.

| Setting | What it does | Values |
|---|---|---|
| **Domain Keyword** | The word to look for in the domain name. | Up to 64 characters: letters, digits and `@ . / - _ : \`, for example `facebook`. Required. |
| **Default Action** | What to do with a matching website. | **Accept** (preselected), **Drop** |

Click **Save** to store the rule, or **Return** to go back without saving.

To change a rule, click **Mod**, check both **Domain Keyword** and **Default Action**, and click **Save**.

> [!TIP]
> Choose keywords that are specific enough. A short keyword can match the domain names of other, unrelated sites too.

> [!NOTE]
> Domain Filter checks the name lookups (DNS) that devices send. A device that reaches a site by its IP address, or that looks names up over an encrypted connection (as some browsers do), is not filtered.

## Block a website

1. Go to **Security > Domain Filter** and click **Add**.
2. Enter the keyword in **Domain Keyword**, for example `facebook`.
3. Set **Default Action** to **Drop**.
4. Click **Save**.
5. Check that **Filter mode** is **Black List**.

## Allow only listed websites

Follow the steps in this order.

1. Make a list of every site your users need, including sites that their devices and applications use in the background.
2. Go to **Security > Domain Filter**. For each site, click **Add**, enter its keyword, leave **Default Action** at **Accept** and click **Save**.
3. Check that all your Accept rules are listed. The list holds up to 20 rules.
4. Click **White List**, then click **OK** to confirm.
5. From a device behind the router, check that the listed sites open and that other sites are blocked.
6. If something you need stops working, click **Black List** to allow all sites again, add the missing keyword, and switch back.

## Related

- [Application Filter](@security/application-filter): block applications rather than websites.
- [Zone Firewall](@security/zone-firewall): block web access for a whole network, with a time schedule.
