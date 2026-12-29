#!/usr/bin/env node
/**
 * check-elite-tokens.mjs — Elite Education token guard (plan §13.4)
 *
 * 1. Raw colors (#hex, rgb(), rgba(), hsl(), hsla()) are legal ONLY in
 *    packages/frontend/src/styles/elite.tokens.css. Fails on any occurrence
 *    in src/components/elite/** or src/pages/public/** (code, CSS, comments,
 *    Tailwind arbitrary values like bg-[#891526]). Token references such as
 *    rgb(var(--ee-bordo) / 0.5) are allowed. Static assets in public/
 *    (SVGs etc.) are not scanned.
 * 2. Sanity: elite.tokens.css defines the 7 brand tokens with the approved
 *    values from the brief (so a drifted palette is caught).
 *
 * Usage:  node scripts/uiux/check-elite-tokens.mjs
 * Exit:   0 = clean, 1 = violations (file:line printed)
 * Safety: read-only.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const fe = path.join(root, 'packages/frontend');
const TOKEN_FILE = path.join(fe, 'src/styles/elite.tokens.css');
const SCAN_DIRS = ['src/components/elite', 'src/pages/public'];

// hex: not preceded by a word char, "/" or "&" (URL anchors like /services#be, HTML entities)
const RAW = /(?<![\w/&])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])|\b(?:rgba?|hsla?)\s*\((?!\s*var\()/g;

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

const errors = [];
let scanned = 0;
for (const d of SCAN_DIRS) {
  for (const file of walk(path.join(fe, d))) {
    if (!/\.(tsx?|jsx?|mjs|css|scss|mdx?)$/.test(file)) continue;
    scanned++;
    fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      for (const m of line.matchAll(RAW)) {
        errors.push(`${path.relative(root, file)}:${i + 1}: raw color "${m[0]}" — use an ee-* class or var(--ee-*) from elite.tokens.css.`);
      }
    });
  }
}

// Palette sanity (brief, 2026-12-29). Tokens are stored as RGB triplets.
const BRAND = {
  'ee-bordo': '#891526', 'ee-bordo-deep': '#650D1C', 'ee-terracotta': '#D65B45',
  'ee-champagne': '#D5B16D', 'ee-cream': '#F8F5F0', 'ee-white': '#FFFFFF', 'ee-ink': '#292629',
};
if (!fs.existsSync(TOKEN_FILE)) {
  errors.push(`${path.relative(root, TOKEN_FILE)}: missing token file.`);
} else {
  const css = fs.readFileSync(TOKEN_FILE, 'utf8');
  for (const [name, hex] of Object.entries(BRAND)) {
    const m = css.match(new RegExp(`--${name}:\\s*(\\d+)\\s+(\\d+)\\s+(\\d+)\\s*;`));
    const want = [1, 3, 5].map((o) => parseInt(hex.slice(o, o + 2), 16)).join(' ');
    if (!m) errors.push(`elite.tokens.css: --${name} missing or not an "R G B" triplet.`);
    else if (m.slice(1).join(' ') !== want) errors.push(`elite.tokens.css: --${name} is "${m.slice(1).join(' ')}", brief says ${hex} (${want}).`);
  }
}

if (errors.length) {
  console.error(`\nElite token guard: ${errors.length} violation(s)\n` + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}
console.log(`Elite token guard passed (${scanned} file(s) scanned, brand palette intact).`);
