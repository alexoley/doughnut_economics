import type { Certainty } from '../../content/types';
import { useI18n } from '../../i18n/I18nProvider';

const STYLES: Record<Certainty, string> = {
  official: 'bg-panel text-dough-deep ring-dough-deep/40',
  estimate: 'bg-sandpanel text-short ring-short/40',
  example: 'bg-ocean-soft text-ocean ring-ocean/40',
  illustrative: 'bg-surface text-ink-2 ring-ink-2/40',
};

/** Small label telling readers how certain a figure is. */
export function Badge({ kind }: { kind: Certainty }) {
  const { t } = useI18n();
  return (
    <span
      className={`ui-text inline-flex items-center rounded-full px-2 py-0.5 align-middle text-[0.72rem] font-semibold ring-1 ring-inset ${STYLES[kind]}`}
      title={t.about.badges[kind]}
    >
      {t.ui.badges[kind]}
    </span>
  );
}
