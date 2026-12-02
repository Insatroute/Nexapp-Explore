/**
 * The screenshot section of a generated page.
 *
 * Screenshots are the one part of this handbook that cannot be read from
 * source — they have to come from a running controller — so every section that
 * wants them needs the same three behaviours, and they were being written
 * again per section:
 *
 *   - show only what is BOTH declared here and present on disk, because an
 *     undeclared image has no caption and renders with an empty `alt`;
 *   - say what is still missing, so an empty slot is visible rather than a
 *     picture nobody notices the absence of;
 *   - report an image on disk that nothing declares, which is how a captured
 *     screenshot silently never appears.
 *
 * `renderNotes` in guide-admin.ts has its own copy covering the sections built
 * on AdminNotes. This one serves the generators that are not — Policy Engine
 * and Firmware — rather than making a third.
 *
 * Not to be confused with `page-shots.ts`, which is a different helper for the
 * devices/vpn/templates guides.
 */
import { readdir } from 'node:fs/promises';
import * as path from 'node:path';
import { APP_ROOT } from './config.ts';

export interface Shot {
  /** File name under `public/img/<root>/<dir>/`. */
  file: string;
  alt: string;
  /**
   * The caption, and before the file exists, the brief for whoever takes it.
   *
   * Those two are rarely the same sentence — a brief says what to capture, a
   * caption says what is on screen — so re-read it against the real image once
   * one lands. It is wrapped in `*…*` when rendered, so an asterisk inside
   * closes the emphasis early; and a bare `<word>` is read by MDX as a tag.
   * Use quotes and bold instead of either.
   */
  what: string;
  /**
   * Place this picture inside the numbered step with exactly this heading,
   * instead of in the Screenshots section at the foot of the page.
   *
   * A step shot earns its place only where the step is a DIFFERENT screen. The
   * Policy Engine's steps are sections of one scrolling drawer, so a picture
   * per step would be the same drawer at eight scroll positions; Firmware's
   * are genuinely different screens, because the image-upload panel does not
   * exist until the build is saved.
   */
  step?: string;
}

/**
 * @param heading `##` for a page whose sections are top level, `###` where the
 *   screenshots sit under one.
 */
export async function shotSection(
  root: string,
  dir: string,
  shots: Shot[],
  warn: (m: string) => void,
  heading = '###',
): Promise<string[]> {
  // `dir` is empty for a section that is a single page, e.g. Firmware.
  const url = dir ? `${root}/${dir}` : root;
  const rel = path.join('public', 'img', url);
  const have = new Set(await readdir(path.join(APP_ROOT, rel)).catch(() => [] as string[]));
  for (const f of have) {
    if (!shots.some((s) => s.file === f)) warn(`${rel}/${f} is not declared, so it is never shown`);
  }
  const own = shots.filter((s) => !s.step);
  const placed = own.filter((s) => have.has(s.file));
  const missing = own.filter((s) => !have.has(s.file));

  // A reader cannot act on a screenshot we have not taken, and saying so on
  // the page put a warning triangle, and our own talk of credentials and
  // production data, in front of someone trying to configure a router. The
  // outstanding list is for whoever is capturing, so it goes to the build log
  // where they will see it, and a page with no pictures simply has no
  // Screenshots section.
  for (const s of missing) warn(`${rel}/${s.file} not captured yet — ${s.what}`);
  if (!placed.length) return [];

  const L = [`${heading} Screenshots`, ''];
  for (const s of placed) {
    L.push(`<img src="/kb/img/${url}/${s.file}" alt=${JSON.stringify(s.alt)} />`, '', `*${s.what}*`, '');
  }
  return L;
}

/**
 * The step-placed pictures for one page, keyed by the step heading they belong
 * inside. A caller renders `map.get(title) ?? []` after the step's body.
 *
 * A step naming a file that is not on disk is reported rather than rendered,
 * for the same reason an undeclared image is: an empty figure is worse than no
 * figure, and silence is worse than either.
 */
export async function stepFigures(
  root: string,
  dir: string,
  shots: Shot[],
  warn: (m: string) => void,
): Promise<Map<string, string[]>> {
  const url = dir ? `${root}/${dir}` : root;
  const rel = path.join('public', 'img', url);
  const have = new Set(await readdir(path.join(APP_ROOT, rel)).catch(() => [] as string[]));
  const out = new Map<string, string[]>();
  for (const s of shots) {
    if (!s.step) continue;
    if (!have.has(s.file)) {
      warn(`${rel}/${s.file} not captured yet — ${s.what}`);
      continue;
    }
    out.set(s.step, [
      '',
      `<img src="/kb/img/${url}/${s.file}" alt=${JSON.stringify(s.alt)} />`,
      '',
      `*${s.what}*`,
    ]);
  }
  return out;
}
