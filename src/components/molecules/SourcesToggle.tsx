import { BookOpen } from 'lucide-react';
import { useState } from 'react';
import type { SourceId } from '../../data/sources';
import { useI18n } from '../../i18n/I18nProvider';
import { SourceList } from './SourceList';

/**
 * "Show sources" under answers and data blocks. A native <details>, so the
 * list is in the prerendered HTML and opens without JavaScript too.
 */
export function SourcesToggle({ ids }: { ids: SourceId[] }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <details className="group" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className="ui-text inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md text-[0.92rem] font-semibold text-ocean hover:underline [&::-webkit-details-marker]:hidden">
        <BookOpen aria-hidden="true" className="h-4 w-4" />
        {open ? t.ui.hideSources : t.ui.showSources} ({ids.length})
      </summary>
      <div className="mt-2">
        <SourceList ids={ids} />
      </div>
    </details>
  );
}
