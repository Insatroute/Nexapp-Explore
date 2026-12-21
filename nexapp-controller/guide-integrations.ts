/**
 * Integrations: the customer-facing guides.
 *
 * These pages are read by the people who connect their own systems to the
 * controller (a ServiceNow admin, a Kafka team, whoever owns the webhook
 * receiver). So, unlike the rest of the handbook, they carry ONLY what an
 * integrator needs: what the controller sends, what to enter, how to test it,
 * what each error means. No controller internals: no endpoints of the
 * controller itself, no source files, model names, server addresses, or
 * permission codenames. The generator writes these pages instead of the
 * extracted page facts, not after them.
 *
 * Facts read from the controller source (keep in step when it changes):
 *   - fields and labels: frontend/src/components/integrations/kinds.js,
 *     frontend/src/components/system/WebhookFormDrawer.jsx
 *   - what is sent: nexapp_integrations/connectors/*.py,
 *     nexapp_webhooks/delivery.py (VARIABLES, build_context, render_request)
 *   - retries: 5 attempts, 1-2-4-8 min apart, on 408/425/429/5xx or no answer
 *     (nexapp_webhooks/tasks.py, nexapp_integrations/tasks.py); logs kept 30 days
 *   - Terraform: ~/Docker/terraform-provider-nexapp (provider v0.2)
 */

const INTEGRATIONS: Record<string, () => string> = {
  '/integrations/servicenow': serviceNow,
  '/integrations/erpnext': erpNext,
  '/integrations/kafka': kafka,
  '/integrations/sms': sms,
  '/settings/webhooks': webhooks,
};

/** The customer guide for a route in the Integrations section, or '' if none. */
export function integrationGuide(route: string | undefined): string {
  const fn = route ? INTEGRATIONS[route] : undefined;
  return fn ? fn() : '';
}

/** One-line summary per page, for the frontmatter and the overview. */
export const INTEGRATION_SUMMARY: Record<string, string> = {
  '/integrations/servicenow': 'Open, update and resolve ServiceNow incidents from controller alerts.',
  '/integrations/erpnext': 'Open, update and resolve ERPNext Issues from controller alerts.',
  '/integrations/kafka': 'Stream every controller alert to a Kafka topic as JSON.',
  '/integrations/sms': 'Text alerts to the on-call team through MSG91, Twilio or your own SMS gateway.',
  '/settings/webhooks': 'Send alerts to any HTTPS endpoint — Slack, Microsoft Teams, or your own system.',
  terraform: 'Manage configuration templates as code with the Nexapp Terraform provider.',
};

// ── shared pieces ──────────────────────────────────────────────────────────

const WHO = [
  '<Callout type="info">You need to be an administrator of the organization, in a permission group that allows integrations (the **Administrator** group does by default). A connection belongs to one organization and receives only that organization’s alerts.</Callout>',
  '',
];

const PAYLOAD_FIELDS = [
  '| Field | What it holds |',
  '| --- | --- |',
  '| `event_id` | Unique id of this alert. Use it to drop a duplicate. |',
  '| `type` | Alert type key, e.g. `ping_problem`, `ping_recovery` |',
  '| `type_label` | Alert type name, as shown in **Email & Alerts** |',
  '| `state` | `problem` or `recovery` |',
  '| `level` | `info`, `success`, `warning` or `error` |',
  '| `severity` | `critical`, `warning`, `info` or `ok` (every recovery is `ok`) |',
  '| `urgency` | `1` critical, `2` warning, `3` everything else |',
  '| `priority` | `High`, `Medium` or `Low` — the same as a word |',
  '| `message` | The alert text |',
  '| `device` | Device name |',
  '| `device_id` | Device id — the same for a problem and its recovery |',
  '| `device_ip` | Device management IP (empty when it has none) |',
  '| `organization` | Organization name |',
  '| `organization_id` | Organization id |',
  '| `timestamp` | When the alert was raised (ISO 8601) |',
  '| `link` | Link to the device in the controller |',
  '| `controller` | Controller hostname |',
  '',
];

