#!/usr/bin/env node
/**
 * compare-homepage-mock.mjs — pixel comparison of the live homepage vs the
 * reference mockup (plan §9).
 *
 *   1. Renders docs/redesign/reference/homepage-mock.jpg in a blank 1536×1024
 *      page and screenshots it to PNG (Chromium decodes the JPEG, so no JPEG
 *      decoder dependency is needed).
 *   2. Opens the site at 1536×1024, DPR 1, reducedMotion=reduce, animations and
 *      transitions disabled by injected CSS, waits for document.fonts.ready,
 *      optionally opens a nav dropdown (--state), screenshots the viewport.
 *   3. pixelmatch (threshold 0.1) over the full frame AND outside the mask
 *      rectangles from scripts/uiux/homepage-mock-masks.json (photo /
 *      illustration regions that can never match without the source asset).
 *   4. Writes mock.png, actual.png, diff.png, summary.json to
 *      docs/redesign/reference/diff/[<state>/] (git-ignored).
 *
 * Usage:
 *   node scripts/uiux/compare-homepage-mock.mjs [--url=http://localhost] \
 *        [--path=/?lng=sr] [--state=default|dropdown-usluge|dropdown-guide] \
 *        [--masks=scripts/uiux/homepage-mock-masks.json] [--max=3]
 *   env: SITE_URL overrides the default URL.
 *
 * Dropdown contract (navigation components MUST provide these attributes):
 *   [data-nav-trigger="usluge"]       — Usluge top-level trigger
 *   [data-nav-trigger="elite-guide"]  — Elite Guide top-level trigger
 * The script hovers the trigger and waits 400ms for the panel to settle.
 *
 * Exit: 0 when the outside-mask mismatch <= --max percent (default 3, the plan
 * target), 2 when above it, 1 on error. Safety: read-only for the app; writes
 * only into the diff folder. Requires a running site (docker stack or
 * `npx vite preview`).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};

const WIDTH = 1536;
const HEIGHT = 1024;
const baseUrl = arg('url', process.env.SITE_URL || 'http://localhost').replace(/\/$/, '');
// Default to Serbian: the mock is in Serbian (?lng= is read by i18next's detector).
const pagePath = arg('path', '/?lng=sr');
const state = arg('state', 'default');
const maxPct = Number(arg('max', '3'));
const masksFile = path.resolve(root, arg('masks', 'scripts/uiux/homepage-mock-masks.json'));
const mockFile = path.join(root, 'docs/redesign/reference/homepage-mock.jpg');
const outDir = path.join(root, 'docs/redesign/reference/diff', state === 'default' ? '' : state);

const TRIGGERS = {
  'dropdown-usluge': '[data-nav-trigger="usluge"]',
  'dropdown-guide': '[data-nav-trigger="elite-guide"]',
};
if (state !== 'default' && !TRIGGERS[state]) {
  console.error(`Unknown --state=${state}. Use default | ${Object.keys(TRIGGERS).join(' | ')}`);
  process.exit(1);
}

const masksJson = JSON.parse(fs.readFileSync(masksFile, 'utf8'));
// states[state] is either an array (added to the base masks) or
// { replaceBase: true, masks: [...] } (used instead of the base masks).
const stateMasks = (masksJson.states || {})[state];
const masks = Array.isArray(stateMasks)
  ? [...(masksJson.masks || []), ...stateMasks]
  : stateMasks?.replaceBase
    ? [...(stateMasks.masks || [])]
    : [...(masksJson.masks || []), ...(stateMasks?.masks || [])];

const NO_MOTION_CSS = `*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important;scroll-behavior:auto!important}`;

fs.mkdirSync(outDir, { recursive: true });
// Keep generated artifacts out of git without touching the root .gitignore.
const diffRoot = path.join(root, 'docs/redesign/reference/diff');
if (!fs.existsSync(path.join(diffRoot, '.gitignore'))) fs.writeFileSync(path.join(diffRoot, '.gitignore'), '*\n');
// Browser resolution: PW_CHANNEL env (e.g. "chrome") if set, otherwise the
// Playwright headless shell, then full Playwright Chromium, then system Chrome.
async function launch() {
  const attempts = process.env.PW_CHANNEL
    ? [{ channel: process.env.PW_CHANNEL }]
    : [{}, { channel: 'chromium' }, { channel: 'chrome' }];
  let lastErr;
  for (const opts of attempts) {
    try { return await chromium.launch(opts); } catch (err) { lastErr = err; }
  }
  throw new Error(`No usable Chromium. Run \`npx playwright install chromium\` or set PW_CHANNEL=chrome.\n${lastErr?.message?.split('\n')[0]}`);
}
const browser = await launch();
try {
  const context = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  });

  // (a) mock → PNG at exactly 1536×1024
  const mockPage = await context.newPage();
  const dataUrl = `data:image/jpeg;base64,${fs.readFileSync(mockFile).toString('base64')}`;
  await mockPage.setContent(
    `<html><body style="margin:0;background:#fff"><img id="m" src="${dataUrl}" width="${WIDTH}" height="${HEIGHT}" style="display:block"></body></html>`,
  );
  await mockPage.waitForFunction(() => document.getElementById('m')?.complete);
  const mockPng = path.join(outDir, 'mock.png');
  await mockPage.screenshot({ path: mockPng, clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT } });
  await mockPage.close();

  // (b) live site
  const page = await context.newPage();
  const target = `${baseUrl}${pagePath}`;
  const res = await page.goto(target, { waitUntil: 'networkidle', timeout: 60_000 });
  if (!res || !res.ok()) throw new Error(`GET ${target} → ${res ? res.status() : 'no response'}`);
  await page.addStyleTag({ content: NO_MOTION_CSS });
  await page.evaluate(() => document.fonts.ready);
  if (state !== 'default') {
    const trigger = page.locator(TRIGGERS[state]).first();
    if ((await trigger.count()) === 0) throw new Error(`Dropdown trigger ${TRIGGERS[state]} not found on ${target}`);
    await trigger.hover();
    await page.waitForTimeout(400);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  const actualPng = path.join(outDir, 'actual.png');
  await page.screenshot({ path: actualPng, clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT } });

  // (c) pixelmatch
  const a = PNG.sync.read(fs.readFileSync(mockPng));
  const b = PNG.sync.read(fs.readFileSync(actualPng));
  const diff = new PNG({ width: WIDTH, height: HEIGHT });
  const total = pixelmatch(a.data, b.data, diff.data, WIDTH, HEIGHT, { threshold: 0.1 });

  const masked = new Uint8Array(WIDTH * HEIGHT);
  for (const m of masks) {
    for (let y = Math.max(0, m.y); y < Math.min(HEIGHT, m.y + m.height); y++) {
      for (let x = Math.max(0, m.x); x < Math.min(WIDTH, m.x + m.width); x++) masked[y * WIDTH + x] = 1;
    }
  }
  // pixelmatch paints mismatches in its diffColor (255,0,0 by default).
  let outsideMismatch = 0;
  let outsidePixels = 0;
  for (let i = 0; i < WIDTH * HEIGHT; i++) {
    const isDiff = diff.data[i * 4] === 255 && diff.data[i * 4 + 1] === 0 && diff.data[i * 4 + 2] === 0;
    if (masked[i]) {
      // tint masked pixels blue so the mask is visible in diff.png
      diff.data[i * 4] = Math.round(diff.data[i * 4] * 0.5);
      diff.data[i * 4 + 2] = Math.min(255, diff.data[i * 4 + 2] + 90);
      continue;
    }
    outsidePixels++;
    if (isDiff) outsideMismatch++;
  }
  fs.writeFileSync(path.join(outDir, 'diff.png'), PNG.sync.write(diff));

  const pct = (n, d) => Number(((n / d) * 100).toFixed(2));
  const summary = {
    generatedAt: new Date().toISOString(),
    url: target,
    state,
    viewport: { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 },
    threshold: 0.1,
    masks,
    mismatch: {
      overallPct: pct(total, WIDTH * HEIGHT),
      overallPixels: total,
      outsideMasksPct: pct(outsideMismatch, outsidePixels),
      outsideMasksPixels: outsideMismatch,
    },
    targetOutsideMasksPct: maxPct,
    pass: pct(outsideMismatch, outsidePixels) <= maxPct,
  };
  fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
  console.log(`Homepage vs mock [${state}] — overall ${summary.mismatch.overallPct}% · outside masks ${summary.mismatch.outsideMasksPct}% (target ≤ ${maxPct}%)`);
  console.log(`Artifacts: ${path.relative(root, outDir) || '.'}/{mock,actual,diff}.png, summary.json`);
  process.exitCode = summary.pass ? 0 : 2;
} catch (err) {
  console.error(`compare-homepage-mock failed: ${err.message}`);
  process.exitCode = 1;
} finally {
  await browser.close();
}
