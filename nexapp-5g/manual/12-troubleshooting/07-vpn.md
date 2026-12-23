---
title: VPN
description: Messages on the VPN pages, and what to check when a tunnel or a VPN connection does not come up.
---

Full details: [IPSec](@vpn/ipsec), [WireGuard](@vpn/wireguard), [OpenVPN](@vpn/openvpn), [VPDN](@vpn/vpdn), [L2TP server](@vpn/l2tp-server), [PPTP server](@vpn/pptp-server), [Certificate](@vpn/certificate), [EoGRE](@vpn/eogre), [SD-WAN Fabric](@vpn/sd-wan-fabric).

A tunnel needs both ends to agree. Most tunnels that stay down have one setting that differs between the two ends, or an address that one end cannot reach.

### IPsec

| Message or symptom | What it means | What to do |
|---|---|---|
| **Status** shows **Disconnected** and **IKE** shows DOWN | The two ends did not agree on Phase 1, or the other end cannot be reached. | Check that both ends use the same key, IKE version, algorithms and Diffie-Hellman groups, and that **Remote IP address or domain** is the other end's public address. Check that the **WAN interface** is the link with that public address. |
| **IKE** shows UP but **Child SAs** shows fewer than the total, for example `1 / 2` | Some local/remote network pairs are not agreed. | Check the networks on both ends. They must be mirrored: the local networks of one end are the remote networks of the other. |
| A network turns red when you add it, and the page shows another network | The network has host bits set. | Use the network the page shows, for example `10.1.0.0/24` instead of `10.1.0.5/24`. |
| The page refuses the **Tunnel name** | The name is longer than 12 characters, has other characters than letters, digits, `_` and `-`, or is already used by a tunnel, a Phase 1 or a Phase 2. | Choose another name. |
| The page refuses a group of networks | A group needs both local and remote networks, or neither. A local network cannot be `0.0.0.0/0`. | Complete the group, or remove it with its bin. |
| The page says that Tunnel mode needs local and remote networks | Phase 2 **Mode** Tunnel needs at least one local and one remote network in step 1, and a route-based tunnel needs **Mode** Tunnel. | Add the networks in step 1. |
| The **Tunnel interface number** is refused | Another route-based tunnel uses this number. | Choose a free number from 1 to 64. |
| On **Add tunnel**, the page says which part was not accepted | The router refused one part of a new tunnel, and saved nothing. | Go back to that step, correct it and click **Add tunnel** again. |
| When you edit a tunnel, the page says its Phase 1 or Phase 2 is also used by another tunnel | Your changes apply to that tunnel too. | Make the change only if it suits both tunnels. |

### WireGuard

| Message or symptom | What it means | What to do |
|---|---|---|
| "Listen port must be 1-65535." | **Listen Port** is out of range. | Enter 1 to 65535, or leave it empty for a random port. |
| "Interface address must be A.B.C.D/M." | **Interface Address** has no mask, or is not an address. | Enter it like `10.9.0.1/24`. |
| "The private key must be 44 base64 characters ending with =." | The key you typed is not a WireGuard key. | Leave **Private Key** empty to keep the current key, or paste a complete key. |
| An alert names a peer and the part that is wrong, for example its allowed IPs | A peer row has a value that cannot be used. **Public Key** and **Allowed IPs** are required. | Correct that row: a 44-character key, up to 16 networks `A.B.C.D/M` separated by commas, **Endpoint** as `HOST:PORT`, **Keepalive (s)** 0 to 65535. |
| "A peer field has a character that is not allowed." | A peer field holds a space or a symbol that keys and addresses never contain. | Copy the value again, without spaces. |
| "Generate a new private key? Remote peers must be updated with the new public key." | **Generate Key Pair** asks before it replaces the key. | Click **OK** only if you will give every peer the new **Public Key**. |
| The **Status** box shows **no handshake yet** for a peer | The peer has not connected. | Check that each side has the other's public key, that the side with an **Endpoint** can reach the other's **Listen Port**, and set **Keepalive (s)**, for example `25`, on a side behind NAT. |
| The **Status** box shows **not running or has no peers**, or **disabled** | WireGuard is off, or no peer is set. | Turn **WireGuard Service** on, add the peers and click **Save**. |
| All the WireGuard settings are gone | Turning **WireGuard Service** off and clicking **Save** deletes the key pair, the port, the address and every peer. | Set WireGuard up again, and give every peer the new public key. |

### OpenVPN

