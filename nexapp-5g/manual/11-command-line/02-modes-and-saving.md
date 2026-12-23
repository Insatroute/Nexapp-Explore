---
title: Modes and saving
description: Move between the command line's modes, look at the configuration and save your changes.
---

The command line has levels, called modes. The prompt shows which mode you are in.

## Modes

| Prompt | Mode | How to get there |
|---|---|---|
| `IRX100-5G>` | User mode: the mode you start in over SSH and Telnet. | Sign in. |
| `IRX100-5G#` | Privileged mode. The commands in this chapter are typed here unless a page says otherwise. An administrator in the **NXP-CLI** console starts here. | Type `enable` in user mode. |
| `IRX100-5G(config)#` | Configuration mode. | Type `configure terminal` in privileged mode. |
| `IRX100-5G(config-ntp)#` | A settings block, here the clock's. | Type `service` and the block's name in configuration mode, for example `service ntp`. |

| Command | What it does |
|---|---|
| `enable` | User mode to privileged mode. |
| `disable` | Privileged mode back to user mode. |
| `configure terminal` | Privileged mode to configuration mode. |
| `service NAME` | Opens a settings block, for example `service ntp` (the clock) or `service webadmin` (accounts). |
| `exit` | Goes up one mode. |
| `end` | Goes straight back to privileged mode. |
| `list` | Lists all the commands of the current mode. |

## Look at the configuration

| Command | What it shows |
|---|---|
| `show running-config` | The configuration the router is using now. |
| `show running-config service ntp` | One block of it. Several blocks can be shown this way, for example `service syslog` or `service webadmin`: type `show running-config service ?` to see which. |
| `show startup-config` | The saved configuration: what the router loads when it starts. |
| `write terminal` | The running configuration, like `show running-config`. |

## Save your changes

Commands change the running configuration. Save it before the router restarts, or your changes are lost. In privileged mode, type any one of:

```
write
write memory
write file
copy running-config startup-config
```

The router answers with a line that starts with `Configuration saved`.

> [!NOTE]
> Changes made in the web interface are saved by themselves. Only command-line changes need `write`.

## A complete session

```
IRX100-5G> enable
IRX100-5G# configure terminal
IRX100-5G(config)# service ntp
IRX100-5G(config-ntp)# end
IRX100-5G# show running-config service ntp
IRX100-5G# write
Configuration saved to ...
```

## Related

- [Show commands](@command-line/show-commands): check the router's state.
- [Examples](@command-line/examples): two complete changes.
