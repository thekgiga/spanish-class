import type { ReactElement } from 'react';
import { Trans } from 'react-i18next';

export interface TransEmProps {
  /** "ns:key" or plain key with `ns` */
  i18nKey: string;
  ns?: string;
  values?: Record<string, unknown>;
  /** extra tag mappings, merged over the defaults (em, strong, br) */
  components?: Record<string, ReactElement>;
}

const DEFAULT_COMPONENTS: Record<string, ReactElement> = {
  em: <em />,
  strong: <strong />,
  br: <br />,
};

/**
 * Renders an i18n string that contains inline markup, e.g.
 * `"title": "Od <em>prvog koraka</em> do novih mogućnosti — …"`.
 * Inside <Heading>/<SectionHeader> the <em> gets italic + accent color.
 *
 *   <Heading level={2}><TransEm i18nKey="home:ee.services.title" /></Heading>
 */
export function TransEm({ i18nKey, ns, values, components }: TransEmProps) {
  return (
    <Trans
      i18nKey={i18nKey as never}
      ns={ns as never}
      values={values}
      components={{ ...DEFAULT_COMPONENTS, ...components }}
    />
  );
}
