---
title: Cannot reach the router
description: What to check when the web interface does not open, or opens but will not let you sign in.
---

Full details: [Connecting the router](@getting-started/connecting-the-router), [Signing in](@getting-started/signing-in), [Access Control](@security/access-control), [Account](@system/account), [Files](@system/files#with-the-reset-button), [Opening the command line](@command-line/opening-the-command-line).

At the factory the router's address is `192.168.6.1`, and the web interface opens at `http://192.168.6.1` from a computer on the LAN. Wi-Fi is off at the factory, so start with a cable.

### The web interface does not open

| Message or symptom | What it means | What to do |
|---|---|---|
| The browser cannot open `http://192.168.6.1` | The computer is not on the router's LAN, or has no address in it. | Work through **Check the cable and the computer's address** below. |
| The computer gets an address in another network, not `192.168.6.x` | The router's LAN address has been changed. | Open the **Default Gateway** address that `ipconfig` shows: it is usually the router's new address. |
| `http://` fails, or the page opened before on another port | The web ports may have been changed on [Account](@system/account). | Try `https://192.168.6.1`. Add the port to the address, for example `http://192.168.6.1:8080`. |
| The page stops answering just after you changed the LAN address, imported a backup or upgraded the firmware | The router is restarting, or now has a new address. | Wait until the router has restarted, then try again. After a LAN address change, renew the computer's address and open the new address. |
| The page opens from the LAN but not from the internet side | At the factory, the web interface, SSH and Telnet are blocked from the internet side. | Turn on only what you need under **Remote Access Control** on [Access Control](@security/access-control), preferably **WEB (HTTPS)**, or reach the router over a VPN. |
| The page no longer opens from the LAN after you saved [Access Control](@security/access-control) | **WEB (HTTP)** and **WEB (HTTPS)** were turned off under **Local Access Control**. The page warns when every local service is turned off, but **Save** still applies the settings. | If **SSH(CLI)** or **TELNET** is still on, follow **Turn the web interface back on from the command line** below. Otherwise reset the router. |
| The page no longer opens after you switched the **INPUT Filter** table of [IP Filter](@security/ip-filter) or [MAC Filter](@security/mac-filter) to **White List** | No Accept rule matches your computer, so the router drops all its traffic to the router, the command line included. | Use a computer that an Accept rule matches. For an IP Filter rule, you can give your computer the address the rule accepts, for example a fixed `192.168.6.10`. For a MAC Filter rule, use the listed computer, with the same network adapter. Then switch the table back to **Black List**, or add the missing Accept rule. If no computer is accepted, reset the router. |

### The sign-in page opens but sign-in fails

| Message or symptom | What it means | What to do |
|---|---|---|
| "Invalid user name or password." | The user name or the password is wrong, or the account does not exist on the server you ticked. | Check the user name, the password and Caps Lock. At the factory the sign-in is `admin` / `admin`. If the password is lost, see [Signing in and passwords](@troubleshooting/forgotten-password). |
| "The authentication server did not answer. Try again, or sign in without RADIUS, TACACS+ or LDAP." | You ticked **Radius authentication**, **TACACS+ authentication** or **LDAP authentication**, and that server did not reply. | Untick the box and sign in with an account stored on the router. Then check the server on [AAA](@applications/aaa) or [LDAP](@applications/ldap). |
| You are signed out while you work | Up to 3 browsers can be signed in at the same time. A fourth sign-in ends the oldest session. | Sign in again. See [Signing out and sessions](@getting-started/signing-out-and-sessions). |

### Check the cable and the computer's address

1. Plug the computer into a LAN port of the router with an Ethernet cable. See [Connecting the router](@getting-started/connecting-the-router).
2. Set the computer's network adapter to get its address automatically (DHCP). The router hands out addresses on the LAN.
3. Check the address the computer received. On Windows, open a Command Prompt and type `ipconfig`. It should be in `192.168.6.x`, with **Default Gateway** `192.168.6.1`.
4. If you prefer a fixed address, use these settings:

   | Setting | Value |
   |---|---|
   | IP address | A free address from `192.168.6.2` to `192.168.6.254`, for example `192.168.6.10` |
   | Subnet mask | `255.255.255.0` |
   | Default gateway | `192.168.6.1` |
   | DNS server | `192.168.6.1` |

5. Type `ping 192.168.6.1`. Replies mean the computer reaches the router.
6. Type the whole address in the browser: `http://192.168.6.1`. If that fails, try `https://192.168.6.1`, another browser, or a private window.

### Turn the web interface back on from the command line

Use this when **WEB (HTTP)** and **WEB (HTTPS)** were turned off under **Local Access Control** and **SSH(CLI)** or **TELNET** is still on.

1. Open the command line over SSH or Telnet: see [Opening the command line](@command-line/opening-the-command-line).
2. Type these commands:

   ```
   enable
   configure terminal
   service remote-access
   local web on
   local https on
   end
   write
   ```

3. Open `http://192.168.6.1` again.

### Reset the router when no way in is left

1. Reset the router with the reset button: see [Files](@system/files#with-the-reset-button). This erases all settings.
2. Sign in at `http://192.168.6.1` as `admin` / `admin` and set a new password.
3. Import a backup that you exported **before** the change, or set the router up again. A backup exported after the change locks you out again.

### Still no answer

- Check that the router is powered on.
- Try another LAN port and another cable.
- Restart the router by removing and restoring its power, wait for it to start, and try again.
- If nothing works, reset the router with the reset button as above, then see [Getting help](@troubleshooting/getting-help).
