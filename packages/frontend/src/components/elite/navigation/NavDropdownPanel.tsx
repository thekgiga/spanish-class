import * as NavigationMenu from '@radix-ui/react-navigation-menu';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { eeCn } from '../primitives/eeCn';
import { Icon } from '../primitives/Icon';
import { ToneProvider } from '../layout/ToneProvider';
import type { NavChild } from '../config/navigation.config';

export interface NavDropdownPanelProps {
  items: NavChild[];
  /**
   * Wrap each row link in Radix `NavigationMenu.Link` (closes the menu on select,
   * roving focus). Set false when rendering the panel outside a NavigationMenu (stories).
   */
  inMenu?: boolean;
  className?: string;
}

const rowClass =
  'flex items-start gap-5 rounded-ee-sm px-4 py-2.5 no-underline outline-offset-0 transition-colors duration-200 ease-ee hover:bg-ee-bordo-tint focus-visible:bg-ee-bordo-tint';

/** Cream dropdown card: bordo line icon (22) + ink label rows (2-line wrap). Mock §1.2 A4. */
export function NavDropdownPanel({ items, inMenu = true, className }: NavDropdownPanelProps) {
  const { t } = useTranslation('common');
  return (
    <ToneProvider tone="cream">
      <ul className={eeCn('w-max rounded-ee-md bg-ee-cream p-1.5 shadow-ee-pop', className)}>
        {items.map((child) => {
          const link = (
            <Link to={child.to} className={rowClass}>
              <Icon icon={child.icon} size={22} tone="bordo" className="mt-px" />
              <span className="max-w-ee-dropdown-label font-ee-sans text-ee-menu text-ee-ink">{t(child.labelKey)}</span>
            </Link>
          );
          return (
            <li key={child.id}>
              {inMenu ? <NavigationMenu.Link asChild>{link}</NavigationMenu.Link> : link}
            </li>
          );
        })}
      </ul>
    </ToneProvider>
  );
}