| Message or symptom | What it means | What to do |
|---|---|---|
| The settings and **Save** are greyed out | **OPENVPN Service** is off. | Turn it on first, then change the settings. |
| "Openvpn server just support 'ssl' mode now." | In server mode, **Authentication** must be ssl. | Set **Authentication** to **ssl**. |
| "Destination IP or Domain can not be empty." / "Port can not be empty." | In client mode, the server's address and the port are required. | Enter them. |
| **Status** shows **DOWN not connected** | The connection is not up. | Check that **Work Mode**, **Dev**, **Protocol**, **Port**, **Compress**, **Cipher**, **Encrypt** and **TLS mode** match the other side, and that the right **Ca**, **Cert** and **Key** files are chosen. |
| In multi mode, **Status** stays **DOWN not connected** | **Secret** must name the static key file that both ends share. A password does not work. | Upload the key file on [Certificate](@vpn/certificate), enter its name in **Secret**, and check that the other end uses the same key without a key direction. If it still does not connect, ask Nexapp support how to write the file name. See [OpenVPN](@vpn/openvpn#the-static-key-for-multi-mode). |
| A certificate file is missing from the **Ca**, **Cert** or **Key** list | The lists show files whose names contain `.crt` or `.key`. | Name certificates `*.crt` and keys `*.key`, and upload them again on [Certificate](@vpn/certificate). |

### VPDN, L2TP and PPTP

| Message or symptom | What it means | What to do |
|---|---|---|
| "Interface Name can not be empty." | A VPDN connection needs a name. | Enter up to 8 letters and digits. |
| "The total number of rules is limited" | VPDN holds 10 connections of each protocol. | Delete a connection you no longer use. |
| A connection you had is replaced | A new connection with the name of an existing one replaces it. | Use a name that does not exist yet. |
| **Status** shows DOWN | The connection is not up. | Check **Server IP or Domain**, the user name and password, and that the connection's switch shows **Enabled**. Click **Refresh** until **Status** shows UP. |
| "Pptp server is running" on [L2TP server](@vpn/l2tp-server) | The L2TP and PPTP servers cannot run at the same time. | Turn the PPTP server off first. |
| "L2tp server is running" on [PPTP server](@vpn/pptp-server) | As above. | Turn the L2TP server off first. |
| A remote client cannot connect to the [L2TP server](@vpn/l2tp-server) | The client may be set to L2TP/IPsec or have a pre-shared key. The router's L2TP server uses L2TP without IPsec. | Set the client to L2TP without IPsec, with the **Username** and **Password** from the page. A client that offers L2TP only with IPsec cannot connect: use the [SSTP Server](@vpn/sstp-server) for it instead. |

### Certificate files for OpenVPN

| Message or symptom | What it means | What to do |
|---|---|---|
| "The file suffix must be .crt or .key or .pem" | The file name has another ending. | Rename the file, for example `ca.crt` or `client.key`. |
| "The size of uploading file is beyond the limit size" | The file is 1 MB or larger. | Check that you chose the right file. |
| "The total number of rules is limited" | The page holds 10 files. | Delete a file you no longer use. |
| "Are you sure to clear the files" | **Delete** under **Patch Operation** removes all the files at once. | Click **OK** only if no tunnel needs them. |

### EoGRE and SD-WAN Fabric

| Message or symptom | What it means | What to do |
|---|---|---|
| "Interface name must be 1-10 characters: letters, digits, - or _, starting with a letter or digit." | The EoGRE tunnel name is not valid. | Choose a name that follows the rule. |
| "Invalid input, not permitted, or the tunnel limit (10) is reached." | A value is wrong, **Remote Address** is the same as **Local Address**, or 10 EoGRE tunnels exist. | Check the addresses, or delete a tunnel. |
| "At most 10 VLANs can be permitted." | An EoGRE tunnel carries up to 10 VLANs. | Untick some VLANs. |
| **SD-WAN Service** shows Not installed | The router does not have the SD-WAN software yet. Once SD-WAN Fabric is enabled, it downloads it from the Nexapp controller and tries again every 5 minutes. | Check that the router has internet access, and wait. |
| **SD-WAN Service** shows Stopped | SD-WAN Fabric does not start while [Load Balance](@network/load-balance) is in use. | Turn load balancing off. |

### A tunnel does not come up

1. Check that both ends reach the internet: see [No internet](@troubleshooting/no-internet).
2. From the router, ping the other end's public address on [Network Test](@system/network-test).
3. Compare the settings of the two ends, one by one: key, versions, algorithms, groups, ports and networks.
4. Check the router's clock on [Clock](@system/clock) when the tunnel uses certificates: an expired or not-yet-valid certificate depends on the date.
5. Read the system log on [Local Log](@system/local-log) at the time you tried.
6. If it still fails, see [Getting help](@troubleshooting/getting-help).
