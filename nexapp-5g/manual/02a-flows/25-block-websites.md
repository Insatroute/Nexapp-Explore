---
title: Block websites
description: Stop the users behind the router from opening chosen websites, by a keyword in the domain name.
menu: Security > Domain Filter
who: Administrators.
---

Add a Drop rule with a keyword for each website you want to block. A rule with the keyword `facebook`, for example, matches `www.facebook.com`. The rules apply to every device behind the router.

## Who can do it

Administrators. Guest accounts can open the page but cannot save.

## Before you start

- A keyword for each site. Choose keywords that are specific enough: a short keyword can match the domain names of other, unrelated sites too.
- The list holds up to 20 rules.
- Domain Filter checks the name lookups (DNS) that devices send. A device that reaches a site by its IP address, or that looks names up over an encrypted connection (as some browsers do), is not filtered.
- Keep **Filter mode** at **Black List**. **White List** blocks every website that is not on the list, for everyone behind the router.

## Steps

1. Go to **Security > Domain Filter** and click **Add**.
2. Enter the keyword in **Domain Keyword**, for example `facebook`.
3. Set **Default Action** to **Drop**.
4. Click **Save**.
5. Repeat steps 1 to 4 for each site.
6. Check that **Filter mode** is **Black List**.

## What you see after

- **Success:** the rule list shows the keyword under **Domain Address**, `---` under **Port** and `deny` under **Action**.
- From a device behind the router, the site no longer opens.

## Common errors

- **Error:** “Domain Keyword can not be empty.”: enter a keyword.
- **Error:** “The total number of rules is limited”: the list already holds 20 rules. Delete a rule, or use a shorter keyword that covers several sites.
- The page refuses the keyword because of its characters: a keyword may use letters, digits and `@ . / - _ : \`, up to 64 characters.
- **Message:** “The next step will lead to opposite rules”: you clicked the other **Filter mode**. Click **Cancel** to stay in **Black List**.
- The site still opens: the device may reach it by its IP address, or look its name up over an encrypted connection. Domain Filter cannot block these lookups. To block applications rather than websites, see [Application Filter](@security/application-filter).

## Reference

See [Domain Filter](@security/domain-filter) for every setting, and for how to allow only listed websites.
