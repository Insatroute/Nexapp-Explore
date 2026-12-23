---
title: ICMP Check
description: Check that a server on the internet still answers, and reset the modem or restart the router when it stops answering.
menu: Applications > ICMP Check
---

An ICMP check rule pings a destination at a fixed interval. When the destination stops answering, the router takes the action you chose: it resets the cellular modem, restarts the router, or runs commands. Use it to recover a cellular link that looks connected but no longer passes traffic.

## The rule list

The page lists your rules. You can have up to 10.

| Column | Shows |
|---|---|
| **Rule Name** | The rule's name. |
| **Destination Address** | The address the rule checks. |
| **Destination Backup** | The second address, if set. |
| **Timeout Action** | What the router does when the check fails. |
| **Operation** | **Mod** opens the rule. **Del** deletes it. The switch turns it on (**Enabled**) or off (**Disabled**). |

Click **Add** to create a rule. **Refresh** reloads the list.

## Rule settings

| Setting | What it does | Values |
|---|---|---|
| **Rule Name** | Names the rule. You cannot rename a saved rule. | Up to 12 letters or digits. Required. |
| **Check Type** | How the router checks the destination. **icmp** sends pings. | icmp, domain |
| **Destination Address** | The address to check. | Up to 64 characters. Required. Pre-filled with `114.114.114.114`. |
| **Destination Backup** | A second address to check. | Up to 64 characters. Optional. |
| **Normal Interval** | The time between checks. | 1–65535 seconds. Required. |
| **Retry Times** | The number of tries before the router takes the **Timeout Action**. | 1–65535. Required. Use 5 or more, so that one lost reply does not trigger the action. |
| **Source Interface** | The interface the pings leave from. Shown for **icmp** only. | A physical interface or a VPN interface. |
| **Timeout Action** | What the router does when the check fails. | **modem-reset**: reset the cellular modem. **modem2-reset**: reset the second modem (routers with two modems). **reboot**: restart the router. **script**: run the script named in **Run Commands**. **custom**: run the command line in **Run Commands**. |
| **Run Commands** | The script or the command line to run. Shown for **script** and **custom** only. | For **script**: the script name, `NAME.py`, 4–40 characters: letters and digits, with `_` and `-` allowed after the first character. If the router does not hold a script with that name, the action does nothing. The router stops a script that runs longer than 60 seconds. For **custom**: up to 64 characters, without `!`, `?`, `"` and the backslash. Required for those actions. |
| **ICMP Check Service** | Switches the rule on or off. | A switch: **Enabled**, **Disabled**. |

**Save** stores the rule. **Return** goes back to the list without saving.

> [!IMPORTANT]
> **script** runs a script that must already be stored on the router. Files uploaded on [Files](@system/files) are not used. Ask Nexapp support before you choose **script**.

> [!TIP]
> **Destination Address** is pre-filled with `114.114.114.114`, a public DNS server. Change it to a server you trust and that answers pings from the router, for example a server of your own company.

## Reset the modem when the internet link fails

1. Go to **Applications > ICMP Check** and click **Add**.
2. Enter a **Rule Name**, for example `cellcheck`.
3. Set **Check Type** to **icmp**.
4. In **Destination Address**, replace the pre-filled address with a server you trust, for example `203.0.113.10`.
5. Optionally enter a second server in **Destination Backup**, for example `198.51.100.10`.
6. Set **Normal Interval** to `10` and **Retry Times** to `5`.
7. In **Source Interface**, choose the cellular interface.
8. Set **Timeout Action** to **modem-reset**.
9. Click **Save**.
10. In the list, check the rule's switch. If it shows **Disabled**, turn it on.

> [!IMPORTANT]
> Before you choose **reboot**, make sure the router can reach the destination. A destination that does not answer triggers the action. Try it first with [Network Test](@system/network-test).

## Related

- [Modem](@network/modem): the cellular connection the check protects.
- [Link Backup](@network/link-backup): switch to another internet link when one fails.
- [Timing](@applications/timing): restart the router or run commands at set times.
