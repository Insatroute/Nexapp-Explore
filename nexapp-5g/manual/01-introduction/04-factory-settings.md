---
title: Factory settings
description: The settings the router has when new or after a factory reset, and the two ways to restore them.
---

A new router, and a router after a factory reset, has the settings below. You need them to connect to the router the first time.

## The factory settings

| Setting | Factory value | Where to change it |
|---|---|---|
| Router's LAN address | `192.168.6.1`, subnet mask `255.255.255.0` (`192.168.6.1/24`) | [Network > LAN](@network/lan) |
| Web interface address | `http://192.168.6.1` or `https://192.168.6.1` | – |
| DHCP server on the LAN | On. Gives computers on the LAN an address in `192.168.6.0/24`, with a lease time of 1 hour. | [Network > DHCP Server](@network/dhcp-server) |
| Administrator account | User name `admin`, password `admin`. The router asks for a new password at the first sign-in. | [System > Account](@system/account) |
| Guest account (view only) | User name `guest`, password `guest` | [System > Account](@system/account) |
| Host name | `IRX100-5G` | [Network > LAN](@network/lan) |
| Time zone | **(UTC+05:30)New-Delhi/Mumbai/Kolkata** | [System > Clock](@system/clock) |
| Internet time | On. Server `in.pool.ntp.org`, backup server `pool.ntp.org`, checked every 600 seconds. | [System > Clock](@system/clock) |
| Internet connection | The cellular modem | [Network > Modem](@network/modem), [Network > Network Type](@network/network-type) |
| SIM slot | SIM 1 | [Network > Modem](@network/modem) |
| Ethernet ports ETH0–ETH4 | LAN ports (mode **bridge**) | [Network > Ethernet](@network/ethernet) |
| Wi-Fi | Both radios (2.4 GHz and 5 GHz) off | [Network > WLAN](@network/wlan) |
| Management from the LAN | On: web interface (HTTP and HTTPS), command line over SSH and Telnet, and the maintenance access for Nexapp support. Turn the maintenance access off: see [Accounts and access](@introduction/accounts-and-access). | [Security > Access Control](@security/access-control) |
| Management from the internet side | Off: web interface, SSH and Telnet. The router answers ping. | [Security > Access Control](@security/access-control) |
| Web interface ports | HTTP `80`, HTTPS `443` | [System > Account](@system/account) |
| Minimum password length | 8 characters | [System > Account](@system/account) |
| Sending the log to a syslog server | Off | [System > Remote Log](@system/remote-log) |

## What a factory reset erases

A factory reset erases:

- every setting you made, including accounts and passwords;
- the uploaded certificates;
- the configuration saved on the router.

A reset with the reset button also removes the installed patches (listed under **Patch Operation** on [System > Files](@system/files)). The router then restarts with the factory settings above.

> [!CAUTION]
> A factory reset cannot be undone. Before you reset, export a backup of the configuration on [System > Files](@system/files). The backup does not hold uploaded certificates, so keep your own copies of the certificate files.

## Restore factory settings from the web interface

1. Sign in as an administrator.
2. Go to **System > Files**.
3. Under **Factory setting**, click **Load**.
4. Confirm. The router restores its factory settings and restarts.
5. Continue with [After a factory reset](#after-a-factory-reset).

## Restore factory settings with the reset button

Use the button when you cannot sign in, for example when the administrator password is lost.

1. Make sure the router is on and has finished starting.
2. Press the reset button and hold it for 5 seconds or longer.
3. Release the button. The router restores its factory settings and restarts.
4. Continue with [After a factory reset](#after-a-factory-reset).

To find the button, see [The router](@introduction/the-router#reset-button).

> [!NOTE]
> A short press, under 1 second, only restarts the router. Your settings are kept. A press between 1 and 5 seconds does nothing.

## After a factory reset

1. Set your computer to get its IP address automatically, and connect it to an Ethernet port.
2. Open `http://192.168.6.1` in a browser.
3. Sign in with `admin` and `admin`, then set a new administrator password. See [Signing in](@getting-started/signing-in).
4. Set up the router again, or import your backup on [System > Files](@system/files).

> [!NOTE]
> A firmware upgrade with the **Reset** box ticked also restores the factory settings. See [Files](@system/files).

## Related

- [Accounts and access](@introduction/accounts-and-access): the accounts and the ways to reach the router.
- [Forgotten password](@troubleshooting/forgotten-password): what to do when you cannot sign in.
- [Quick start](@getting-started/quick-start): set up the router after a reset.
