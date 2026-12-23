---
title: The command line
description: Opening the command line, its sign-in, modes and saving, viewing the configuration, SSH or Telnet, and checking a client.
---

## How do I open the command line?

Click **NXP-CLI** at the top of any page of the web interface and press Enter. You can also connect over SSH (port 22) or Telnet (port 23). At the factory, both are allowed from the LAN and blocked from the internet side. All three ways use the same accounts as the web interface. See [Opening the command line](@command-line/opening-the-command-line).

## Why does the console ask me to sign in?

An administrator is signed in to the **NXP-CLI Console** straight away. Other accounts, such as a guest account, are asked for **Username** and **Password**. See [Opening the command line](@command-line/opening-the-command-line#open-it-in-the-web-interface).

## Why is a command not accepted?

Most commands work only in one mode, and the prompt shows which mode you are in. Type `enable` to go from `IRX100-5G>` to privileged mode, `IRX100-5G#`, then `configure terminal` to change settings. Type `?` to list the words that can come next, or `list` to list every command of the current mode. See [Modes and saving](@command-line/modes-and-saving).

## Do I need to save changes made on the command line?

Yes. Commands change the running configuration only. Type `write` in privileged mode before the router restarts, or your changes are lost; the router answers with a line that starts with `Configuration saved`. Changes made in the web interface are saved by themselves. See [Modes and saving](@command-line/modes-and-saving#save-your-changes) and [Run commands and save them](@flows/run-commands-and-save-them).

## How do I see the router's configuration?

`show running-config` shows the configuration the router uses now. `show startup-config` shows the saved configuration, which the router loads when it starts. To see one block of it, add the block's name, for example `show running-config service ntp`. See [Modes and saving](@command-line/modes-and-saving#look-at-the-configuration).

## What can I do only on the command line?

A few settings have no web page, for example setting the date and time by hand when the router cannot reach a time server. An administrator can also set a new password for another account without knowing its old password. See [Examples](@command-line/examples).

## Why are my SSH sign-ins refused?

After several wrong passwords in a row, the router refuses SSH and Telnet sign-ins for a while. Wait, then try again with the right password. Check also on **Security > Access Control** that **SSH(CLI)** is **On** for the side you connect from. See [Opening the command line](@command-line/opening-the-command-line).

## Should I use SSH or Telnet?

Use SSH: it is encrypted. Telnet sends everything, passwords included, unencrypted, so use it only on a network you trust. Turn **TELNET** off on **Security > Access Control** if you do not need it. See [Access Control](@security/access-control).

## How do I check why one client has no internet?

In privileged mode, type `diagnose user` followed by the client's IP address or MAC address. The router walks the client's path one step at a time and shows the result of each step; the last line says where it fails, or `No failure found on the router side.` The **Diagnose** button on **Status > User Sessions** runs the same kind of check. See [Diagnostics](@command-line/diagnostics).
