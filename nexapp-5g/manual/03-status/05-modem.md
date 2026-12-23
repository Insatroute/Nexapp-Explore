---
title: Modem
description: Check the SIM card, the operator, the data connection, the signal and the cellular bands in use.
menu: Status > Modem; Status > Modem2
---

This page shows the state of the cellular modem: the SIM card, the connection to the operator, the data link, the cell and the radio bands in use. Use it to check that the router is online over 5G or 4G, and how good the signal is.

**Status > Modem2** shows the same information for a second cellular modem, on routers that have one. Both pages have the same layout.

## SIM card

| Field | What it shows |
|---|---|
| **SIM card slot in use** | **SIM 1** or **SIM 2**: the slot the modem uses now. |
| **SIM card state** | **Inserted** or **Not inserted**. |
| **Provider** | The SIM card's operator. |
| **Phone number** | The SIM's phone number, when the SIM provides it. |
| **SIM ICCID** | The SIM card's serial number. |
| **SIM IMSI** | The subscriber identity stored on the SIM. |

## Connection

| Field | What it shows |
|---|---|
| **Operator** | The network the modem is registered on. |
| **Operator state** | **Registered, home**, **Registered, roaming** or **Not registered**. |
| **Data connection state** | **Connected** or **Disconnected**. |
| **Connection stage** | How far the connection has got, for example **Setup complete** or **Not connected**. |
| **Network type** | The radio technology in use, for example **5G (NSA)** or **LTE (4G)**. |
| **IP address** | The address the operator gave the router. |
| **Up time** | How long the data connection has been up. |

## Data transmission

| Field | What it shows |
|---|---|
| **Carrier aggregation** | **Active** when the modem combines several bands at once, otherwise **Inactive**. |
| **Bandwidth** | The channel bandwidth in use. |
| **RSSI (dBm)** | The received signal strength. |
| **Data received** | The data received over the cellular link. |
| **Data sent** | The data sent over the cellular link. |

## Cell info

| Field | What it shows |
|---|---|
| **Mobile country code** | The country code of the network (MCC). |
| **Mobile network code** | The operator's network code (MNC). |
| **Cell ID** | The cell the modem is connected to. |
| **Location area code** | The area code of that cell. |
| **IMEI** | The modem's serial number. |
| **Modem firmware** | The software version of the modem. |

## Bands

The **Bands** table lists each band the modem is using. Click **Bands** to fold the table in or out.

| Column | What it shows |
|---|---|
| **Name** | The band, for example **5G N78** or **LTE B3**. |
| **EARFCN** or **NR-ARFCN** | The channel number in the band. |
| **Bandwidth** | The band's channel width, for example 1.4 to 20 MHz for LTE. |
| **Physical cell ID** | The cell's physical identity. |
| **RSRP** | The reference signal received power: how strong the signal is. |
| **RSRQ** | The reference signal received quality. |
| **SINR** | The signal to interference and noise ratio: how clean the signal is. |

The signal values carry a quality badge: **Excellent**, **Good**, **Fair** or **Poor**, coloured from green (best) through amber to red (worst).

The **Visible columns** button chooses which columns the table shows. Your browser remembers the choice.

## Buttons

**Refresh** reads the modem's state again.

## Check that the router is online over the cellular network

1. Go to **Status > Modem**.
2. Check that **SIM card state** is **Inserted**.
3. Check that **Operator state** is **Registered, home** or **Registered, roaming**.
4. Check that **Data connection state** is **Connected** and that **IP address** shows an address.

| What you see | What to do |
|---|---|
| **Not inserted** | Power the router off, then check that the SIM card is fully in its slot. Check the slot the modem profile uses on [Network > Modem](@network/modem). |
| **Not registered** | Check that the SIM card is active, that the PIN is set in the modem profile if the SIM needs one, and that the site has coverage. |
| **Registered** but **Disconnected** | Check the APN, user name and password in the modem profile on [Network > Modem](@network/modem). |

## Check the signal when you place the router

1. Go to **Status > Modem** and open the **Bands** table.
2. Note the **RSRP**, **SINR** and their badges.
3. Move the router, click **Refresh**, and compare.
4. Keep the router where the badges are best.

## Related

- [Modem](@network/modem): set the APN, PIN, SIM slot and network type.
- [Link Backup](@network/link-backup): switch to another link when the cellular link fails.
- [No internet](@troubleshooting/no-internet).
