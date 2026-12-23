---
title: Opening the command line
description: Open the router's command line from the web interface, or over SSH or Telnet.
---

There are three ways in. All of them use the same accounts as the web interface: see [Account](@system/account).

| Way in | Where | Notes |
|---|---|---|
| **NXP-CLI** | The button at the top of every page of the web interface. | Nothing to install. |
| SSH | Port 22. | Encrypted. Use any SSH client. |
| Telnet | Port 23. | Not encrypted: use it only on a network you trust. |

At the factory, SSH and Telnet to the command line are allowed from the LAN and blocked from the internet side. Change this with **SSH(CLI)** and **TELNET** on [Access Control](@security/access-control).

## Open it in the web interface

1. Sign in to the web interface.
2. Click **NXP-CLI** at the top of the page. The **NXP-CLI Console** panel opens over the page.
3. Press Enter to start. An administrator is signed in straight away; other accounts are asked for **Username** and **Password**.

The panel stays open while you move between pages or reload them, and the session goes on. Click **–** to make it smaller, and **×** or press Esc to close it. The next time you open it, a new session starts.

## Open it over SSH

1. Check that your computer can reach the router, for example with `ping 192.168.6.1`.
2. Connect with an SSH client to the router's address, port 22. From a terminal:

   ```
   ssh admin@192.168.6.1
   ```

3. Enter the account's password.

## Open it over Telnet

1. Connect with a Telnet client to the router's address, port 23:

   ```
   telnet 192.168.6.1
   ```

2. Enter the user name and password.

## What you see

If a login banner is set, it appears first: see [Login Banner](@system/login-banner). After sign-in, the prompt shows the router's host name, `IRX100-5G` at the factory:

```
IRX100-5G>
```

An administrator in the **NXP-CLI** console starts one step further, in privileged mode, with the prompt `IRX100-5G#`. Skip `enable` in the examples there. See [Modes and saving](@command-line/modes-and-saving).

If the account still has the factory password, the command line warns you. Change it: see [Account](@system/account).

> [!NOTE]
> After several wrong passwords in a row, the router refuses SSH and Telnet sign-ins for a while. Wait, then try again with the right password.

## Typing help

| Key | What it does |
|---|---|
| `?` | Lists the words that can come next. |
| Tab | Completes a command. |

The command line keeps a history of your commands: `show history` lists them. Passwords you type are hidden.

## Related

- [Modes and saving](@command-line/modes-and-saving): the next step after you sign in.
