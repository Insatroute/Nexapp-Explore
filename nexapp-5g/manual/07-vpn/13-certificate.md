---
title: Certificate
description: Upload the certificate and key files that OpenVPN uses.
menu: VPN > Certificate
---

This page keeps the certificate and key files for [OpenVPN](@vpn/openvpn): the CA certificate, the
router's own certificate and its private key, a TLS key, and the static key for multi mode. Files
uploaded here appear in the certificate lists of the OpenVPN page; the static key is entered in
**Secret** instead (see [OpenVPN](@vpn/openvpn#the-static-key-for-multi-mode)).

Certificates for the SSTP server, and for other services of the router, are kept on
[Certificates](@system/certificates) instead.

## Upload rules

- Up to 10 files.
- Each file must be smaller than 1 MB.
- The file name must end in `.crt`, `.key` or `.pem`.
- The file name may use letters, digits, `.`, `_` and `-`, must not start with `.`, and is at most
  31 characters long. A file with another name is not stored.
- A file with the name of a stored file replaces it.

> [!TIP]
> The OpenVPN lists show files whose names contain `.crt` or `.key`. Name certificates `*.crt` and
> keys `*.key`, for example `ca.crt`, `client.crt` and `client.key`.

## The file list

| Column | What it shows |
|---|---|
| **Cert Name** | The file name. |
| **Common Name** | The name the certificate was issued to. |
| **Organization** | The organization in the certificate. |
| **Invalid Time** | The date the certificate expires. |
| **Operation** | **Del** deletes the file. The router asks you to confirm. |

**Patch Operation**, **Delete** removes all the files at once, after the question "Are you sure to
clear the files".

## Upload the files for an OpenVPN client

1. Go to **VPN > Certificate**.
2. Next to **Certificate**, click **Choose file** and select `ca.crt`. Click **Import**.
3. Do the same for `client.crt` and `client.key`.
4. Check that the three files are in the list, and that the **Invalid Time** of each certificate is
   in the future.
5. Go to [OpenVPN](@vpn/openvpn) and choose the files in **Ca**, **Cert** and **Key**.

> [!WARNING]
> A private key gives access to your VPN. Upload it only to this router, and delete it here when you
> no longer need it.

## Related

- [OpenVPN](@vpn/openvpn): use the files.
- [Certificates](@system/certificates): certificates for the SSTP server and other services.
