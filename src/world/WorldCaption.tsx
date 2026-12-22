import { X } from 'lucide-react';
import { useExtra } from '../components/molecules/Extra';
import { INDICATORS } from '../content/facts';
import { socialValue } from '../data/conditions';
import { useI18n } from '../i18n/I18nProvider';
import { formatNumber } from '../lib/format';
import { useWorld } from '../store/world';

/**
 * Says in words what the world shows for the chosen dimension: the same data
 * as the dark windows or the cracks. Announced politely to screen readers.
 */
export function WorldCaption({ className = '' }: { className?: string }) {
  const { t, lang } = useI18n();
  const { x, xLang } = useExtra();
  const selection = useWorld((s) => s.selection);
  const select = useWorld((s) => s.select);
  const name = selection ? (selection.kind === 'need' ? t.doughnut.needs[selection.id].name : t.doughnut.ceilings[selection.id].name) : '';
  const rows = selection ? INDICATORS.filter((i) => i.dim === selection.id) : [];
  const n = (v: number) => formatNumber(v, lang);

  return (
    <div aria-live="polite" className={className}>
      {selection && (
        <div className="over-world rounded-2xl p-4 text-[0.95rem] sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <p className="ui-text text-[1.05rem] font-bold">{name}</p>
            <button
              type="button"
              onClick={() => select(null)}
              className="-me-2 -mt-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-panel"
            >
              <X aria-hidden="true" className="h-5 w-5" />
              <span className="sr-only">{x.world.clear}</span>
            </button>
          </div>
          <ul className="mt-1 space-y-1.5" lang={xLang}>
            {rows.map((r) => (
              <li key={r.id}>
                {r.y2022 === null ? (
                  <span className="text-ink-2">{x.indicators[r.id]}</span>
                ) : r.kind === 'social' ? (
                  <>
                    <strong className="ui-text tabular-nums">{socialValue(r.id, r.y2022, n)}</strong> {x.indicators[r.id]}
                  </>
                ) : (
                  <>
                    <strong className={`ui-text tabular-nums ${r.y2022 > 0 ? 'text-over' : 'text-dough-deep'}`}>
                      {r.y2022 > 0 ? `+${n(r.y2022)}% ${x.world.beyond}` : x.world.within}
                    </strong>
                    {' — '}
                    {x.indicators[r.id]}
                  </>
                )}
              </li>
            ))}
          </ul>
          <p className="ui-text mt-2 text-[0.8rem] text-ink-2" lang={xLang}>
            {x.world.dataYear} · {x.world.sourceNote}
          </p>
        </div>
      )}
    </div>
  );
}
