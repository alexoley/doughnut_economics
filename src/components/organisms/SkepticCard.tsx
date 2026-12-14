import { ChevronDown, Scale } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useId, useState } from 'react';
import type { Objection } from '../../content/types';
import { useI18n } from '../../i18n/I18nProvider';
import { fmt } from '../../lib/format';
import { SourcesToggle } from '../molecules/SourcesToggle';

/**
 * One objection. The objection, the short answer and "what remains disputed"
 * are always visible — the disputed part is never hidden behind a click.
 * The detailed answer expands in place (aria-expanded / aria-controls).
 */
export function SkepticCard({ item, n, total }: { item: Objection; n: number; total: number }) {
  const { t } = useI18n();
  const l = t.skeptic.labels;
  const [open, setOpen] = useState(false);
  const uid = useId();
  // Typographic quotes follow the language.
  const q = t.meta.quotes;

  return (
    <article id={`objection-${item.id}`} tabIndex={-1} aria-labelledby={`${uid}-obj`} className="scroll-mt-24 border-t-2 border-ink py-10 outline-none" data-testid={`skeptic-${item.id}`}>
      <p className="ui-text text-[0.85rem] font-semibold text-ink-2">
        {l.objection} {fmt(l.counter, { n, total })}
      </p>
      <div className="mt-3 grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div>
          <h3 id={`${uid}-obj`} className="[font-family:var(--font-serif)] text-[clamp(1.35rem,1.15rem+0.8vw,1.75rem)] leading-snug font-semibold tracking-normal">
            <span aria-hidden="true" className="text-ink-2">
              {q[0]}
            </span>
            {item.objection}
            <span aria-hidden="true" className="text-ink-2">
              {q[1]}
            </span>
          </h3>
          <div className="mt-6 border-s-4 border-dough ps-5">
            <p className="ui-text text-[0.9rem] font-bold">{l.shortAnswer}</p>
            <p className="mt-1 text-[1.08rem]">{item.shortAnswer}</p>
          </div>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={`${uid}-full`}
            onClick={() => setOpen((o) => !o)}
            className="ui-text mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-panel px-5 text-[0.92rem] font-semibold hover:bg-ocean-soft"
          >
            {open ? l.collapse : l.expand}
            <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
          <div id={`${uid}-full`}>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  key="full"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="pt-6">
                    <h4 className="ui-text text-[1rem] font-bold">{l.fullAnswer}</h4>
                    <div className="mt-2 space-y-3">
                      {item.answer.map((a) => (
                        <p key={a}>{a}</p>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        <aside aria-label={l.contested} className="self-start rounded-3xl bg-sandpanel p-6">
          <p className="ui-text flex items-center gap-2 text-[0.95rem] font-bold text-short">
            <Scale aria-hidden="true" className="h-5 w-5" />
            {l.contested}
          </p>
          <ul className="mt-3 list-disc space-y-2 ps-5 text-[0.98rem]">
            {item.contested.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <div className="mt-4">
            <SourcesToggle ids={item.sources} />
          </div>
        </aside>
      </div>
    </article>
  );
}
