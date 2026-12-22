import { Sparkles } from 'lucide-react';
import { useId, useState } from 'react';
import { FINDS, type FindId } from '../../data/finds';
import { SOURCES } from '../../data/sources';
import { useI18n } from '../../i18n/I18nProvider';
import { fmt } from '../../lib/format';
import { readJson, STORAGE_KEYS, writeStorage } from '../../lib/storage';
import { Container } from '../atoms/Container';
import { ExternalLink } from '../atoms/ExternalLink';
import { useExtra } from './Extra';

/** Remember an opened find in this browser only (guarded: storage may be unavailable). */
export function markFound(id: FindId): void {
  const found = readJson<string[]>(STORAGE_KEYS.finds, []);
  if (!Array.isArray(found) || found.includes(id)) return;
  writeStorage(STORAGE_KEYS.finds, JSON.stringify([...found, id]));
}

/**
 * A small tucked-away button that opens one fact with its source. Nothing is
 * counted or scored; /about lists every find for those who never open one.
 */
export function FindSpot({ id }: { id: FindId }) {
  const { t } = useI18n();
  const { x, xLang } = useExtra();
  const f = x.finds;
  const uid = useId();
  const [open, setOpen] = useState(false);
  const src = SOURCES[FINDS.find((it) => it.id === id)!.source];

  const toggle = () => {
    if (!open) markFound(id);
    setOpen(!open);
  };

  return (
    <Container className="pt-10">
      <div className="flex flex-col items-end">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${uid}-find`}
          onClick={toggle}
          title={open ? f.hide : f.spot}
          className="group inline-flex h-11 w-11 items-center justify-center rounded-full text-dough-deep ring-1 ring-line ring-dashed transition-[box-shadow,transform] hover:scale-110 hover:ring-dough-deep focus-visible:ring-2"
        >
          <Sparkles aria-hidden="true" className="h-5 w-5 opacity-70 group-hover:opacity-100" />
          <span className="sr-only" lang={xLang}>
            {open ? f.hide : f.spot}
          </span>
        </button>
        <div id={`${uid}-find`} hidden={!open} className="find-card mt-3 w-full max-w-[36rem] rounded-2xl bg-sandpanel p-5 text-start">
          <p className="text-[1.05rem]" lang={xLang}>
            {f.items[id]}
          </p>
          {src.url && (
            <p className="mt-2 text-[0.9rem]">
              {t.ui.footnote}: <ExternalLink href={src.url}>{src.title}</ExternalLink>
            </p>
          )}
          <p className="ui-text mt-2 text-[0.85rem] text-ink-2" lang={xLang}>
            {fmt(f.note, { page: t.nav.about })}
          </p>
        </div>
      </div>
    </Container>
  );
}
