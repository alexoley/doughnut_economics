import { BookOpen } from 'lucide-react';
import { useId, useState } from 'react';
import type { SourceId } from '../../data/sources';
import { useI18n } from '../../i18n/I18nProvider';
import { SourceList } from './SourceList';

/** "Show sources" disclosure used under answers and data blocks. */
export function SourcesToggle({ ids }: { ids: SourceId[] }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="ui-text inline-flex min-h-11 items-center gap-2 rounded-md text-[0.92rem] font-semibold text-ocean hover:underline"
      >
        <BookOpen aria-hidden="true" className="h-4 w-4" />
        {open ? t.ui.hideSources : t.ui.showSources} ({ids.length})
      </button>
      <div id={id} hidden={!open} className="mt-2">
        <SourceList ids={ids} />
      </div>
    </div>
  );
}