const SAMPLE = [
  '```json',
  '{',
  '  "event_id": "5d2b8e0c-1f3a-4c7e-9b21-6a4f0e8d2c19",',
  '  "type": "ping_problem",',
  '  "type_label": "Ping PROBLEM - Device Not Reachable",',
  '  "state": "problem",',
  '  "level": "error",',
  '  "severity": "critical",',
  '  "urgency": "1",',
  '  "priority": "High",',
  '  "message": "Device is not reachable (100% packet loss).",',
  '  "device": "Branch-Mumbai-01",',
  '  "device_id": "3f2c9a1e-5b7d-4c8e-9a10-2b6f0d4e8c71",',
  '  "device_ip": "10.147.20.15",',
  '  "organization": "Acme Retail",',
  '  "organization_id": "8c1d…",',
  '  "timestamp": "2026-12-21T10:42:07+05:30",',
  '  "link": "https://controller.example.com/…",',
  '  "controller": "controller.example.com"',
  '}',
  '```',
  '',
];

const ALERTS = [
  '### Choosing which alerts are sent', '',
  'Leave **Alerts sent** on **All alerts**, or pick the alert types you want. An alert that is switched off for the organization (or the device) in **Email & Alerts** is not sent anywhere. The same alert repeated within a minute is sent once.',
  '',
];

const DELIVERY = (noun: string) => [
  '### Checking what was sent', '',
  `Open the connection and choose **Deliveries**: every alert, what was done with it, the result, and ${noun}. A delivery that failed shows the reason and the answer your system gave; use **Send again** once the cause is fixed. Deliveries are kept for 30 days.`,
  '',
  'If your system is busy or cannot be reached (no answer, HTTP 408, 425, 429 or 5xx), the controller tries again up to 5 times, waiting 1, 2, 4 and 8 minutes. Any other error — a wrong password, a field your system rejects — is not retried, so fix it and send again.',
  '',
];

const NETWORK = [
  '<Callout type="warn">The controller connects **out** to your system, so your system must be reachable from the internet over HTTPS with a valid certificate. If your firewall only accepts known sources, ask Nexapp support for the controller’s outgoing address. A system on a private network needs a superuser to allow it.</Callout>',
  '',
];

function rows(table: [string, string, string][]): string[] {
  return [
    '| What you see | Why | What to do |',
    '| --- | --- | --- |',
    ...table.map(([a, b, c]) => `| ${a} | ${b} | ${c} |`),
    '',
  ];
}

// ── ServiceNow ─────────────────────────────────────────────────────────────

