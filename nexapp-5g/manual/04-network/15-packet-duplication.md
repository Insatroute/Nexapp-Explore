---
title: Packet Duplication
description: Send a copy of critical traffic, such as voice, over a second tunnel so that a loss on one path is not noticed.
menu: Network > Packet Duplication
---

Packet duplication sends selected traffic its normal way and a copy over a second path. If one path
loses a packet or fails, the copy still arrives. At the far end, the router passes the first copy of
each packet and drops the later one.

- Both paths must be route-based tunnels: GRE tunnels or route-based IPsec (VTI). Set them up in the
  [VPN chapter](@vpn) first. Copies skip NAT, so plain internet links cannot be used.
- The far end must de-duplicate: run this feature there with both tunnels listed under
  **De-duplication**. Without it the far end sees two copies of each packet, which voice (RTP)
  tolerates.
- Traffic cannot be selected by application. Use protocol, address, port or DSCP.
- One router can send copies and de-duplicate at the same time.

The status line at the top shows whether the feature is off, on but not yet set up, or active, with
the number of rules and de-duplication interfaces. A switch next to it turns the feature
**Enabled** or **Disabled**.

## Duplication Rules

Traffic that matches a rule is sent as usual, and a copy goes out over the **Copy via** tunnel. Rules are
checked from the top. **+ Add Rule** adds one; **Edit** and **Delete** change one. Use the arrows to
change the order.

| Setting | What it does | Values |
|---|---|---|
| **Name** | The rule's name. | Up to 31 letters, digits, `.`, `_` and `-`. Optional. |
| **Copy via** | The tunnel that carries the copy. The list shows each tunnel with its state. **Other...** lets you type a tunnel's name. | A tunnel from the list, or a name of 1–15 letters, digits, `.`, `_` or `-`. Required. |
| **Gateway** | The next router for the copy. | An IPv4 address. Optional; empty means the tunnel's peer. |
| **Protocol** | The traffic's protocol. | Any (default), TCP, UDP, TCP + UDP, ICMP. |
| **Source Address**, **Destination Address** | A host or network. For outgoing traffic the LAN device is the source. | For example `192.168.6.50` or `10.10.0.0/16`. Empty means any. |
| **Source Ports**, **Destination Ports** | Ports and ranges. Shown when **Protocol** is TCP, UDP or TCP + UDP. | For example `80,443,8000-8080`. Empty means any. |
| **DSCP** | Matches packets marked with this DSCP. | Any (default), a named marking such as ef (46), or Number (0-63) with a number you type. |
| **Order** | Lower numbers are checked first. | 1–99. A new rule gets the next free number. |
| **Rule** | Turns the rule on or off. The **On** column of the list does the same. | Enabled (default), Disabled. |

## De-duplication

On the receiving router, list **both** tunnels of the pair, so that a copy arriving on one is matched
against the other. Packets that arrive on them are compared: the first copy passes and a later copy of
the same packet is dropped.

| Setting | What it does | Values |
|---|---|---|
| **Interface** | A tunnel that carries copies. Click **Add**. | A tunnel name. |
| **Window** | How late a copy may arrive and still be recognised as a duplicate. Set it above the delay difference between the two paths. Click **Save** next to it to apply it. | 50–5000 ms. Default 500. |

If only one interface is listed, nothing can be compared: add the other tunnel of the pair.

## Live Statistics

Refreshes every 5 seconds. **Sending side**: the copies sent per rule, and whether each path is up.
**Receiving side**: per interface, the first copies (that path won), late copies dropped, packets that
arrived only there (lost on the other path), and the average and maximum lag of late copies. A
**Queue warning** means packets were lost before they could be compared: the load may be too high for
the window.

**Remove Duplication** deletes all rules and de-duplication interfaces and stops the feature.

## Protect voice calls between two sites

You need two tunnels between the sites, for example one over 5G and one over an Ethernet line.

On each router:

1. Go to **Network > Packet Duplication** and set it to **Enabled**.
2. On **Duplication Rules**, click **+ Add Rule**.
3. Enter **Name** `voice`, set **Copy via** to the second tunnel, and set **DSCP** to **ef (46)** (the
   usual marking for voice), or **Protocol** **UDP** with the **Destination Ports** of your voice
   system.
4. Save the rule.
5. On **De-duplication**, add both tunnels, one after the other, and leave **Window** at `500`.

Watch **Live Statistics**: **Arrived only here** counts the packets that the copy saved.

## Related

- [Tunnel](@vpn/tunnel): GRE tunnels.
- [QoS](@network/qos): give voice priority on each link.
