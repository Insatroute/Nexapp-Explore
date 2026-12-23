---
title: Application Filter
description: Block traffic by the application or protocol the router detects, such as youtube, tiktok or bittorrent.
menu: Security > Application Filter
---

Application Filter blocks traffic by the application or protocol it belongs to, not by address or port. The router's application detection engine looks at each new flow and names it, for example `youtube`, `facebook`, `tiktok` or `bittorrent`. The filter drops the flows whose name is on your list.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **DPI engine** | Turns the application detection engine on or off. When it is on, the router inspects all traffic, which uses processor time and lowers the router's top speed. | **Off** (default), **On** |
| **Recently detected** | The names the engine has seen lately on your network, each with its number of flows. Choose one and click **Add to list** to copy it into the block list. | A list of names. |
| **Blocked applications / protocols** | The names to block, one per row. | Up to 32 names. Each name: letters, digits, `.`, `-` and `_`, starting with a letter or a digit; up to 48 characters. |

The filter needs the detection engine. While the block list has names, the engine keeps running even when **DPI engine** is set to **Off**; the page then shows a note saying so.

## Buttons

| Button | What it does |
|---|---|
| **Add to list** | Copies the name chosen in **Recently detected** into the block list. |
| **Add application** | Adds an empty row to the block list, to type a name. |
| **Remove** | On each row: clears the row so that the name is taken off the list when you click **Save**. |
| **Save** | Stores the settings and the block list. |
| **Refresh** | Reloads the page, with an updated **Recently detected** list. |

## How blocking works

- Blocking starts a moment after a flow is recognised. The first packets of a connection can pass before the engine names it.
- A name must be written exactly as the engine reports it. The safest way to get it right is to take it from **Recently detected**.
- While the block list has names, the router turns hardware traffic acceleration off, so that every flow can be dropped. This lowers the router's top speed. See [Hardware NAT](@network/hardware-nat).

## Block an application

1. Go to **Security > Application Filter**.
2. Set **DPI engine** to **On** and click **Save**.
3. On a device behind the router, use the application you want to block for a minute.
4. Click **Refresh**. Choose the application's name in **Recently detected**, for example `youtube`, and click **Add to list**.
   If you already know the name, click **Add application** and type it in the new row instead.
5. Click **Save**.
6. Check on the device that the application no longer works.
7. If you do not need the detection engine for anything else, you can set **DPI engine** back to **Off** and click **Save**. The engine keeps running for the filter.

## Remove an application from the list

1. Go to **Security > Application Filter**.
2. In **Blocked applications / protocols**, click **Remove** on the name's row.
3. Click **Save**.

When the list is empty, the detection engine follows the **DPI engine** setting again, and the filter no longer keeps hardware traffic acceleration off.

## Related

- [Domain Filter](@security/domain-filter): block websites by a keyword in the domain name.
- [Hardware NAT](@network/hardware-nat): hardware traffic acceleration.