function serviceNow(): string {
  return [
    '## What it does', '',
    'Each problem on a device opens **one incident**. While the problem lasts, repeats are added to that incident as **work notes** instead of opening new ones. When the device recovers, the incident is **resolved**. Nothing is changed in ServiceNow other than the incidents the controller opened.',
    '',
    ...WHO,
    '## Before you start (in ServiceNow)', '',
    '1. Create an integration user, e.g. `nexapp.integration`, with a password and the **itil** role. It needs to create and update incidents; nothing more.',
    '2. Note your instance URL, e.g. `https://yourcompany.service-now.com`.',
    '3. Optional: the name of the assignment group that should receive the incidents.',
    '',
    ...NETWORK,
    '## Connect it', '',
    'Go to **Integrations › ServiceNow** and choose **Add connection**.',
    '',
    '| Field | Enter |',
    '| --- | --- |',
    '| **Name** | Any name, e.g. *NOC ServiceNow* |',
    '| **Instance URL** | Your instance, starting with `https://` |',
    '| **Username** / **Password** | The integration user. The password is stored encrypted and never shown again. |',
    '| **Assignment group** | Optional. The group name as shown in ServiceNow. |',
    '| **Caller** | Optional. A user name. |',
    '| **Category** | Default `network`. |',
    '| **Urgency and impact** | **From alert severity** (1 for critical, 2 for warning, 3 otherwise) or **Always 3 – Low**. |',
    '| **Resolve the incident when the device recovers** | On by default. Off: the recovery is added as a work note and the incident stays open. |',
    '| **Resolution code** | A close code your instance accepts, default *Solved (Permanently)*. |',
    '| **Add a work note when the same problem repeats** | On by default. Off: repeats are skipped while the incident is open. |',
    '',
    'Save, then choose **Test connection**. The test only reads one incident, so it proves the URL, the user and its role without opening anything.',
    '',
    ...ALERTS,
    '### What the incident looks like', '',
    '| Incident field | Value |',
    '| --- | --- |',
    '| Short description | `<alert type> - <device>`, e.g. *Ping PROBLEM - Device Not Reachable - Branch-Mumbai-01* |',
    '| Description | The alert text, alert type and severity, device and its IP, organization, time, and a link to the device |',
    '| Urgency / Impact | As chosen above |',
    '| Category, Assignment group, Caller | As entered |',
    '| Contact type | `monitoring` |',
    '| Correlation ID | `nexapp:<alert type>:<device id>` — the same for every incident of that problem on that device, for your own rules |',
    '',
    'The **Incidents** tab on the connection lists every incident it opened, with its number, state and a link into ServiceNow.',
    '',
    ...DELIVERY('the incident number'),
    '## When it does not work', '',
    ...rows([
      ['“ServiceNow refused the username or password” (401)', 'Wrong user or password, or the account is locked', 'Check the user in ServiceNow, then edit the connection and enter the password again.'],
      ['“The ServiceNow user lacks the itil role” (403)', 'The user may not read or write incidents', 'Give the user the **itil** role.'],
      ['Incident opened, but not assigned', 'The assignment group name does not match', 'Use the group name exactly as ServiceNow shows it.'],
      ['Incident not resolved on recovery', 'The resolution code is not one your instance accepts', 'Set **Resolution code** to a valid close code.'],
      ['Could not connect / timed out', 'The instance cannot be reached from the controller', 'Check the URL and your firewall (see above).'],
    ]),
  ].join('\n');
}

// ── ERPNext ────────────────────────────────────────────────────────────────

function erpNext(): string {
  return [
    '## What it does', '',
    'Each problem on a device opens **one Issue**. While the problem lasts, repeats are added as **comments** on that Issue. When the device recovers, the Issue is set to **Resolved**.',
    '',
    ...WHO,
    '## Before you start (in ERPNext)', '',
    '1. Create or choose a user for the integration, with permission to create and update **Issue** and to add **Comment**.',
    '2. Open that user, go to **API Access** and choose **Generate Keys**. Copy the **API key** and the **API secret** — ERPNext shows the secret only once.',
    '3. Optional: an **Issue Type** and a **Customer** to put on the Issues. They must already exist in ERPNext.',
    '',
    ...NETWORK,
    '## Connect it', '',
    'Go to **Integrations › ERPNext** and choose **Add connection**.',
    '',
    '| Field | Enter |',
    '| --- | --- |',
    '| **Name** | Any name, e.g. *Support desk* |',
    '| **Site URL** | Your ERPNext site, starting with `https://` |',
    '| **API key** / **API secret** | From step 2. The secret is stored encrypted and never shown again. |',
    '| **Issue type** | Optional. Must exist in ERPNext. |',
    '| **Customer** | Optional. Must exist in ERPNext. |',
    '| **Raised by (email)** | Optional, e.g. `noc@yourcompany.com` |',
    '| **Set the Issue Resolved when the device recovers** | On by default. |',
    '| **Comment on the Issue when the same problem repeats** | On by default. |',
    '',
    'Save, then choose **Test connection**. The test only checks who the key belongs to; it creates nothing.',
    '',
    ...ALERTS,
    '### What the Issue looks like', '',
    '| Issue field | Value |',
    '| --- | --- |',
    '| Subject | `<alert type> - <device>` |',
    '| Description | The alert text, alert type and severity, device and its IP, organization, time, and a link to the device |',
    '| Priority | `High` for critical, `Medium` for warning, `Low` otherwise |',
    '| Issue Type, Customer, Raised By | As entered |',
    '',
    'Priorities named *High*, *Medium* and *Low* must exist in ERPNext (they do in a standard install).',
    '',
    ...DELIVERY('the Issue name'),
    '## When it does not work', '',
    ...rows([
      ['“ERPNext refused the API key or secret” (401)', 'Wrong key or secret, or the keys were generated again', 'Generate the keys again and enter both in the connection.'],
      ['“The ERPNext user may not do this on Issues” (403)', 'Missing role permission', 'Give the user create/write on Issue and create on Comment.'],
      ['“ERPNext rejected a field value” (417)', 'An Issue type, customer or priority that does not exist', 'Create it in ERPNext, or clear the field in the connection.'],
      ['Could not connect / timed out', 'The site cannot be reached from the controller', 'Check the URL and your firewall (see above).'],
    ]),
  ].join('\n');
}

