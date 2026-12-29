#!/usr/bin/env node
/**
 * check-elite-pages.mjs — Elite Education page styling guard (plan §13.4)
 *
 * Migrated public pages may only COMPOSE library components. Any visual
 * decision (color, font, size, radius, shadow, arbitrary value, inline visual
 * style) belongs in src/components/elite/**, where it is reused.
 *
 * Scans every file listed in scripts/uiux/elite-migrated-pages.json (the same
 * list eslint.config.js reads). Entries are paths relative to packages/frontend;
 * an entry ending in "/**" scans that directory recursively (P8 uses this).
 *
 * In each file it inspects string literals inside className=…, cn(…), cva(…),
 * clsx(…), twMerge(…) and allows only layout utilities (see ALLOWED below).
 *
 * Usage:  node scripts/uiux/check-elite-pages.mjs [--list]
 * Exit:   0 = clean, 1 = violations (file:line printed)
 * Safety: read-only.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const frontend = path.join(root, 'packages/frontend');
const listFile = path.join(root, 'scripts/uiux/elite-migrated-pages.json');
const { pages = [] } = JSON.parse(fs.readFileSync(listFile, 'utf8'));

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

const files = pages.flatMap((entry) => {
  if (entry.endsWith('/**')) return walk(path.join(frontend, entry.slice(0, -3)));
  const p = path.join(frontend, entry);
  if (!fs.existsSync(p)) {
    console.error(`elite-migrated-pages.json lists a missing file: ${entry}`);
    process.exitCode = 1;
    return [];
  }
  return [p];
}).filter((f) => /\.(tsx|ts|jsx|js)$/.test(f) && !/\.(stories|test|spec)\.[jt]sx?$/.test(f));

if (process.argv.includes('--list')) {
  console.log(files.map((f) => path.relative(root, f)).join('\n') || '(no migrated pages yet)');
  process.exit(0);
}

// Layout-only utilities. Matched against the bare utility (variant prefixes
// like md:, hover:, group-hover: and the !/- modifiers are stripped first).
const ALLOWED = [
  /^(flex|inline-flex|grid|inline-grid|block|inline-block|inline|hidden|contents|flow-root|table|sr-only|not-sr-only|visible|invisible|isolate|container)$/,
  /^flex-(row|col|row-reverse|col-reverse|wrap|wrap-reverse|nowrap|1|auto|initial|none)$/,
  /^(grow|shrink)(-0)?$/, /^basis-/,
  /^grid-(cols|rows|flow)-/, /^auto-(cols|rows)-/,
  /^(col|row)-(span|start|end|auto)/, /^(col|row)-span-/,
  /^gap(-[xy])?-/, /^space-[xy]-/,
  /^(justify|items|content|self|place)-/, /^order-/,
  /^(w|h|size|min-w|min-h|max-w|max-h)-/,
  /^-?m[trblxyse]?-/, /^p[trblxyse]?-/,
  /^(static|relative|absolute|fixed|sticky)$/, /^-?(inset|inset-[xy]|top|right|bottom|left|start|end)-/, /^z-/,
  /^overflow(-[xy])?-/, /^aspect-/, /^scroll-m[trblxy]?-/,
  /^text-(left|center|right|start|end|justify)$/,
];

const BAD_HINT = [
  [/^(text|bg|border|ring|outline|fill|stroke|from|via|to|decoration|divide|placeholder|accent|caret)-/, 'color/border/text utility'],
  [/^(font|leading|tracking|italic|not-italic|uppercase|lowercase|capitalize|underline)/, 'typography utility'],
  [/^rounded/, 'radius utility'],
  [/^(shadow|drop-shadow|opacity|blur|backdrop|bg-gradient)/, 'effect utility'],
];

const errors = new Set();
const lineOf = (src, idx) => src.slice(0, idx).split('\n').length;

/** From `start` (an opening ( or {), return the index after its balanced close. */
function balancedEnd(src, start) {
  let depth = 0;
  for (let i = start; i < src.length; i++) {
    const c = src[i];
    if (c === '"' || c === "'" || c === '`') { i = stringEnd(src, i) - 1; continue; }
    if (c === '(' || c === '{' || c === '[') depth++;
    else if (c === ')' || c === '}' || c === ']') { depth--; if (depth === 0) return i + 1; }
  }
  return src.length;
}
function stringEnd(src, i) {
  const q = src[i];
  for (let j = i + 1; j < src.length; j++) {
    if (src[j] === '\\') { j++; continue; }
    if (q === '`' && src[j] === '$' && src[j + 1] === '{') { j = balancedEnd(src, j + 1) - 1; continue; }
    if (src[j] === q) return j + 1;
  }
  return src.length;
}
/** All string literals (with absolute index) in src[from, to). */
function literals(src, from, to) {
  const out = [];
  for (let i = from; i < to; i++) {
    const c = src[i];
    if (c === '"' || c === "'" || c === '`') {
      const end = stringEnd(src, i);
      let body = src.slice(i + 1, end - 1);
      if (c === '`') {
        // static parts form the body; literals inside ${ ... } are inspected too
        body = '';
        for (let k = i + 1; k < end - 1; k++) {
          if (src[k] === '\\') { body += src[k] + (src[k + 1] ?? ''); k++; continue; }
          if (src[k] === '$' && src[k + 1] === '{') {
            const iEnd = balancedEnd(src, k + 1);
            out.push(...literals(src, k + 2, iEnd - 1));
            body += ' ';
            k = iEnd - 1;
            continue;
          }
          body += src[k];
        }
      }
      out.push({ body, index: i });
      i = end - 1;
    }
  }
  return out;
}

