---
title: Quick start
description: Get a new router online over 5G or 4G, turn on Wi-Fi and secure it, in a few steps.
---

These steps take a new router, or a router after a factory reset, to a working internet connection. Each step links to the full description.

## Before you start

You need a SIM card with a data plan, the operator's APN, a computer with an Ethernet port and a cable. See [Connecting the router](@getting-started/connecting-the-router).

## Connect and sign in

1. With the power off, insert the SIM card into **SIM 1**.
2. Connect your computer to one of the ports marked LAN1 to LAN4, and set it to get an IP address automatically.
3. Power the router on and wait until your computer has an address that starts with `192.168.6.`.
4. Open `http://192.168.6.1` and sign in with `admin` and `admin`.
5. Set a new administrator password and click **Save**. See [Signing in](@getting-started/signing-in) for the password rules.

## Check the cellular connection

1. Go to **Status > Modem**.
2. Check these values:

| Field | Expected value | If not |
|---|---|---|
| **SIM card state** | Inserted | Power the router off, then check that the SIM card is fully in the slot. |
| **Operator state** | Registered, home (or Registered, roaming) | Check that the SIM is active, that the site has coverage, and the PIN. |
| **Data connection state** | Connected | Set the APN: see the next steps. |
| **IP address** | An address from the operator | Set the APN: see the next steps. |

If the data connection does not come up, set the APN:

1. Go to **Network > Modem**.
2. Click **Mod** on the modem profile, or **Add** if the list is empty.
3. Enter the operator's APN in **APN**.
4. If the operator gives a user name and password, set **Authentication** and enter **Username** and **Password**.
5. If the SIM is locked with a PIN, enter it in **PIN**.
6. Click **Save**. In the list, check the profile's switch. If it shows **Disabled**, turn it on.
7. Wait a little, then click **Refresh** on **Status > Modem** and check the values again.

See [Modem](@network/modem) for every setting of the profile.

## Check the internet connection

1. Go to **Status > Basic Information** and open the **System** tab.
2. **Connectivity** shows **Internet** and **Connected** when the router reaches the internet, or **No Uplink** and **No Internet** when it does not.
3. To test further, go to **System > Network Test**, enter `8.8.8.8` in **Destination** and click **Ping**.

## Turn on Wi-Fi (optional)

Both radios are off in the factory settings.

1. Go to **Network > WLAN**. Choose the radio in **Band** (2.4 GHz or 5 GHz).
2. Turn on the **WLAN Status** switch.
3. Set **Wireless Mode** to **ap**, choose a **Channel** (or **auto**) and a **Bandwidth**, and click **Save**.
4. In the SSID list, click **Mod** on the main SSID.
5. Enter a network name in **SSID**. Set **Security Mode** to **wpa2/wpa3** and **Authentication** to **Pre-shared key**, and enter a key of 8 to 63 characters in **WPA Shared Key**.
6. Click **Save**.
7. Repeat for the other radio if you want both bands.

See [WLAN](@network/wlan).

## Change the LAN address (optional)

Do this when `192.168.6.0/24` is already used on your network.

1. Go to **Network > LAN**.
2. Enter the new address and prefix in **IP1**, for example `10.10.1.1/24`.
3. Click **Save**. The browser moves to the new address.
4. Renew your computer's IP address, or reconnect the cable.
5. Check the address pool on [DHCP Server](@network/dhcp-server).

See [LAN](@network/lan).

## Secure the router

1. Go to **System > Account**. Change the password of the `guest` account, or delete the account if no one needs it.
2. Go to **Security > Access Control**. Check that management from the internet side is off, and that the **SSH** setting (maintenance access for Nexapp support, not the same as **SSH(CLI)**) is off on both sides. See [Access Control](@security/access-control).
3. Go to **System > Clock**. Check the **Time Zone** and that **Sync Status** shows "Sync success". See [Clock](@system/clock).

## Save a backup

1. Go to **System > Files**.
2. Under **Backup and Restore**, click **Export**. Your browser downloads the configuration file.
3. Keep the file in a safe place. You can import it on the same page to restore the settings.

See [Files](@system/files).

## Next steps

- Use an Ethernet port as a wired internet link: [Ethernet](@network/ethernet).
- Switch between the cellular and wired links automatically: [Link Backup](@network/link-backup).
- Split the LAN into VLANs: [VLANs](@network/vlans).
- Reach the router or your network from elsewhere: [the VPN chapter](@vpn).
