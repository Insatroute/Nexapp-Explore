/**
 * The task guide for configuration templates.
 *
 * Templates have two creation surfaces — a four-step wizard and the advanced
 * form — and they are not alternatives to describe interchangeably: the wizard
 * is the default and the advanced form is also the edit screen, so anyone who
 * creates through the wizard meets the other one the first time they change
 * something. Both are covered here for that reason.
 */
import { readTemplateFacts } from './extract-templates.ts';
import { describeField } from './read-form-fields.ts';
import { cell } from './mdx.ts';
import { shotSection } from './page-shots.ts';
import { existsSync } from 'node:fs';
import * as path from 'node:path';
import { APP_ROOT } from './config.ts';


export async function templatesGuide(): Promise<string> {
  const t = await readTemplateFacts();
  if (!t) return '';

  const vpnPurpose = t.purposes.find((p) => p.key === 'vpn');
  const blank = t.purposes.find((p) => !p.sections.length);
  const L: string[] = [];

  L.push('', '## Creating a template', '');
  L.push(
    'A walk through building a configuration template end to end. The card above says where the page is and who may open it; this is how to use it.',
    '',
    `There are two ways in, and they produce the same record. **Add template** opens a ${t.steps.length}-step wizard for people who do not know the field names. **Switch to advanced form** is that same payload directly — and it is also the screen you land on when you edit an existing template, so it is worth knowing even if you always create through the wizard.`,
    '',
  );

  // ---- 2. prerequisites
  L.push(
    '### Before you start',
    '',
    '- You need the permission named on the card above.',
    '- **Know which devices this is for.** A template can be shared across organizations or belong to one, and that cannot be worked out later from the configuration itself.',
    '- **Decide whether it should apply on its own.** A template can attach to new devices automatically, and it can be made impossible to detach. Both are decisions about blast radius, not formatting.',
  );
  if (vpnPurpose) {
    L.push(
      `- For a **${cell(vpnPurpose.title)}** template, the VPN server must already exist. The template names exactly one and cannot be saved without it — so create the server first.`,
    );
  }
  L.push('');

  // ---- 4a. the wizard
  // A stepper rather than a numbered list: this is the part of the page someone
  // reads with the console open beside them. Each step is the actions in order,
  // then the picture of that step — taken on the live console with nothing saved.
  const fig = (file: string, alt: string, caption: string) =>
    existsSync(path.join(APP_ROOT, 'public', 'img', 'network', 'templates', file))
      ? [`<img src="/kb/img/network/templates/${file}" alt=${JSON.stringify(alt)} />`, '', `*${caption}*`, '']
      : [];
  const vpnT = vpnPurpose ? cell(vpnPurpose.title) : 'Connect to a VPN';
  const blankT = blank ? cell(blank.title) : 'Start from blank';
  L.push('### Create one with the wizard', '', '<Steps>', '');
  t.steps.forEach((s, i) => {
    L.push('<Step>', '', `### ${cell(s)}`, '');
    if (i === 0) {
      L.push(
        '1. Open **Network › Configuration › Templates** and press **Add template**.',
        `2. Pick the card closest to what the template is for. **${vpnT}** is selected when the wizard opens. Every choice stays editable later, and each one pre-selects a different set of configuration sections:`,
        '',
        '<Cards>',
      );
      for (const p of t.purposes) {
        const extra = p.sections.length ? ` Offers ${p.sections.length} sections.` : '';
        L.push(`  <Card title="${cell(p.title)}" description="${cell(p.desc + extra)}" />`);
      }
      L.push('</Cards>', '', '3. Press **Continue ›**.', '');
      L.push(...fig('wizard.png', 'Step 1, Purpose', `Step 1 of 4 — Purpose, with ${vpnT} selected.`));
    } else if (i === 1) {
      L.push(
        '1. **Template name** (required) — what the template is called in the list, for example `Branch VPN access`. Until it is filled in, *Required.* shows under the field and **Continue** stays disabled.',
        '2. **Organization** — starts at **Shared (all organizations)**, which makes the template available to every organization. Pick one to keep it to that organization.',
        '3. **Apply automatically?** — **Yes, to new devices** is selected at the start: the template is auto-assigned to every device that registers from now on. Choose **No, assign manually** to attach it to devices yourself.',
        '4. Press **Continue ›**.',
        '',
      );
      L.push(...fig('wizard-target.png', 'Step 2, Target', 'Step 2 of 4 — Target: the name filled in, shared across organizations, applying to new devices.'));
    } else if (i === 2) {
      L.push(
        `**For a ${vpnT} template** the step is titled **VPN settings** and asks only for what this type needs:`,
        '',
        '1. **VPN server** (required) — the server the devices join. If the list is empty, the step says *No VPN servers configured yet* with a link to create one; **Continue** stays disabled until a server is chosen.',
        '2. **Provisioning** — *Generate a certificate and key per device* is ticked by default, so each device gets its own credentials. Untick it only when the devices already carry credentials issued elsewhere.',
        '3. Press **Continue ›**.',
        '',
      );
      L.push(...fig('wizard-settings-vpn.png', 'Step 3, VPN settings', 'Step 3 of 4 — VPN settings: a VPN server chosen, a certificate and key generated per device.'));
      L.push(
        '**For the other purposes** the step lists the configuration sections that purpose offers:',
        '',
        '1. Tick each section the template should carry. A ticked section opens its real form right below the list, the same form the advanced editor uses.',
        `2. You can leave everything unticked on **Standard settings** or **Network & interfaces**: the template is then saved with a small starter configuration (NTP on, using \`pool.ntp.org\`, for Standard settings; an empty interface list for Network & interfaces). **${blankT}** has no starter, so it shows every section the editor offers, grouped by category, and needs at least one ticked — until then it says *Choose at least one section* and **Continue** stays disabled.`,
        '3. Press **Continue ›**.',
        '',
      );
      L.push(...fig('wizard-settings-sections.png', 'Step 3, sections', 'Step 3 of 4 for Standard settings — the sections it offers: General, NTP settings, LEDs, SNMP, TR-069 and Files.'));
    } else {
      L.push(
        'Nothing has been saved yet; this step shows what will be created.',
        '',
        '1. Check each row: **Purpose**, **Name**, **Organization**, **Auto-apply**, then **VPN server** for a VPN template or **Sections** for the others, and **Type** — *VPN-client* or *Generic*, set by the purpose. **Edit** on a row jumps back to the step that sets it.',
        '2. With auto-apply on, the note under the table says the template will be pushed to **every new device** (in its organization, if it has one). Devices that already exist are not affected.',
        '3. Press **Create template**. The wizard confirms with *Template created* and offers **Open advanced editor** and **Back to templates**.',
        '',
      );
      L.push(...fig('wizard-review.png', 'Step 4, Review', 'Step 4 of 4 — Review, just before Create template.'));
    }
    L.push('</Step>', '');
  });
  L.push('</Steps>', '');

  // ---- 4b. the advanced form
  L.push(
    '### Or use the advanced form',
    '',
    '**Switch to advanced form** skips the wizard and edits the record itself. It is the right choice when you already know the shape of the configuration, and it is the only way to edit a template once it exists.',
    '',
    'Its starting values differ from the wizard’s: **Type** starts at *Generic*, and **Enabled by default** (apply to new devices) and **Required** start unticked. Sections are added from the **Configuration menu** tabs (System, Network, Routing, VPN, Firewall, QoS, HA, Security), and **JSON** at the top shows the same configuration as text.',
    '',
    'Its JSON editor and its forms are two views of one value — editing either updates the other, and the whole thing is validated against the backend schema when you save.',
    '',
  );
  L.push(...fig('advanced-form.png', 'The advanced form', 'The advanced form for a new template — identity, behaviour, default values and the configuration menu.'));

  // ---- 5. fields
  L.push('### Every field on the advanced form', '', '| Field | Required | What it is |', '| --- | --- | --- |');
  for (const f of t.fields) {
    const d = describeField(f);
    L.push(`| ${cell(f.label)} | ${f.required ? '**yes**' : 'no'} | ${d ? cell(d) : '—'} |`);
  }
  L.push(
    '',
    '**Type** is the field the rest hang off: a VPN-client template gains the VPN server field and issues a certificate per device, while a generic one has neither. **Backend** decides which configuration sections exist at all.',
    '',
  );

  // ---- 6. saving
  L.push(
    '### Saving and validation',
    '',
    'The wizard gates each step rather than failing at the end — **Continue** is disabled until that step is satisfied, so you cannot reach Review with a template that will not save.',
    '',
    'Two rules are worth knowing because they are enforced twice, in the model and again in the API:',
    '',
    '- **The configuration cannot be empty.** Posting an empty one comes back as *“The configuration field cannot be empty.”* Every curated purpose carries a minimal, schema-valid starter so an untouched Settings step still saves; a blank template has no starter, which is why it must carry a section of its own.',
    '- **A VPN-client template must name a VPN server.** The type is what makes the field required.',
    '',
    'In the advanced form the JSON is parsed as you type — a syntax error is reported inline and blocks saving — and the server validates the result against the backend schema.',
    '',
  );

  // ---- 7 + 8
  L.push(
    '### How it reaches devices, and what to expect',
    '',
    'A template is not configuration until it is attached to a device, and there are three ways that happens:',
    '',
    '1. **Automatically**, if it is marked to apply to new devices — every new device in its organization picks it up.',
    '2. **By hand**, from a device’s own configuration.',
    '3. **Permanently**, if it is marked as required — a device that has it cannot have it removed.',
    '',
    'The template is rendered per device at push time, with that device’s own variables filled in, so one template produces different configuration on each router.',
    '',
    'Afterwards the list row shows its type, backend, the VPN it names, both flags, and **Applied on** — the number of devices carrying it. That count is the useful one: a template applied on zero devices is doing nothing, and the column exists so that is visible.',
    '',
  );

  // ---- 9
  L.push(
    '### Verify it is working',
    '',
    '1. Check **Applied on** in the list. If it is zero, nothing is using the template yet.',
    '2. Open a device that should have it and look at its configuration for the template by name.',
    '3. For a VPN-client template, confirm the device received its certificate — these are issued per device, not shared.',
    '',
  );

  // ---- 10
  L.push(
    '### Common problems',
    '',
    '| What you see | What it means | What to do |',
    '| --- | --- | --- |',
    '| **Continue** is greyed out | The current step is incomplete — the name on Target, or a VPN server or a section on Settings. | The disabled button is the wizard saying so; the missing piece is on the step you are on. |',
    '| “The configuration field cannot be empty.” | The template carries no configuration. | Add at least one section, or start from a purpose that includes a starter. |',
    '| The VPN server field will not let you continue | VPN-client templates must name one. | Choose a server, or create it first if none exists. |',
    '| Tags cannot be edited | They are read-only on this form by design. | Edit them in the admin view. |',
    '| The template saves but no device has it | Nothing has attached it. | Apply it to a device, or mark it to apply to new devices automatically. |',
    '| **Applied on** stays zero for an auto-applying template | That flag only catches devices added *after* it was set. | Attach it to the existing devices by hand. |',
    '| A device will not give up a template | It is marked required. | Required templates cannot be detached; change the flag first. |',
    '',
  );

  // ---- 11
  L.push(...(await shotSection('network/templates', [
    { file: 'list.png', what: 'The Templates tab — type, backend, VPN, tags, the Default and Required flags and how many devices each is applied on.', alt: 'The templates list' },
    { file: 'backups.png', what: 'The Backup templates tab — per-device configuration snapshots with their organization, source device, source and coverage.', alt: 'Backup templates' },
  ])));

  L.push(
    '---',
    '',
    '<small>Read from: `PURPOSES`, `PURPOSE_SECTIONS`, `STARTER`, `STEPS` and the step gating in `pages/TemplateWizard.jsx`; the field labels, hints and save path in `pages/TemplateForm.jsx`.</small>',
    '',
  );
  return L.join('\n');
}