// ── Kafka ──────────────────────────────────────────────────────────────────

function kafka(): string {
  return [
    '## What it does', '',
    'Every alert — problems and recoveries — is published to your Kafka topic as one **JSON message**. The message **key** is the device id, so all of one device’s alerts land on the same partition, in order. Use it to feed a SIEM, a data lake or your own monitoring.',
    '',
    ...WHO,
    '## Before you start (on your cluster)', '',
    '1. Create the topic, e.g. `nexapp.alerts`. The controller does not create it.',
    '2. Create a user that may **write** to that topic (and read its metadata). With SASL, note the username, password and mechanism.',
    '3. Note one or more broker addresses as `host:port`. They must be reachable from the internet.',
    '4. If your brokers use a certificate from a private CA, have that CA certificate in PEM format ready.',
    '',
    '<Callout type="warn">The controller connects **out** to your brokers, so they must be reachable from the internet, ideally with TLS (SSL or SASL_SSL). If your firewall only accepts known sources, ask Nexapp support for the controller’s outgoing address. Brokers on a private network need a superuser to allow them.</Callout>',
    '',
    '## Connect it', '',
    'Go to **Integrations › Kafka** and choose **Add connection**.',
    '',
    '| Field | Enter |',
    '| --- | --- |',
    '| **Name** | Any name |',
    '| **Bootstrap servers** | `host:port`, comma separated, up to 10 |',
    '| **Topic** | The topic from step 1 |',
    '| **Security** | `SASL_SSL` (default), `SSL`, `SASL_PLAINTEXT` or `PLAINTEXT` |',
    '| **SASL mechanism** | `PLAIN`, `SCRAM-SHA-256` or `SCRAM-SHA-512` (SASL only) |',
    '| **Username** / **Password** | The SASL user (SASL only). The password is stored encrypted. |',
    '| **CA certificate (PEM)** | Under **Advanced**, only for a private CA |',
    '',
    'Save, then choose **Test connection**. The test reads the topic’s details and reports how many brokers and partitions it found; it publishes nothing.',
    '',
    ...ALERTS,
    '## The message', '',
    'The value is a JSON object with these fields:',
    '',
    ...PAYLOAD_FIELDS,
    'Example:',
    '',
    ...SAMPLE,
    'A recovery has `"state": "recovery"`, `"severity": "ok"`, and the same `device_id` as its problem. Messages are written with `acks=all`.',
    '',
    ...DELIVERY('the partition and offset each message was written to'),
    '## When it does not work', '',
    ...rows([
      ['“Could not reach a Kafka broker”', 'Wrong address, or the brokers are not reachable from the internet', 'Check the bootstrap servers and your firewall. Brokers must also advertise addresses the controller can reach.'],
      ['“The Kafka broker refused the username or password”', 'Wrong SASL user, password or mechanism', 'Check all three.'],
      ['“The TLS handshake with the Kafka broker failed”', 'The broker certificate is from a CA the controller does not trust', 'Paste the CA certificate under **Advanced**.'],
      ['“This user may not write to the topic”', 'Missing ACL', 'Allow the user to write to the topic.'],
      ['“The topic does not exist…”', 'The topic was not created', 'Create the topic.'],
    ]),
  ].join('\n');
}

