---
title: OpenVPN
description: Run one OpenVPN connection as a client, a server or a point-to-point link.
menu: VPN > OpenVPN
---

The router runs one OpenVPN connection. Most often it is a client of an OpenVPN server at a head
office or a data centre. It can also be the server, or one end of a point-to-point link with another
router. Most settings must match the other side exactly.

Upload the certificate and key files first, on [Certificate](@vpn/certificate).

## Status

| Item | What it shows |
|---|---|
| **OPENVPN Service** | A switch that turns the connection on (**Enabled**) or off (**Disabled**) at once. While the service is off, the settings and **Save** are greyed out. Turning it off keeps the settings. |
| **Status** | "UP connected to" and the other side, or "DOWN not connected". |
| **Local Virtual IP** | The router's address inside the tunnel, when it is up. |

## Settings

Some settings appear only for some work modes or authentication types; the table says when.

| Setting | What it does | Values |
|---|---|---|
| **Work Mode** | The router's role. **client**: the other side must be an OpenVPN server. **server**: the router is the server. **multi**: a one-to-one link, where the other side is not a server. | client, multi, server |
| **Dev** | The type of tunnel. **tun** carries IP traffic (layer 3). **tap** carries Ethernet frames (layer 2). Must match the other side. | tap, tun |
| **Protocol** | The transport. Must match the other side. | tcp, udp |
| **Destination IP or Domain** | The other side's address. Not shown in server mode. | IP address or domain name, up to 32 characters. Required in client mode. |
| **Port** | The port of the connection. Must match the other side. | 1–65535. Required. |
| **Compress** | Compresses the traffic. Must match the other side. | Enable, Disable |
| **nobind** | Uses a random local port instead of a fixed one. Usual for a client. | Enable, Disable |
| **Authentication** | How the router proves who it is. Client and server modes. **none**: no authentication. **auth**: a user name and password, with a cipher and digest. **ssl**: certificates, with a cipher and digest. Server mode accepts only **ssl**. | none, auth, ssl, text |
| **Username**, **Password** | The account, with **Authentication** auth. | Up to 32 characters each. |
| **Cipher** | The encryption. Client and server modes, with auth or ssl. | NONE, BF-CBC, DES-CBC, RC2-CBC, DES-EDE-CBC, DES-EDE3-CBC, DESX-CBC, RC2-40-CBC, CAST5-CBC, RC2-64-CBC, AES-128-CBC, AES-128-GCM, AES-192-CBC, AES-192-GCM, AES-256-CBC, AES-256-GCM, SEED-CBC |
| **Encrypt** | The message digest (HMAC) that protects each packet. Hidden with **Authentication** none or text. | NONE, MD5, SHA1, SHA224, SHA256, SHA384, SHA512 |
| **Keepalive** | Optional. Seconds between the checks that the other side is still there. | 1–65535 |
| **Secret** | Multi mode only. The static key file that both ends share: not a password, but the name of a file you uploaded on [Certificate](@vpn/certificate). See [The static key for multi mode](#the-static-key-for-multi-mode). Required. | Up to 32 characters. |
| **Local IP**, **Remote IP** | Multi mode only. This router's and the other side's addresses inside the tunnel. | IPv4 addresses, for example `10.8.0.1` and `10.8.0.2`. |
| **TLS mode** | Extra protection of the TLS handshake with a shared key. Must match the other side. Client and server modes. | none, auth, crypt |
| **TLS Private Key** | The password of the **Key** file, when the key is protected with one. Entered hidden. | Up to 32 characters. Empty: no password. |

### Certificate files

Each list offers **none** or one of the files uploaded on [Certificate](@vpn/certificate).

| Setting | The file |
|---|---|
| **Ca** | The certificate of the authority that signed the server's and clients' certificates. |
| **Cert** | This router's certificate. |
| **Key** | This router's private key. |
| **Tls** | The shared key for **TLS mode** auth or crypt. Not shown in multi mode. |
| **Pem** | The Diffie-Hellman parameters file of the server. Shown in server mode only. |

In server mode the router gives the clients addresses from `10.8.0.0/24`, for up to 100 clients.

### The static key for multi mode

In multi mode the two ends protect the tunnel with one shared OpenVPN static key instead of
certificates. **Secret** holds the name of that key file.

1. Get the static key file from the administrator of the other end, or create one with your OpenVPN
   software (its option to generate a static key). It is a text file that starts with
   `-----BEGIN OpenVPN Static key V1-----`. Both ends must use the same file.
2. Give the file a name that ends in `.key` and is made of letters, digits, `.`, `_` and `-`, for
   example `static.key`, and upload it on [Certificate](@vpn/certificate).
3. Enter the file's name in **Secret**.

> [!IMPORTANT]
> Ask Nexapp support how to enter the file name in **Secret** before you set up multi mode. The file name alone may not be found.

On the other end, use the same key without a key direction, and the same **Dev**, **Protocol**,
**Port** and **Compress** settings. Its local and remote tunnel addresses are this router's
**Remote IP** and **Local IP**.

## Buttons

- **Save**: applies the settings.
- **Refresh**: reloads the page and the status.

## Connect to an OpenVPN server with certificates

You need from the server's operator: the CA certificate, a client certificate and its key, the
server's address and port, and its Dev, Protocol, Cipher and TLS mode settings.

1. Go to **VPN > Certificate** and upload `ca.crt`, `client.crt` and `client.key`. See
   [Certificate](@vpn/certificate).
2. Go to **VPN > OpenVPN**. If the settings are greyed out, turn on the **OPENVPN Service**
   switch.
3. Set **Work Mode** to `client`.
4. Set **Dev** and **Protocol** as on the server, for example `tun` and `udp`.
5. Enter the server in **Destination IP or Domain** and its **Port**, for example `vpn.example.com`
   and `1194`.
6. Set **Compress** and **nobind** as the server's operator says.
7. Set **Authentication** to `ssl` and choose the server's **Cipher**, for example `AES-256-GCM`.
8. Set **Encrypt** and **TLS mode** as on the server. With TLS mode auth or crypt, choose the shared key
   file in **Tls**.
9. Choose `ca.crt` in **Ca**, `client.crt` in **Cert** and `client.key` in **Key**.
10. Click **Save**.
11. Click **Refresh** until **Status** shows UP.

> [!TIP]
> The certificate lists show files whose names contain `.crt` or `.key`. Give certificate files the
> ending `.crt` and key files the ending `.key` before you upload them.

## Related

- [Certificate](@vpn/certificate): upload the files.
- [Routing](@forward/routing): send traffic for the networks behind the server into the tunnel.
