---
title: Turn off management access you do not use
description: Close the ways into the router that nobody uses, starting with the maintenance access and Telnet that are on at the factory.
menu: Security > Access Control
who: Administrators.
---

Every management service that is on is a way into the router. At the factory, every service under **Local Access Control** is **On**: the web interface over HTTP and HTTPS, the command line over SSH(CLI) and Telnet, and **SSH**, the maintenance access for Nexapp support. Under **Remote Access Control** (the internet side) everything is **Off** except **Ping Response**. Turn off what you do not use.

## Who can do it

Administrators. Guest accounts can open the page but cannot save.

## Before you start

- Note how you are connected now. If the address in your browser starts with `https://`, you use **WEB (HTTPS)**; with `http://`, you use **WEB (HTTP)**. Keep that service **On**.
- Decide whether you use the command line over SSH from the LAN. If you do, keep **SSH(CLI)** **On** under **Local Access Control**.

> [!CAUTION]
> Turning off the web service you use locks you out of the web interface as soon as you click **Save**. If you set all five local services to **Off**, the router shows a warning, but **Save** still applies the settings.

## Steps

1. Go to **Security > Access Control**.
2. Under **Local Access Control**, set **SSH** to **Off**. It is maintenance access for Nexapp support: turn it on only when Nexapp support asks you to, and off again afterwards.
3. Under **Local Access Control**, set **TELNET** to **Off**. Telnet sends everything, passwords included, unencrypted.
4. Under **Local Access Control**, set **SSH(CLI)** to **Off** unless you use the command line over SSH.
5. Under **Local Access Control**, set the web service you do not use to **Off**: usually **WEB (HTTP)**. Keep the one you are using now **On**.
6. Under **Remote Access Control**, check that **SSH**, **SSH(CLI)**, **TELNET**, **WEB (HTTP)** and **WEB (HTTPS)** are **Off**. Set **Ping Response** as you choose.
7. Click **Save**.
8. Reload the page to check that you still have access.

## What you see after

- **Success:** after the reload, the page shows **Off** for every service you turned off, and you are still signed in.
- A Telnet client can no longer connect to `192.168.6.1` from the LAN. With **SSH(CLI)** **Off**, an SSH client cannot open the command line either.
- Administrators can still open the command line with the **NXP-CLI** button in the web interface.

## Common errors

- **Warning:** a message that all local services are off and you will lose local access: you set all five services under **Local Access Control** to **Off**. Click **Refresh** to discard the changes you have not saved, then set the web service you use back to **On**.
- **Error:** “store error.”: the router did not store the settings. Click **Save** again.
- You can no longer open the web interface from the LAN: you turned off the service you were using. If **SSH(CLI)** or **TELNET** is still on, turn the web interface back on from the command line; otherwise reset the router. See [Cannot reach the router](@troubleshooting/cannot-reach-the-router).
- Nexapp support asks for maintenance access: set **SSH** to **On** under **Local Access Control** while they work, then back to **Off**.

## Reference

See [Access Control](@security/access-control) for every setting and the recommended settings, and [Accounts and access](@introduction/accounts-and-access) for the ways to manage the router.
