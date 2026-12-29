import { eeCn } from '../primitives/eeCn';

export interface SkylineIllustrationProps {
  className?: string;
}

// PLACEHOLDER — replace with client asset (plan §12): the brand's skyline line-art SVG.
/**
 * Single-stroke Spanish skyline (domes, bell tower, a Metropolis-like corner
 * dome). Colored via `currentColor` (champagne on bordo); always decorative.
 * Drawn at 420×150 — render near that size so the stroke stays ~1.25px.
 */
export function SkylineIllustration({ className }: SkylineIllustrationProps) {
  return (
    <svg
      viewBox="0 0 420 150"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={eeCn('block', className)}
    >
      <g>
        {/* ground */}
        <path d="M0 148 H420" />

        {/* left palace with shallow dome */}
        <path d="M8 148 V116 H112 V148" />
        <path d="M8 116 C30 98 90 98 112 116" />
        <path d="M44 103 C50 92 70 92 76 103" />
        <path d="M60 92 V86" />
        <path d="M18 148 V132 a5 5 0 0 1 10 0 V148 M38 148 V132 a5 5 0 0 1 10 0 V148 M58 148 V132 a5 5 0 0 1 10 0 V148 M78 148 V132 a5 5 0 0 1 10 0 V148 M96 148 V132 a5 5 0 0 1 10 0 V148" />
        <path d="M12 124 H108" />

        {/* gabled house with spire */}
        <path d="M118 148 V96 H128 L140 80 L152 96 H162 V148" />
        <path d="M140 80 V64 M137 70 H143" />
        <path d="M128 112 h8 v10 h-8 z M146 112 h8 v10 h-8 z M134 148 v-14 a6 6 0 0 1 12 0 v14" />

        {/* small domed chapel */}
        <path d="M166 148 V112 H202 V148" />
        <path d="M168 112 C172 96 196 96 200 112" />
        <path d="M184 99 V90 M181 93 H187" />
        <path d="M178 148 v-16 a6 6 0 0 1 12 0 v16" />

        {/* central bell tower */}
        <path d="M210 148 V58 H246 V148" />
        <path d="M206 58 H250 M206 58 V52 H250 V58" />
        <path d="M214 52 V30 H242 V52" />
        <path d="M222 52 V40 a6 6 0 0 1 12 0 V52" />
        <path d="M212 30 H244" />
        <path d="M216 30 C218 16 238 16 240 30" />
        <path d="M228 19 V8 M225 12 H231" />
        <path d="M218 76 h20 M218 96 h20 M218 116 h20" />
        <path d="M222 76 v12 h12 v-12 M222 96 v12 h12 v-12" />
        <path d="M220 148 v-20 a8 8 0 0 1 16 0 v20" />

        {/* arcade wing */}
        <path d="M250 148 V108 H286 V148" />
        <path d="M256 148 v-14 a4 4 0 0 1 8 0 v14 M272 148 v-14 a4 4 0 0 1 8 0 v14" />
        <path d="M254 118 h28" />

        {/* Metropolis-like corner dome */}
        <path d="M290 148 V96 H346 V148" />
        <path d="M286 96 H350" />
        <path d="M296 96 V88 H340 V96" />
        <path d="M300 88 C300 62 336 62 336 88" />
        <path d="M318 66 V54" />
        <path d="M318 54 l-6 -8 M318 54 l6 -8 M318 48 V42" />
        <path d="M304 110 h8 v14 h-8 z M314 110 h8 v14 h-8 z M324 110 h8 v14 h-8 z M334 110 h8 v14 h-8 z" />
        <path d="M296 104 H340" />

        {/* right terrace block with lantern */}
        <path d="M352 148 V118 H412 V148" />
        <path d="M352 118 V112 H412 V118 M360 112 V108 M372 112 V108 M384 112 V108 M396 112 V108 M408 112 V108" />
        <path d="M370 108 C372 98 392 98 394 108" />
        <path d="M382 100 V94" />
        <path d="M360 148 v-14 h8 v14 M378 148 v-14 h8 v14 M396 148 v-14 h8 v14" />
      </g>
    </svg>
  );
}