// ── SMS ────────────────────────────────────────────────────────────────────

function sms(): string {
  return [
    '## What it does', '',
    'Texts each alert to the users you choose (at the phone number in their profile) and to extra numbers, through **MSG91**, **Twilio** or any HTTP SMS gateway. Every connection has an **hourly limit**: once it is reached, further alerts that hour are skipped — not queued up to arrive later. A number is never texted twice for the same alert.',
    '',
    ...WHO,
    '## Before you start', '',
    '- **MSG91:** your **Auth key** and a DLT-approved **Flow template id**. In India, the message must match the DLT template.',
    '- **Twilio:** your **Account SID**, **Auth token** and a **From number**.',
    '- **Other gateway:** the URL your gateway takes, and its API key if it needs one.',
    '- Each recipient needs a phone number in their user profile, in `+<country><number>` form.',
    '',
    '## Connect it', '',
    'Go to **Integrations › SMS** and choose **Add connection**.',
    '',
    '| Field | Enter |',
    '| --- | --- |',
    '| **Gateway** | MSG91, Twilio or Other HTTP gateway |',
    '| **At most messages an hour** | Default 30, up to 1000 |',
    '| MSG91: **Flow template id**, **Template variable**, **Auth key** | The variable is the one your Flow puts the alert text in (default `message`) |',
    '| Twilio: **Account SID**, **From number**, **Auth token** | From number in `+<country><number>` form |',
    '| Other: **Gateway URL**, **Method**, **Body format**, **Body**, **API key** | Use `{{ phone }}`, `{{ text }}` and `{{ api_key }}` where your gateway expects them |',
    '| **Recipients** | Users to text |',
    '| **Extra numbers** | Up to 20, one per line, `+<country><number>` |',
    '| **Message** | The text. Variables: `{{ severity }}` `{{ type_label }}` `{{ device }}` `{{ device_ip }}` `{{ organization }}` `{{ message }}` `{{ timestamp }}`. Up to 320 characters are sent. |',
    '',
    'Save, then choose **Send test SMS** to text a sample alert to the recipients.',
    '',
    ...ALERTS,
    ...DELIVERY('the message ids your gateway returned'),
    '## When it does not work', '',
    ...rows([
      ['A user gets nothing', 'No phone number in their profile', 'Add it in `+<country><number>` form.'],
      ['Some alerts show **Skipped**', 'The hourly limit was reached', 'Raise **At most messages an hour**, or send fewer alert types.'],
      ['MSG91 accepts but nothing arrives (India)', 'The text does not match the DLT template', 'Align **Message** with the approved template.'],
      ['Gateway refuses the request', 'Wrong key, sender or URL', 'Check the gateway’s own log and the answer shown in **Deliveries**.'],
    ]),
  ].join('\n');
}

// ── Webhooks ───────────────────────────────────────────────────────────────

