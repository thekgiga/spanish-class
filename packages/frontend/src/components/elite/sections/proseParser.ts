/* ------------------------------------------------------------------ *
 * Parser — a small, dependency-free Markdown subset for Elite Guide   *
 * bodies: #–#### headings (numbered "### 1. …" too), paragraphs,       *
 * "- " / "1. " lists (tight or blank-line separated), "> " quotes,     *
 * "---" rules, **bold**, *italic*, _italic_, [links](/x).              *
 * ------------------------------------------------------------------ */

export type ProseBlock =
  | { type: 'heading'; level: 2 | 3 | 4; text: string; number?: string }
  | { type: 'paragraph'; text: string }
  | { type: 'highlight'; text: string }
  | { type: 'list'; ordered: boolean; start: number; items: string[] }
  | { type: 'quote'; text: string }
  | { type: 'hr' };

const HEADING_RE = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const HR_RE = /^(?:-{3,}|\*{3,}|_{3,})$/;
const QUOTE_RE = /^>\s?/;
const UL_RE = /^[-*+]\s+(.*)$/;
const OL_RE = /^(\d{1,3})[.)]\s+(.*)$/;
const HIGHLIGHT_RE = /^\*\*([^*]+(?:\*(?!\*)[^*]*)*)\*\*[.!?]?$/;

type ListKind = 'ul' | 'ol' | null;
const listKind = (line: string): ListKind => (UL_RE.test(line) ? 'ul' : OL_RE.test(line) ? 'ol' : null);
const isBlockStart = (line: string) =>
  HEADING_RE.test(line) || HR_RE.test(line) || QUOTE_RE.test(line) || listKind(line) !== null;

export function parseMarkdown(source: string): ProseBlock[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const blocks: ProseBlock[] = [];
  let i = 0;
  const nextNonBlank = (from: number) => {
    let j = from;
    while (j < lines.length && !lines[j].trim()) j++;
    return j;
  };

  while (i < lines.length) {
    const t = lines[i].trim();
    if (!t) {
      i++;
      continue;
    }

    const h = HEADING_RE.exec(t);
    if (h) {
      const level = Math.min(4, Math.max(2, h[1].length)) as 2 | 3 | 4;
      const numbered = /^(\d{1,3})\.\s+(.*)$/.exec(h[2]);
      blocks.push(
        numbered ? { type: 'heading', level, text: numbered[2], number: numbered[1] } : { type: 'heading', level, text: h[2] },
      );
      i++;
      continue;
    }

    if (HR_RE.test(t)) {
      blocks.push({ type: 'hr' });
      i++;
      continue;
    }

    if (QUOTE_RE.test(t)) {
      const parts: string[] = [];
      while (i < lines.length && QUOTE_RE.test(lines[i].trim())) {
        parts.push(lines[i].trim().replace(QUOTE_RE, ''));
        i++;
      }
      blocks.push({ type: 'quote', text: parts.join(' ').trim() });
      continue;
    }

    const kind = listKind(t);
    if (kind) {
      const items: string[] = [];
      const first = kind === 'ol' ? OL_RE.exec(t) : null;
      const start = first ? Number(first[1]) : 1;
      while (i < lines.length) {
        const cur = lines[i].trim();
        if (!cur) {
          // loose list: continue only if the next non-blank line is an item of the same kind
          const j = nextNonBlank(i);
          if (j < lines.length && listKind(lines[j].trim()) === kind) {
            i = j;
            continue;
          }
          break;
        }
        if (listKind(cur) === kind) {
          const m = (kind === 'ol' ? OL_RE : UL_RE).exec(cur);
          items.push((kind === 'ol' ? m?.[2] : m?.[1]) ?? cur);
          i++;
          continue;
        }
        if (isBlockStart(cur)) break;
        // continuation line of the previous item
        items[items.length - 1] = `${items[items.length - 1]} ${cur}`;
        i++;
      }
      blocks.push({ type: 'list', ordered: kind === 'ol', start, items });
      continue;
    }

    const parts: string[] = [];
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i].trim())) {
      parts.push(lines[i].trim());
      i++;
    }
    const text = parts.join(' ');
    const hl = HIGHLIGHT_RE.exec(text);
    blocks.push(hl ? { type: 'highlight', text: hl[1] } : { type: 'paragraph', text });
  }
  return blocks;
}