function checkClasses(file, src, body, index) {
  for (const raw of body.split(/\s+/).filter(Boolean)) {
    const rel = path.relative(root, file);
    const where = `${rel}:${lineOf(src, index)}`;
    if (raw.includes('[')) { errors.add(`${where}: "${raw}" — arbitrary value; add a token/variant in the elite library.`); continue; }
    const util = raw.split(':').pop().replace(/^!/, '');
    if (ALLOWED.some((re) => re.test(util))) continue;
    const hint = BAD_HINT.find(([re]) => re.test(util.replace(/^-/, '')));
    errors.add(`${where}: "${raw}" — ${hint ? hint[1] : 'non-layout utility'} not allowed in pages; move it into a component variant in @/components/elite.`);
  }
}

const ENTRY = /\bclassName\s*=\s*|\b(?:cn|cva|clsx|twMerge)\s*\(/g;
const VISUAL_STYLE = /\b(color|background|backgroundColor|backgroundImage|border\w*|boxShadow|fill|stroke|font\w*|opacity|textShadow)\s*:/;

for (const file of files) {
  const src = fs.readFileSync(file, 'utf8');
  for (const m of src.matchAll(ENTRY)) {
    let start = m.index + m[0].length;
    if (m[0].endsWith('(')) start -= 1;
    const c = src[start];
    let end;
    if (c === '"' || c === "'" || c === '`') end = stringEnd(src, start);
    else if (c === '{' || c === '(') end = balancedEnd(src, start);
    else continue;
    for (const lit of literals(src, start, end)) checkClasses(file, src, lit.body, lit.index);
  }
  for (const m of src.matchAll(/\bstyle\s*=\s*\{\{/g)) {
    const end = balancedEnd(src, m.index + m[0].length - 2);
    if (VISUAL_STYLE.test(src.slice(m.index, end))) {
      errors.add(`${path.relative(root, file)}:${lineOf(src, m.index)}: inline style with visual properties; use a component variant.`);
    }
  }
}

if (errors.size) {
  console.error(`\nElite page styling guard: ${errors.size} violation(s)\n` + [...errors].map((e) => `  - ${e}`).join('\n'));
  console.error('\nPages compose @/components/elite only. Extend the library (component + variant + story) instead. See root CLAUDE.md § Elite Education — Public Site Rules.');
  process.exit(1);
}
console.log(`Elite page styling guard passed (${files.length} migrated page file(s)).`);