function webhooks(): string {
  return [
    '## What it does', '',
    'Sends each alert as an HTTP request to a URL you choose: a **Slack** or **Microsoft Teams** channel, or your own system. You decide the method, authorization, headers and the body.',
    '',
    '<Callout type="info">You need to be an administrator of the organization, in a permission group that allows webhooks (the **Administrator** group does by default). A webhook belongs to one organization and receives only that organization’s alerts.</Callout>',
    '',
    '## Connect it', '',
    'Go to **Integrations › Webhooks** and choose **Add webhook**. For Slack or Teams, choose **Start from: Slack** or **Microsoft Teams** and paste the channel’s incoming-webhook URL — the body is filled in for you.',
    '',
    '| Field | Enter |',
    '| --- | --- |',
    '| **Webhook name** | Any name, e.g. *NOC Slack channel* |',
    '| **Webhook URL** | Where to send, `https://…` |',
    '| **HTTP method** | `POST` (default), `PUT` or `PATCH` |',
    '| **Authorization** | **None**, **Basic auth** (username + password) or **Bearer token**. Stored encrypted, never shown again. |',
    '| **Alerts sent to this webhook** | All alerts, or the types you pick |',
    '| **Body template** | Empty: the JSON object below. Or your own text with `{{ variable }}` placeholders — **Preview** shows the result with a sample alert. |',
    '| **Headers**, **Query parameters** | Optional; values may use `{{ variable }}` too |',
    '| **Signing secret** | Optional, under **Advanced**. See *Verifying the request*. |',
    '',
    'Save, then choose **Test** to send a sample alert (a made-up device) to your URL.',
    '',
    ...NETWORK,
    '## What your endpoint receives', '',
    'With an empty body template, a JSON object with every field:',
    '',
    ...SAMPLE,
    ...PAYLOAD_FIELDS,
    'In your own body template, a placeholder inside a JSON document is escaped for you, so an alert text with quotes cannot break it:',
    '',
    '```json',
    '{ "title": "{{ type_label }} - {{ device }}", "text": "{{ message }}", "state": "{{ state }}" }',
    '```',
    '',
    'Every request also carries these headers:',
    '',
    '| Header | Value |',
    '| --- | --- |',
    '| `Content-Type` | `application/json` unless you set another |',
    '| `User-Agent` | `Nexapp-Controller-Webhook/1.0` |',
    '| `X-Nexapp-Event` | The alert type, e.g. `ping_problem` |',
    '| `X-Nexapp-Signature` | Only with a signing secret — see below |',
    '',
    'Answer with any **2xx** status to accept it. Redirects are not followed.',
    '',
    '### Verifying the request', '',
    'Set a **Signing secret** and every request carries `X-Nexapp-Signature`: the HMAC-SHA256 of the exact body, keyed with your secret, as lowercase hex. Compute the same on your side and compare:',
    '',
    '```python',
    'import hmac, hashlib',
    '',
    'def is_from_nexapp(body: bytes, signature: str, secret: str) -> bool:',
    '    expected = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()',
    '    return hmac.compare_digest(expected, signature)',
    '```',
    '',
    '### Problems and recoveries', '',
    'A problem and its recovery carry the same `device_id` and `type` family (e.g. `ping_problem` / `ping_recovery`), with `state` set to `problem` or `recovery`. Match on `device_id` + the alert type to close what the problem opened. `event_id` is unique per alert, so use it to ignore a repeat.',
    '',
    ...DELIVERY('your endpoint’s answer'),
    '## When it does not work', '',
    ...rows([
      ['HTTP 401 / 403', 'The endpoint refused the authorization', 'Check the token or the username and password.'],
      ['HTTP 400 / 422', 'Your endpoint did not accept the body', 'Use **Preview**, compare with what your endpoint expects, and check **Body sent** in **Deliveries**.'],
      ['HTTP 301 / 302', 'The URL redirects; redirects are not followed', 'Use the final URL.'],
      ['Could not connect / timed out', 'The URL cannot be reached from the controller, or answers too slowly', 'Check the URL and your firewall. Answer quickly and do slow work after replying.'],
      ['Certificate error', 'Self-signed or expired certificate', 'Fix the certificate. Only for a test endpoint, turn off **Verify the TLS certificate** under **Advanced**.'],
    ]),
  ].join('\n');
}

