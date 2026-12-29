import { Clock } from 'lucide-react';
import { eeCn } from './eeCn';
import { useTone } from '../layout/toneContext';

export interface ReadingTimeProps {
  minutes: number;
  /** fully translated label, e.g. t('elite-guide:readingTime', { count: minutes }) → "2 min čitanja" */
  label: string;
  withIcon?: boolean;
  className?: string;
}

/** Article meta "2 min čitanja" (machine-readable duration via <time>). */
export function ReadingTime({ minutes, label, withIcon = true, className }: ReadingTimeProps) {
  const { isDark } = useTone();
  return (
    <span
      className={eeCn(
        'inline-flex items-center gap-1.5 font-ee-sans text-ee-small',
        isDark ? 'text-ee-cream/75' : 'text-ee-ink-muted',
        className,
      )}
    >
      {withIcon ? <Clock aria-hidden="true" size={16} strokeWidth={1.5} className="shrink-0" /> : null}
      <time dateTime={`PT${minutes}M`}>{label}</time>
    </span>
  );
}
