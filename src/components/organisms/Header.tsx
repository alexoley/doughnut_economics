import { Menu, X } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { ROUTES } from '../../data/routes';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { useI18n } from '../../i18n/I18nProvider';
import { Container } from '../atoms/Container';
import { AccessibilityToggle } from '../molecules/AccessibilityToggle';
import { LanguageSwitcher } from '../molecules/LanguageSwitcher';
import { PauseButton } from '../molecules/PauseButton';

function LogoMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="h-8 w-8 shrink-0">
      <circle cx="16" cy="16" r="12" fill="none" stroke="var(--c-dough)" strokeWidth="7" />
      <circle cx="16" cy="16" r="15" fill="none" stroke="var(--c-ocean)" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="8.5" fill="none" stroke="var(--c-sand)" strokeWidth="1.5" />
    </svg>
  );
}

export function Header() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const location = useLocation();
  const pathTo = useLocalizedPath();

  useEffect(() => setOpen(false), [location.pathname]);

  const links = ROUTES.filter((r) => r.key !== 'home');
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `ui-text rounded-md px-2 py-1.5 text-[0.86rem] font-semibold whitespace-nowrap no-underline transition-colors ${
      isActive ? 'text-ink underline decoration-2 underline-offset-[6px]' : 'text-ink-2 hover:text-ink'
    }`;

  // The full row of links needs up to ~1690 px (French, default text size) next to the
  // name and the buttons: more than the 72rem text column. So it appears only from 112rem
  // (1792 px at 16 px; a rem breakpoint grows with the reader's text size), in a header row
  // that widens past the column; narrower screens keep the menu. There, min-w-8 on the name
  // link keeps the logo from ever sliding under the links: the name is cut short first.
  // (Not below: at 320 px the logo needs the few pixels the link gives up.)
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg">
      <Container className="flex min-h-16 items-center gap-4 min-[112rem]:max-w-[120rem]">
        <Link to={pathTo('home')} className="ui-text flex min-w-0 items-center gap-2.5 text-[1rem] font-extrabold text-ink no-underline min-[112rem]:min-w-8">
          <LogoMark />
          <span className="truncate max-[430px]:sr-only">{t.meta.siteName}</span>
        </Link>
        <nav aria-label={t.nav.label} className="ms-auto hidden min-[112rem]:block">
          <ul className="flex items-center gap-1">
            {links.map((r) => (
              <li key={r.key}>
                <NavLink to={pathTo(r.key)} viewTransition className={linkClass}>
                  {t.nav[r.key]}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ms-auto flex shrink-0 items-center gap-2 min-[112rem]:ms-2">
          <PauseButton />
          <LanguageSwitcher />
          <AccessibilityToggle />
          <button
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((o) => !o)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-panel min-[112rem]:hidden"
          >
            {open ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
            <span className="sr-only">{open ? t.nav.closeMenu : t.nav.menu}</span>
          </button>
        </div>
      </Container>
      <div id={menuId} hidden={!open} className="border-t border-line bg-bg min-[112rem]:hidden">
        <Container className="py-4">
          <nav aria-label={t.nav.label}>
            <ul className="flex flex-col">
              {ROUTES.map((r) => (
                <li key={r.key}>
                  <NavLink
                    to={pathTo(r.key)}
                    viewTransition
                    end={r.key === 'home'}
                    className={({ isActive }) =>
                      `ui-text flex min-h-12 items-center border-b border-line text-[1.05rem] font-semibold no-underline ${
                        isActive ? 'text-ink' : 'text-ink-2'
                      }`
                    }
                  >
                    {t.nav[r.key]}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </div>
    </header>
  );
}