// ── Terraform ──────────────────────────────────────────────────────────────

/** The Terraform page: not a screen in the console, so written on its own. */
export function terraformGuide(): string {
  return [
    '## What it does', '',
    'The Nexapp Terraform provider lets you keep configuration templates in code: describe a template in a `.tf` file, review the change with `terraform plan`, apply it with `terraform apply`, and keep it in version control. It can also look up existing templates, devices, device groups and VPN servers to use their ids elsewhere.',
    '',
    '## What you need', '',
    '1. **Terraform** 1.0 or later.',
    '2. **The controller URL**, e.g. `https://controller.example.com`.',
    '3. **An API key** from **Administration › API Keys › Add API key**:',
    '   - **Organization**: the one Terraform will manage. A key works only inside its own organization.',
    '   - **Access**: **Read-only** for lookups, **Read & write** to create and change templates.',
    '   - **Permission groups**: one that may add and change templates (e.g. **Administrator**).',
    '   - Copy the key when it is shown — it is shown once. It starts with `nxk_`.',
    '',
    '<Callout type="warn">Treat the API key like a password: keep it in your CI secret store or an environment variable, never in a `.tf` file or in git. Revoke it on the **API Keys** page if it leaks; **Rotate secret** issues a new one.</Callout>',
    '',
    '## Set up the provider', '',
    '```hcl',
    'terraform {',
    '  required_providers {',
    '    nexapp = { source = "nexapp/nexapp" }',
    '  }',
    '}',
    '',
    'provider "nexapp" {}',
    '```',
    '',
    '```bash',
    'export NEXAPP_URL=https://controller.example.com',
    'export NEXAPP_API_KEY=nxk_...',
    'terraform init',
    '```',
    '',
    '<Callout type="info">Until the provider is published on the Terraform Registry, Nexapp support provides the provider and the one-line setting to install it.</Callout>',
    '',
    '| Setting | Environment variable | Meaning |',
    '| --- | --- | --- |',
    '| `url` | `NEXAPP_URL` | Controller URL |',
    '| `api_key` | `NEXAPP_API_KEY` | The API key |',
    '| `insecure` | `NEXAPP_INSECURE` | `true` only for a controller with a self-signed certificate |',
    '',
    '## Create a template', '',
    '```hcl',
    'resource "nexapp_template" "ntp" {',
    '  name         = "ntp-servers"',
    '  organization = "<organization id>"',
    '',
    '  config = jsonencode({',
    '    ntp = {',
    '      enabled = true',
    '      server  = ["{{ ntp_primary }}", "1.in.pool.ntp.org"]',
    '    }',
    '  })',
    '',
    '  default_values = jsonencode({',
    '    ntp_primary = "0.in.pool.ntp.org"',
    '  })',
    '}',
    '```',
    '',
    '| Argument | Required | Meaning |',
    '| --- | --- | --- |',
    '| `name` | yes | Template name |',
    '| `organization` | yes | Organization id — must be the API key’s organization. Changing it creates a new template. |',
    '| `config` | yes | The template configuration as JSON (`jsonencode({...})`). Key order and spacing do not count as a change. |',
    '| `default_values` | no | Default values for the template’s `{{ variables }}`, as JSON |',
    '| `backend` | no | Default `netjsonconfig.OpenWrt` |',
    '',
    'Read-only results: `id`, `device_count` (devices using the template) and `locked`.',
    '',
    'Run `terraform plan` to see what will change, then `terraform apply`. The template appears on the **Templates** page like any other.',
    '',
    '## What Terraform will not do', '',
    'A template change reaches every device that uses it at once. To keep that safe:',
    '',
    '- A template Terraform creates is never **default** or **required**, so it is not attached to any device automatically. You attach it to devices on the **Templates** page when you are ready.',
    '- Terraform changes or deletes a template **only while no device uses it**. Once it is in use, `terraform plan` stops with a message, and the change is made on the **Templates** page, which can roll it out in stages (pilot devices first).',
    '- A template that someone has **locked** on the **Templates** page, or one with a staged rollout running, is not changed. Terraform shows who locked it.',
    '',
    '## Use an existing template', '',
    'Bring a template that already exists under Terraform with its id (from the template’s page):',
    '',
    '```bash',
    'terraform import nexapp_template.ntp <template id>',
    '```',
    '',
    'Then write the matching block; `terraform plan` shows any difference.',
    '',
    '## Look things up', '',
    '| Data source | Finds | By |',
    '| --- | --- | --- |',
    '| `nexapp_template` | One template, with its config | `id`, or `name` (+ `organization`) |',
    '| `nexapp_templates` | All templates of the organization | optional `organization`, `kind` |',
    '| `nexapp_device` | One device: model, status, templates | `id`, or `name` (+ `organization`) |',
    '| `nexapp_device_group` | One device group | `id`, or `name` (+ `organization`) |',
    '| `nexapp_vpn` | One VPN server | `id`, or `name` (+ `organization`) |',
    '',
    '```hcl',
    'data "nexapp_device" "branch" {',
    '  name = "Branch-Mumbai-01"',
    '}',
    '',
    'output "branch_model" {',
    '  value = data.nexapp_device.branch.model',
    '}',
    '```',
    '',
    'Device keys and VPN secrets are never returned.',
    '',
    '<Callout type="warn">Terraform saves what it manages in its **state file** (`terraform.tfstate`), including template configs, in plain text. Keep state in a secured remote backend, not in git.</Callout>',
    '',
    '## When it does not work', '',
    ...rows([
      ['“Invalid API key” / “revoked” / “expired”', 'The key is wrong, revoked or past its expiry', 'Create a new key on the **API Keys** page and update `NEXAPP_API_KEY`.'],
      ['“This API key is read-only.”', 'A Read-only key tried to create or change', 'Use a **Read & write** key.'],
      ['“…this API key belongs to …”', 'The key is for another organization', 'Use a key of the organization in `organization`.'],
      ['“Template is in use”', 'Devices use the template', 'Make the change on the **Templates** page (staged rollout), or detach it first.'],
      ['“This template is locked by …”', 'Someone locked it on the **Templates** page', 'Ask them to unlock it.'],
      ['“cannot reach the controller”', 'Wrong URL, network, or a self-signed certificate', 'Check `NEXAPP_URL`; for a self-signed certificate set `NEXAPP_INSECURE=true`.'],
    ]),
  ].join('\n');
}

/** The section's landing page. */
export function integrationsOverview(pages: { label: string; href: string; key: string }[]): string {
  return [
    'Connect the controller to the systems your team already uses. Each integration is set up per organization by its administrators, and each has a **Test** button that checks the connection without sending a real alert.',
    '',
    '| Integration | What it does |',
    '| --- | --- |',
    ...pages.map((p) => `| [${p.label}](${p.href}) | ${INTEGRATION_SUMMARY[p.key] ?? ''} |`),
    '',
    '## Alerts', '',
    'ServiceNow, ERPNext, Kafka, SMS and Webhooks all receive the same alerts you see in **Email & Alerts** — device down and up, WAN, tunnel, BGP, SLA and more. You choose which alert types each connection gets. A problem and its recovery are linked, so a ticket opened for a problem is resolved when the device recovers.',
    '',
    '## Automation', '',
    '**Terraform** manages configuration templates as code, through an API key from **Administration › API Keys**. The full API reference is at `/api/v1/docs/` on your controller (sign in first).',
    '',
    '<Callout type="info">Passwords, tokens and keys entered for an integration are stored encrypted and never shown again — to change one, enter it again.</Callout>',
    '',
  ].join('\n');
}
