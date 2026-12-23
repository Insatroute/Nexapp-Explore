---
title: SD Controller
description: Register the router with the SD controller so that it can be managed centrally.
menu: Applications > SD Controller
---

The SD controller manages your routers centrally. On this page, the router registers with the controller. On a new router, **Server Url** and **Shared Secret** are already filled in for Nexapp's controller and the service is on.

## Settings

| Setting | What it does | Values |
|---|---|---|
| **Controller Service** | Switches the controller connection on or off. | A switch: **Enabled**, **Disabled**. Default **Enabled**. |
| **Server Url** | The controller's address. | Up to 64 characters. Required. |
| **Shared Secret** | The secret the router uses to register, the same as on the controller. | Up to 64 characters. |
| **Management Interface** | The network the router uses to reach the controller. | One choice, the router's management network. Leave it as it is. |
| **Status** | The state of the registration. | **connected** once the router has registered with the controller, otherwise **disconnect**. |

**Save** works only while **Controller Service** is on.

## Register the router

1. Go to **Applications > SD Controller** and turn on **Controller Service**.
2. Enter the controller's address in **Server Url** and the **Shared Secret**.
3. Leave **Management Interface** as it is.
4. Click **Save**.
5. Click **Refresh** and check that **Status** shows **connected**.

## Related

- [SD-WAN Fabric](@vpn/sd-wan-fabric): the SD-WAN links and rules.
- [Cloud](@applications/cloud): connect the router to a cloud management service.
