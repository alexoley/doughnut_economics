import * as Tabs from '@radix-ui/react-tabs';
import type { ReactNode } from 'react';
import type { AudienceId } from '../../content/types';
import { AUDIENCE_ICONS, AUDIENCE_ORDER } from '../../data/audiences';
import { useI18n } from '../../i18n/I18nProvider';

/**
 * Seven-audience switcher built on Radix Tabs (roving focus, arrow keys,
 * correct tab/tabpanel ARIA). The panel content is supplied by the caller,
 * so the same switcher drives "What's in it for me" and "What you can do".
 */
export function AudienceSwitcher({
  value,
  onChange,
  label,
  children,
}: {
  value: AudienceId;
  onChange: (id: AudienceId) => void;
  label: string;
  children: (id: AudienceId) => ReactNode;
}) {
  const { t } = useI18n();
  return (
    <Tabs.Root value={value} onValueChange={(v) => onChange(v as AudienceId)} activationMode="automatic">
      <Tabs.List
        aria-label={label}
        className="-mx-5 flex snap-x gap-2 overflow-x-auto px-5 pb-3 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
      >
        {AUDIENCE_ORDER.map((id) => {
          const Icon = AUDIENCE_ICONS[id];
          return (
            <Tabs.Trigger
              key={id}
              value={id}
              className="ui-text inline-flex min-h-12 shrink-0 snap-start items-center gap-2 rounded-full px-4 text-[0.92rem] font-semibold whitespace-nowrap text-ink ring-1 ring-line ring-inset transition-colors hover:ring-ink-2 data-[state=active]:bg-ink data-[state=active]:text-bg data-[state=active]:ring-ink"
            >
              <Icon aria-hidden="true" className="h-4 w-4" />
              {t.forYou.audiences[id].tab}
            </Tabs.Trigger>
          );
        })}
      </Tabs.List>
      {AUDIENCE_ORDER.map((id) => (
        <Tabs.Content key={id} value={id} className="mt-8 outline-none">
          {children(id)}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}

export function isAudience(v: string | null): v is AudienceId {
  return !!v && (AUDIENCE_ORDER as string[]).includes(v);
}
