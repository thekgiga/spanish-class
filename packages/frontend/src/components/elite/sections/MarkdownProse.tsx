import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { eeCn } from '../primitives/eeCn';
import { Heading } from '../primitives/Heading';
import { PullQuote } from '../primitives/PullQuote';
import { Divider } from '../primitives/Divider';
import { parseMarkdown, type ProseBlock } from './proseParser';

/* ------------------------------ inline ------------------------------ */

const INLINE_RE = /\*\*(.+?)\*\*|__(.+?)__|\*(?!\s)([^*]+?)\*|(?<![\p{L}\p{N}])_(?!\s)([^_]+?)_(?![\p{L}\p{N}])|\[([^\]]+)\]\(([^)\s]+)\)/gu;
const SAFE_HREF = /^(\/|#|https?:\/\/|mailto:)/i;

const linkClass =
  'text-ee-bordo underline decoration-ee-bordo/40 underline-offset-4 transition-colors duration-200 ease-ee hover:decoration-ee-bordo motion-reduce:transition-none';

function renderInline(text: string, keyPrefix = 'i'): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  const re = new RegExp(INLINE_RE.source, INLINE_RE.flags);
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const key = `${keyPrefix}-${m.index}`;
    if (m[1] !== undefined || m[2] !== undefined) {
      out.push(
        <strong key={key} className="font-semibold text-ee-ink">
          {renderInline(m[1] ?? m[2], key)}
        </strong>,
      );
    } else if (m[3] !== undefined || m[4] !== undefined) {
      out.push(<em key={key}>{renderInline(m[3] ?? m[4], key)}</em>);
    } else if (m[5] !== undefined && m[6] !== undefined) {
      const href = m[6];
      const label = renderInline(m[5], key);
      if (!SAFE_HREF.test(href)) out.push(<Fragment key={key}>{label}</Fragment>);
      else if (href.startsWith('/'))
        out.push(
          <Link key={key} to={href} className={linkClass}>
            {label}
          </Link>,
        );
      else
        out.push(
          <a key={key} href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
            {label}
          </a>,
        );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/* ----------------------------- grouping ----------------------------- */

type Group =
  | { kind: 'flow'; blocks: ProseBlock[] }
  | { kind: 'summary'; blocks: ProseBlock[] }
  | { kind: 'closing'; blocks: ProseBlock[] };

const normalize = (s: string) => s.toLocaleLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').trim();

/**
 * Callout grouping:
 *  - an h2 whose text is a "summary" heading (Ukratko / In short / En resumen)
 *    and its blocks up to the next h2/hr become a summary box;
 *  - everything after a `---` rule is the closing note (the copy's CTA convention).
 */
function groupBlocks(blocks: ProseBlock[], summaryHeadings: string[]): Group[] {
  const summary = new Set(summaryHeadings.map(normalize));
  const groups: Group[] = [];
  let cur: Group = { kind: 'flow', blocks: [] };
  const push = () => {
    if (cur.blocks.length) groups.push(cur);
  };
  for (const b of blocks) {
    if (b.type === 'hr') {
      push();
      cur = { kind: 'closing', blocks: [] };
      continue;
    }
    if (b.type === 'heading' && b.level === 2 && cur.kind !== 'closing') {
      if (summary.has(normalize(b.text))) {
        push();
        cur = { kind: 'summary', blocks: [b] };
        continue;
      }
      if (cur.kind === 'summary') {
        push();
        cur = { kind: 'flow', blocks: [] };
      }
    }
    cur.blocks.push(b);
  }
  push();
  return groups;
}

/* ----------------------------- rendering ---------------------------- */

const pClass = 'mt-5 font-ee-sans text-ee-prose text-ee-ink first:mt-0';

function Block({ block, k }: { block: ProseBlock; k: string }) {
  switch (block.type) {
    case 'heading':
      if (block.level === 2)
        return (
          <Heading level={2} variant="display-md" className="mt-12 first:mt-0">
            {renderInline(block.text, k)}
          </Heading>
        );
      return (
        <Heading
          level={block.level}
          variant="subtitle"
          className={eeCn('mt-9 flex items-baseline gap-3 font-semibold first:mt-0', block.level === 4 && 'font-ee-sans')}
        >
          {block.number ? (
            <span className="shrink-0 font-ee-serif font-medium text-ee-bordo">
              {block.number.padStart(2, '0')}
              <span className="sr-only">.</span>
            </span>
          ) : null}
          <span>{renderInline(block.text, k)}</span>
        </Heading>
      );
    case 'paragraph':
      return <p className={pClass}>{renderInline(block.text, k)}</p>;
    case 'highlight':
      return (
        <p className="mt-8 border-l-2 border-ee-champagne pl-5 font-ee-serif text-ee-subtitle italic text-ee-bordo first:mt-0">
          {renderInline(block.text, k)}
        </p>
      );
    case 'quote':
      return (
        <PullQuote align="left" size="sm" className="mt-8 first:mt-0">
          {renderInline(block.text, k)}
        </PullQuote>
      );
    case 'list':
      if (block.ordered)
        return (
          <ol role="list" start={block.start} className="mt-6 flex flex-col gap-4 first:mt-0">
            {block.items.map((item, i) => (
              <li key={i} className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-ee-pill border border-ee-champagne bg-ee-white font-ee-serif text-ee-body font-semibold text-ee-bordo"
                >
                  {block.start + i}
                </span>
                <span className="min-w-0 pt-0.5 font-ee-sans text-ee-prose text-ee-ink">{renderInline(item, `${k}-${i}`)}</span>
              </li>
            ))}
          </ol>
        );
      return (
        <ul role="list" className="mt-5 flex flex-col gap-2.5 first:mt-0">
          {block.items.map((item, i) => (
            <li key={i} className="flex items-start gap-3.5 font-ee-sans text-ee-prose text-ee-ink">
              <span aria-hidden="true" className="mt-3 block h-1.5 w-1.5 shrink-0 rounded-ee-pill bg-ee-bordo" />
              <span className="min-w-0">{renderInline(item, `${k}-${i}`)}</span>
            </li>
          ))}
        </ul>
      );
    case 'hr':
      return <Divider tone="line" className="mt-12" />;
  }
}

export interface MarkdownProseProps {
  /** raw Markdown body */
  source: string;
  /** h2 texts that turn their section into a summary callout (content language) */
  summaryHeadings?: string[];
  /** BCP-47 language of the body (set when it differs from the UI language, e.g. sr fallback) */
  lang?: string;
  className?: string;
}

/**
 * Typeset Elite Guide body. Styling is component-level and token-only:
 * serif h2/h3 (numbered h3 get bordo numerals), 17→18px sans body, dot and
 * numbered-badge lists, champagne-ruled highlights, a summary box for
 * "Ukratko" sections and a bordo-tint closing note after `---`.
 */
export function MarkdownProse({
  source,
  summaryHeadings = ['Ukratko', 'In short', 'En resumen'],
  lang,
  className,
}: MarkdownProseProps) {
  const groups = groupBlocks(parseMarkdown(source), summaryHeadings);
  return (
    <div lang={lang} className={eeCn('flex flex-col', className)}>
      {groups.map((g, gi) => {
        const content = g.blocks.map((b, bi) => <Block key={bi} block={b} k={`${gi}-${bi}`} />);
        if (g.kind === 'flow') return <Fragment key={gi}>{content}</Fragment>;
        if (g.kind === 'summary')
          return (
            <aside
              key={gi}
              className="mt-12 flex flex-col rounded-ee-lg border border-l-2 border-ee-line border-l-ee-bordo bg-ee-white p-6 shadow-ee-card first:mt-0 lg:p-8"
            >
              {content}
            </aside>
          );
        return (
          <section key={gi} className="mt-14 flex flex-col rounded-ee-lg bg-ee-bordo-tint p-6 first:mt-0 lg:p-8">
            <Divider tone="gold" length="rule" className="mb-5" />
            {content}
          </section>
        );
      })}
    </div>
  );
}

export interface ProseSkeletonProps {
  lines?: number;
  /** translated "Loading…" label for assistive tech */
  label: string;
}

/** Static (non-animated) placeholder bars while a body loads. */
export function ProseSkeleton({ lines = 8, label }: ProseSkeletonProps) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-4">
      <span className="sr-only">{label}</span>
      {Array.from({ length: lines }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={eeCn('block h-4 rounded-ee-sm bg-ee-line', i % 4 === 3 ? 'w-2/3' : 'w-full')}
        />
      ))}
    </div>
  );
}
