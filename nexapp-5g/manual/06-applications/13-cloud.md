---
title: Cloud
description: Connect the router to a cloud management service.
menu: Applications > Cloud
---

The **Cloud** page connects the router to Nexapp's SD-WAN Lite cloud platform, so that you can monitor and manage it remotely. In SD-WAN Lite, **System › Organizations** shows your organization's **Org ID** and **Enrolment Secret**. On the router, enter the Org ID as the **Group ID** and the Enrolment Secret as the **Secret**. To put the router straight into a device group, enter `<org id>:<group id>` as the **Group ID**. See [Connect the router to SD-WAN Lite](@flows/connect-to-sd-wan-lite).

> [!IMPORTANT]
> Ask Nexapp support for the server address and port to enter in **Server IP or Domain** and **Server Port**. The router has none set at the factory.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Cloud Service** | Switches the cloud connection on or off. | A switch: **Enabled**, **Disabled**. Default **Disabled**. |
| **Server IP or Domain** | The cloud server. | Up to 64 characters. Required. Empty at the factory. |
| **Server Port** | The cloud server's port. | 1–65535. Required. Empty at the factory. |
| **Group ID** | Your organization's **Org ID** from SD-WAN Lite, or `<org id>:<group id>` to put the router into a device group. | Up to 64 characters. Enter both **Group ID** and **Secret**, or neither. |
| **Secret** | Your organization's **Enrolment Secret** from SD-WAN Lite. If it is rotated in SD-WAN Lite, enter the new one here, or the router fails its next reconnect. | Up to 64 characters. |
| **Status** | The state of the connection. | **connected** or **disconnected**. |

## Connect the router to the cloud service

1. Go to **Applications > Cloud** and turn on **Cloud Service**.
2. Enter the **Server IP or Domain**, the **Server Port**, the **Group ID** and the **Secret** of your cloud account.
3. Click **Save**.
4. If **Cloud Service** shows **Disabled** after saving, turn it on.
5. Click **Refresh** and check that **Status** shows **connected**.

## Related

- [SD Controller](@applications/sd-controller): register the router with the SD controller.
