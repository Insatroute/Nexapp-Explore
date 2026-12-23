---
title: DDNS
description: Keep a dynamic DNS name pointing at the router's public IP address.
menu: Applications > DDNS
---

A cellular link often gets a new IP address when it reconnects. Dynamic DNS (DDNS) keeps a host name, for example `branch1.example.net`, pointing at the router's current address. You need an account with a DDNS provider.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **DDNS Service** | Switches DDNS updates on or off. | A switch: **Enabled**, **Disabled**. |
| **Service Provider** | Your DDNS provider. | 88ip, zoneedit, dnsexit, changeip, 3322, dyndns, oray, noip, dnsomatic, duckdns, custom |
| **Server IP or Domain** | The update server of your provider. Shown for **custom** only. | Up to 64 characters. Required for **custom**. |
| **Token** | Your account token. Shown for **duckdns** only. | Up to 64 characters. Required. |
| **Server Port** | The update server's port. | 1–65535. Empty: 80. |
| **Username** | Your account's user name, from your provider. | Up to 64 characters. Required. |
| **Password** | Your account's password, from your provider. | Up to 64 characters. Required. |
| **User Domain** | The host name to keep up to date. | Up to 64 characters. Required. |
| **Update Interval** | How often the router sends its address to the provider. | 120–86400 seconds. |

> [!NOTE]
> For **duckdns**, the router sends only **User Domain** and **Token** to the provider. The page still needs a value in **Username** and **Password**: enter any text without spaces, for example your DuckDNS account name.

## Keep a host name up to date

1. Create the host name in your DDNS provider's account.
2. Go to **Applications > DDNS** and turn on **DDNS Service**.
3. Choose your **Service Provider**.
4. Enter your **Username** and **Password**, and the host name in **User Domain**, for example `branch1.example.net`. For **duckdns**, also enter the **Token**. For **custom**, also enter the **Server IP or Domain**.
5. Set **Update Interval**, for example `600`.
6. Click **Save**.
7. If **DDNS Service** shows **Disabled** after saving, turn it on.

> [!NOTE]
> Some mobile operators give the router a private address behind their own NAT. The host name then cannot be reached from the internet. Ask your operator for a public IP address.

## Related

- [Modem](@network/modem): the cellular internet link.
- [NAT](@forward/nat): forward ports to devices behind the router.
