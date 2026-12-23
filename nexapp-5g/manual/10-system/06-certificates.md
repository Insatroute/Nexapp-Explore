---
title: Certificates
description: Store the certificates that other features use, such as the LDAP CA certificate and the 802.1X server certificate.
menu: System > Certificates
---

Upload certificates here once, then choose them on the pages that use them:

- a **CA certificate**, to trust a server, for example an LDAP directory ([LDAP](@applications/ldap));
- a **server certificate** with its private key, for example for 802.1X port login ([NAC Policies](@applications/nac-policies));
- a **CA certificate** for 802.1X clients that log in with their own certificates (EAP-TLS), and **client certificates** with their private keys.

Certificates for VPNs are kept separately on [VPN > Certificate](@vpn/certificate).

## Upload a certificate

| Setting | What it does | Values |
|---|---|---|
| **Type** | What the certificate is for. | CA certificate, Server certificate, Client certificate |
| **Name** | The name the other pages show. | 1–20 characters: letters, digits, `_` and `-` |
| **Certificate file** | The certificate. | PEM, DER or PKCS#12 (`.p12`, `.pfx`). At most 64 KB. |
| **Private key file** | Server and client certificates only: the matching private key. Not needed when the certificate file is a PKCS#12 bundle or already holds the key. | PEM or DER |
| **Password** | Opens a PKCS#12 bundle or an encrypted private key. It is not stored. | — |

Click **Upload**. A server or client certificate is accepted only when its private key matches it. An upload with the same type and name as a stored certificate is refused: delete the old one first.

## Stored certificates

| Column | What it shows |
|---|---|
| **Name** | The name and type, and **in use** with the setting that uses it. |
| **Subject / Issuer** | Who the certificate is for and who issued it. |
| **Serial / SHA-256 fingerprint** | Numbers to check the certificate against your copy. |
| **Valid from / to** | The validity dates, marked **valid**, **expired**, **not valid yet**, or **expires in N days** in the last 30 days. |
| **Key** | Key type and size, whether it is a CA (yes or no), **private key stored** or **private key missing**, and the number of chain certificates. |

Each row has two buttons:

- **Download (PEM)** saves the certificate. Private keys stay on the router and can never be downloaded.
- **Delete** removes the certificate. It is not available while a setting uses the certificate: change that setting first.

The router stores up to 32 certificates.

## Add the CA certificate of your LDAP server

1. Get the CA certificate that issued your LDAP server's certificate, as a PEM or DER file.
2. Go to **System > Certificates**.
3. Set **Type** to **CA certificate** and enter a **Name**, for example `corp-ca`.
4. Choose the file in **Certificate file**.
5. Click **Upload**.
6. Check that the certificate appears under **Stored certificates** and shows **valid**.
7. On [LDAP](@applications/ldap), choose it for the server certificate check.

## Add a server certificate with its key

1. Go to **System > Certificates**.
2. Set **Type** to **Server certificate** and enter a **Name**.
3. Choose the certificate in **Certificate file**.
4. If the key is a separate file, choose it in **Private key file**.
5. If the file or the key is protected, enter its **Password**.
6. Click **Upload**.
7. Check that the row shows **private key stored**.

> [!IMPORTANT]
> Certificates are not included in the configuration backup, and a factory reset erases them. Keep your own copies of the certificate and key files, so that you can upload them again after a reset or on a replacement router.

## Related

- [Files](@system/files): backups and factory reset.
- [Clock](@system/clock): certificate checks need the router's date to be right.
