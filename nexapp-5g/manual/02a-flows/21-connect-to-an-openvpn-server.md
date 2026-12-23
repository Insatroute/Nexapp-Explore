---
title: Connect to an OpenVPN server
description: Make the router a client of an OpenVPN server, for example at a head office, with certificates.
menu: VPN > Certificate; VPN > OpenVPN
who: Administrators.
---

Connect the router as a client to an OpenVPN server, using the certificate files the server's operator gives you. Most settings must match the server exactly.

## Who can do it

Administrators. Guest accounts can open the pages but cannot save.

## Before you start

Get these from the server's operator:

- the CA certificate, a client certificate and its key, for example `ca.crt`, `client.crt` and `client.key`, and the TLS key file if the server uses one;
- the server's address and port, for example `vpn.example.com` and `1194`;
- the server's **Dev**, **Protocol**, **Cipher**, **Encrypt**, **TLS mode** and **Compress** settings, and whether to use **nobind**.

Name certificate files `*.crt` and key files `*.key`: the OpenVPN lists show only files whose names contain `.crt` or `.key`. The router holds up to 10 files, each smaller than 1 MB. A file name may use letters, digits, `.`, `_` and `-`, must not start with `.`, and is at most 31 characters long.

## Steps

1. Go to **VPN > Certificate**.
2. Next to **Certificate**, click **Choose file**, select `ca.crt` and click **Import**. Do the same for `client.crt`, `client.key` and the TLS key file, if you have one.
3. Check that the files are in the list, and that the **Invalid Time** of each certificate is in the future.
4. Go to **VPN > OpenVPN**. If the settings are greyed out, turn on the **OPENVPN Service** switch.
5. Set **Work Mode** to `client`.
6. Set **Dev** and **Protocol** as on the server, for example `tun` and `udp`.
7. Enter the server in **Destination IP or Domain** and its **Port**, for example `vpn.example.com` and `1194`.
8. Set **Compress** and **nobind** as the server's operator says.
9. Set **Authentication** to `ssl` and choose the server's **Cipher**, for example `AES-256-GCM`.
10. Set **Encrypt** and **TLS mode** as on the server. With **TLS mode** auth or crypt, choose the TLS key file in **Tls**.
11. Choose `ca.crt` in **Ca**, `client.crt` in **Cert** and `client.key` in **Key**. If the key file is protected with a password, enter it in **TLS Private Key**.
12. Click **Save**.
13. Click **Refresh** until **Status** shows UP.

## What you see after

- **Success:** **Status** shows UP and "connected to", followed by the other side.
- **Local Virtual IP** shows the router's address inside the tunnel.
- To send traffic for the networks behind the server into the tunnel, add routes on [Routing](@forward/routing).

## Common errors

- **Error:** “The file suffix must be .crt or .key or .pem” (on **VPN > Certificate**): rename the file before you upload it.
- **Error:** “The size of uploading file is beyond the limit size” (on **VPN > Certificate**): the file is 1 MB or larger.
- **Error:** “The total number of rules is limited” (on **VPN > Certificate**): the router already holds 10 files. Delete one you no longer need.
- **Error:** “Destination IP or Domain can not be empty.”: enter the server's address or domain name.
- **Error:** “Port can not be empty.”: enter the server's port.
- A file is missing from the **Ca**, **Cert** or **Key** list: its name does not contain `.crt` or `.key`. Rename it and upload it again.
- **Status** stays "DOWN not connected": check that **Dev**, **Protocol**, **Port**, **Cipher**, **Encrypt**, **TLS mode** and **Compress** match the server, that the right files are chosen, and that the certificates have not expired. Check that the router reaches the server with **Ping** on **System > Network Test**.

## Reference

See [OpenVPN](@vpn/openvpn) for every setting, and [Certificate](@vpn/certificate) for the upload rules.
