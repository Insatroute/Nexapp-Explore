/**
 * Configuration › Config Compare: the task guide.
 *
 * The facts extractor sees this page's calls (pull, save, compare, the three
 * history lists) but not the order they only make sense in, so without this the
 * page listed verbs and columns and nothing a reader could follow. The order is
 * fixed by the page itself: a compare needs a successful pull on one side and a
 * saved config on the other, and a saved config can only be made from a pull.
 *
 * Read from `frontend/src/pages/ConfigCompare.jsx` (pull/save/compare handlers,
 * PRESETS, POLL_MS × MAX_POLLS, the offline confirm, the Saved & history lists).
 * Screenshots go in `public/img/config-compare/`; a step names the one it shows.
 */
import { stepFigures, shotSection, type Shot } from './shots.ts';

const SHOTS: Shot[] = [
  {
    file: 'pull.png', alt: 'A pulled running config',
    what: 'A pull of the running config: the device bar shows it **Online** with its management IP and model, and the config opens below with its line count. The name is filled in already — press **Save config**, or one of **Baseline**, **Pre-change**, **Post-change** first.',
    step: 'Pull the running config',
  },
  {
    file: 'diff.png', alt: 'The differences between two configs',
    what: '**Compare** done: the counts read +0 −0 ~2 =3203 — nothing added or removed, two lines changed, the rest identical. The pull is on the left, the saved config on the right.',
    step: 'Read the differences',
  },
  {
    file: 'saved.png', alt: 'The Saved configs list',
    what: '**Saved & history › Saved configs** — every config kept for this device, with when it was saved and how many lines it holds. The row menu opens or deletes one.',
    step: 'Find it again later',
  },
  {
    file: 'start.png', alt: 'Config Compare before anything is saved',
    what: 'A device with a pull but nothing saved yet: **Saved config** reads “No saved configs yet”, so **Compare** stays disabled until one is kept.',
  },
];

const warn = (m: string) => console.log(`  config-compare: ${m}`);

export async function configCompareGuide(): Promise<string> {
  const figures = await stepFigures('config-compare', '', SHOTS, warn);
  const fig = (title: string) => figures.get(title) ?? [];
  const L: string[] = [];

  L.push(
    '', '## Comparing a device against a known-good config', '',
    'Three steps, and they only work in this order: **pull** the configuration from the router, **save** one pull as the reference, then **compare** a later pull against it. Nothing on this page changes the router — a pull only reads its configuration.',
    '',
    'Use it before and after a maintenance window or firmware upgrade, or whenever a device behaves differently and you want to know what moved.',
    '',
  );

  L.push('### 1. Pull the running config', '', '<Steps>', '');
  L.push(
    '<Step>', '', '### Choose the device', '',
    'Pick it from **Device**. The list follows the organization chosen at the top of the screen. The bar under it shows whether the device is **Online**, its **management IP** and model — a pull reaches the device over that address.',
    '',
    '</Step>', '',
    '<Step>', '', '### Pull the running config', '',
    'Leave **Config type** on **Running config** and press **Pull config**. The controller connects to the router over SSH and reads `nxp -c "show running-config"` — the same text you would see on the router, with passwords and keys shown as `***masked***`.',
    '',
    'The page waits up to a minute for the answer. If the device is shown as offline you are asked first, because the pull will most likely time out; you can still go ahead if you know it is back.',
    '',
    'When it arrives the config opens below, with **Find**, **Copy** and **Download** (a `.txt` named after the device, config type and time).',
    '',
    ...fig('Pull the running config'),
    '</Step>', '', '</Steps>', '',
  );

  L.push('### 2. Save it as the reference', '', '<Steps>', '');
  L.push(
    '<Step>', '', '### Name it and save', '',
    'Under the pulled config is a name box, already filled with the config type and its time, e.g. **Running config — 02/12/2026, 11:58 AM**. Press **Baseline**, **Pre-change** or **Post-change** to put that word in front instead, then **Save config**.',
    '',
    'Names keep the time stamp on purpose: a list of saved configs then reads as a timeline, and a device cannot have two saved configs with the same name.',
    '',
    '</Step>', '',
    '<Step>', '', '### Find it again later', '',
    'Saved configs are listed under **Saved & history › Saved configs**, with when each was saved and the number of lines it holds. Use the row menu to **Open config** or **Delete** it. Deleting removes the stored copy only; it cannot be undone.',
    '',
    '**History** next to it lists every pull made from this device, successful or not — a failed pull stays there with its reason.',
    '',
    ...fig('Find it again later'),
    '</Step>', '', '</Steps>', '',
  );

  L.push('### 3. Compare', '', '<Steps>', '');
  L.push(
    '<Step>', '', '### Choose both sides', '',
    'On **Pull & compare**, choose a pull under **Pulled from the device** and a saved config under **Saved config**, then press **Compare**. Only successful pulls are offered. **Compare** stays disabled until both are chosen.',
    '',
    '</Step>', '',
    '<Step>', '', '### Read the differences', '',
    'The two configs open side by side, the pull on the left and the saved config on the right, with a count above them:',
    '',
    '| Count | Means |',
    '| --- | --- |',
    '| **+** | Lines only in the right-hand config |',
    '| **−** | Lines only in the left-hand config |',
    '| **~** | Lines present on both sides but different |',
    '| **=** | Lines that are the same |',
    '',
    'Each side has its own **Find** box. The padlock between the panes ties their scrolling together, so line 1,200 on the left stays beside line 1,200 on the right. **Config** and **Diff** switch the panel between the plain config and this comparison; **Expand** lifts the panel’s height limit so a long stretch can be read by scrolling the page.',
    '',
    'If nothing differs you are told so, and every line counts as unchanged.',
    '',
    ...fig('Read the differences'),
    '</Step>', '', '</Steps>', '',
  );

  L.push(
    '<Callout type="info">The first line of every pull carries the time it was taken (`date=…`), so two pulls of an unchanged device still differ by that one line. A **~1** or **~2** made only of header lines means the configuration itself has not changed.</Callout>',
    '',
  );

  L.push(
    '## When it does not work', '',
    '| What you see | Why | What to do |',
    '| --- | --- | --- |',
    '| The pull runs for about a minute, then says the device did not answer | The controller could not reach the device over SSH | Check the device is **Online** and its management IP answers. The pull may still finish: look in **History** a moment later. |',
    '| **Pull failed:** followed by a reason | The router refused or could not be reached — for example missing SSH credentials | Act on the reason shown; credentials are set on the device’s **Credentials** tab. |',
    '| “This device already has a saved config called …” | Names are unique per device | Change the name and save again. |',
    '| **Compare** is greyed out | One side is empty | Pull the device, and save a config, so each list has something to choose. |',
    '| No devices in the list | The organization picked at the top has none | Pick another organization, or **All organizations**. |',
    '',
  );

  L.push(...(await shotSection('config-compare', '', SHOTS, warn, '##')));
  return L.join('\n');
}
