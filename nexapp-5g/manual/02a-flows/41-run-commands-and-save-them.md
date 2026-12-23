---
title: Run commands and save them (command line)
description: Open the router's command line, make a change and save it so that it stays after a restart.
menu: Security > Access Control
who: Administrators.
---

On the command line, a change applies as soon as you type it, but it changes only the configuration the router is running now. Save it with `write`, or the change is lost when the router restarts. This flow turns off Telnet from the LAN as an example.

## Who can do it

Administrators. With the **NXP-CLI** button, an administrator is signed in straight away; other accounts are asked for a user name and password.

## Before you start

- A way in: the **NXP-CLI** button at the top of every page of the web interface (nothing to install), or an SSH client on port 22. At the factory, SSH and Telnet to the command line are allowed from the LAN and blocked from the internet side.
- Typing help: `?` lists the words that can come next, and Tab completes a command.
- Changes you make in the web interface are saved by themselves. Only command-line changes need `write`.

## Steps

1. Sign in to the web interface, click **NXP-CLI** at the top of the page, and press Enter.
2. Check the prompt. An administrator starts in privileged mode, `IRX100-5G#`. If the prompt is `IRX100-5G>` (over SSH, for example), type `enable` to get to `IRX100-5G#`.
3. Type `show running-config` to look at the configuration the router is using now.
4. Type `configure terminal`. The prompt changes to `IRX100-5G(config)#`.
5. Type `service remote-access` to open the block of the management services.
6. Type `local telnet off`.
7. Type `end` to go back to privileged mode.
8. Type `write` to save.

The whole session:

```
IRX100-5G> enable
IRX100-5G# configure terminal
IRX100-5G(config)# service remote-access
IRX100-5G(config-remote-access)# local telnet off
IRX100-5G(config-remote-access)# end
IRX100-5G# write
Configuration saved to ...
```

## What you see after

- **Success:** after `write`, the router answers with a line that starts with `Configuration saved`.
- `show running-config` shows the `service remote-access` block with the line `local telnet off`.
- On **Security > Access Control**, **TELNET** under **Local Access Control** shows **Off**.

## Common errors

- **Error:** `% Unknown command.`: the command does not exist in this mode. Check the prompt: `configure terminal` works only in privileged mode (`#`), and the commands of a block such as `service remote-access` only inside that block. Type `?` to see what you can type here.
- **Error:** `% Command incomplete.`: the command needs more words. Type the command followed by `?`.
- **Error:** `% Ambiguous command.`: what you typed matches more than one command. Type more letters, or press Tab.
- The change is gone after a restart: it was not saved. Make it again and type `write`.
- **Warning:** a message that the account still has the factory password: change it. See [Change your password](@flows/change-your-password).
- After several wrong passwords over SSH, the router refuses the sign-in for a while, with a message that starts `% Authentication faild more than`. Wait, then try again with the right password.

## Reference

See [Opening the command line](@command-line/opening-the-command-line), [Modes and saving](@command-line/modes-and-saving), [Show commands](@command-line/show-commands) and [Examples](@command-line/examples).
