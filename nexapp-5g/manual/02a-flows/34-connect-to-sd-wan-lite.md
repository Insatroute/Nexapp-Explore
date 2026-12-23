---
title: Connect the router to SD-WAN Lite
description: Join the router to your organization in Nexapp SD-WAN Lite with the organization's Org ID and Enrolment Secret.
menu: Applications > Cloud
who: Administrators.
---

Connect the router to Nexapp SD-WAN Lite so that you can see and manage it there. You copy two values from SD-WAN Lite, the organization's **Org ID** and its **Enrolment Secret**, into the router's **Applications > Cloud** page. The router then connects to the platform by itself and joins that organization.

## Who can do it

Administrators of the router. In SD-WAN Lite, you need a role that can open **System › Organizations** and show the **Enrolment Secret**.

## Before you start

- The router has a working internet link.
- In SD-WAN Lite, under **System › Organizations**: the organization's **Org ID**, and its **Enrolment Secret** (click **Show** to reveal it, then copy it).
- Optional: to place the router straight into a device group, the group's **Group ID** from SD-WAN Lite.
- The address and port of the SD-WAN Lite server. The router has none set at the factory: **Server IP or Domain** and **Server Port** are empty. If you do not have them, ask Nexapp support.

> [!IMPORTANT]
> Ask Nexapp support for the server address and port to enter in **Server IP or Domain** and **Server Port**. The router has none set at the factory.

## Steps

1. In SD-WAN Lite, go to **System › Organizations**. Copy the organization's **Org ID**. Click **Show** to reveal its **Enrolment Secret**, and copy it.
2. On the router, go to **Applications > Cloud** and turn on **Cloud Service**. The settings are greyed out until the switch is on.
3. Enter the SD-WAN Lite server in **Server IP or Domain** and its port in **Server Port**.
4. Enter the **Org ID** in **Group ID**. To place the router straight into a device group as well, type `<org id>:<group id>` instead.
5. Enter the **Enrolment Secret** in **Secret**. The secret is always the organization's, also when you add a group.
6. Click **Save**.
7. If **Cloud Service** shows **Disabled** after saving, turn it on.
8. Click **Refresh** and check **Status**.

## What you see after

- **Success:** on the router, **Status** shows **connected**.
- In SD-WAN Lite, the router appears in the organization, and in the device group if you gave one.

## Common errors

- **Error:** “Server IP or Domain can not be empty.” or “Server Port can not be empty.”: enter the server and its port.
- **Error:** “Server Port value is out of range [1 - 65535].”: enter a port number from 1 to 65535.
- The page does not save when only one of **Group ID** and **Secret** is filled in: enter both, or neither.
- **Status** stays **disconnected**: the router cannot reach the platform, or its **Group ID** or **Secret** is wrong. Check the router's internet link with **Ping** on **System > Network Test**, and copy both values again from SD-WAN Lite.
- The router was connected before, but after a restart or a dropped link it stays **disconnected**: the organization's **Enrolment Secret** may have been rotated in SD-WAN Lite. Routers that are connected stay connected, but a router that still holds the old secret fails its next reconnect. Copy the new secret from SD-WAN Lite, enter it in **Secret** and click **Save**.
- The router is in the wrong organization, or missing from yours: a router that connects without being enrolled into an organization lands in the platform's unassigned pool. Ask your platform administrator to move it.

## Reference

See [Cloud](@applications/cloud) for every setting on the page, and the SD-WAN Lite User Manual, section Organizations, for the Org ID and the Enrolment Secret.
