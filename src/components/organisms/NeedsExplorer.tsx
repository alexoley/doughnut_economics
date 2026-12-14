import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import type { NeedId } from '../../content/types';
import { NEED_ICONS, NEED_ORDER } from '../../data/doughnut';
import { useI18n } from '../../i18n/I18nProvider';
import { SegmentedControl } from '../molecules/SegmentedControl';

type Mode = 'lack' | 'have';

/** "The hole in the middle": pick a need, flip between missing and present. */
export function NeedsExplorer() {
  const { t } = useI18n();
  const w = t.why;
  const d = t.doughnut;
  const [need, setNeed] = useState<NeedId>('food');
  const [mode, setMode] = useState<Mode>('lack');
  const Icon = NEED_ICONS[need];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <fieldset className="min-w-0">
        <legend className="ui-text mb-4 text-[1rem] font-bold">{w.holePrompt}</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {NEED_ORDER.map((id) => {
            const I = NEED_ICONS[id];
            const active = id === need;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setNeed(id)}
                className={`ui-text flex min-h-14 min-w-0 items-center gap-2.5 rounded-xl px-3 text-start text-[0.92rem] font-semibold transition-colors ${
                  active ? 'bg-ink text-bg' : 'bg-surface text-ink ring-1 ring-line hover:ring-ink-2'
                }`}
              >
                <I aria-hidden="true" className="h-5 w-5 shrink-0" />
                {/* Long single words (e.g. «Справедливість») wrap instead of widening the page. */}
                <span className="min-w-0 hyphens-auto [overflow-wrap:anywhere]">{d.needs[id].name}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <SegmentedControl
          label={d.needs[need].name}
          value={mode}
          onChange={setMode}
          options={[
            { value: 'lack', label: w.lackLabel },
            { value: 'have', label: w.haveLabel },
          ]}
        />
        <div className="relative mt-5 min-h-[15rem]" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${need}-${mode}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className={`rounded-3xl p-7 ${mode === 'lack' ? 'bg-sandpanel ring-2 ring-short-fill' : 'bg-panel ring-2 ring-dough'}`}
            >
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-full ${
                    mode === 'lack' ? 'bg-short-fill/30 text-short' : 'bg-dough/25 text-dough-deep'
                  }`}
                >
                  <Icon className="h-6 w-6" />
                </span>
                <p className="ui-text text-[0.9rem] font-bold">{mode === 'lack' ? w.lackLabel : w.haveLabel}</p>
              </div>
              <h3 className="h-card mt-4">{d.needs[need].name}</h3>
              <p className="mt-3 text-[1.15rem] leading-relaxed">{mode === 'lack' ? d.needs[need].lack : d.needs[need].have}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
