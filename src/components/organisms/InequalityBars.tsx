import { useI18n } from '../../i18n/I18nProvider';
import { Badge } from '../atoms/Badge';
import { SourcesToggle } from '../molecules/SourcesToggle';

interface Row {
  key: 'rich' | 'poor';
  people: number;
  impact: number;
  impactKind: 'overshoot' | 'deprivation';
}

/** Fanning & Raworth (2025): lower bounds — ">40%" and ">60%". */
const ROWS: Row[] = [
  { key: 'rich', people: 15, impact: 40, impactKind: 'overshoot' },
  { key: 'poor', people: 42, impact: 60, impactKind: 'deprivation' },
];

/** Paired horizontal bars: share of people vs share of the problem. */
export function InequalityBars() {
  const { t } = useI18n();
  const w = t.why;
  const fill = { overshoot: 'bg-over-fill', deprivation: 'bg-short-fill' } as const;

  return (
    <figure className="m-0">
      <ul className="ui-text flex flex-wrap gap-x-6 gap-y-2 text-[0.88rem]" aria-label="Legend">
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-3.5 w-3.5 rounded-sm bg-ocean-mark" />
          {w.inequalitySeries.people}
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-3.5 w-3.5 rounded-sm bg-over-fill" />
          {w.inequalitySeries.overshoot}
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-3.5 w-3.5 rounded-sm bg-short-fill" />
          {w.inequalitySeries.deprivation}
        </li>
      </ul>
      <div className="mt-6 flex flex-col gap-8">
        {ROWS.map((r) => {
          const label = r.key === 'rich' ? w.inequalityRows.richLabel : w.inequalityRows.poorLabel;
          const impactLabel = r.impactKind === 'overshoot' ? w.inequalitySeries.overshoot : w.inequalitySeries.deprivation;
          return (
            <div key={r.key}>
              <p className="ui-text text-[1.05rem] font-bold">{label}</p>
              <dl className="mt-3 flex flex-col gap-2.5">
                {[
                  { name: w.inequalitySeries.people, value: r.people, text: `${r.people}%`, cls: 'bg-ocean-mark' },
                  { name: impactLabel, value: r.impact, text: `> ${r.impact}%`, cls: fill[r.impactKind] },
                ].map((bar) => (
                  <div key={bar.name} className="grid grid-cols-[minmax(0,1fr)_4.5rem] items-center gap-3">
                    <dt className="sr-only">{bar.name}</dt>
                    <div className="h-6 rounded-[4px] bg-panel" aria-hidden="true">
                      <div className={`h-full rounded-[4px] ${bar.cls}`} style={{ width: `${bar.value}%` }} />
                    </div>
                    <dd className="ui-text text-end text-[1rem] font-bold tabular-nums">{bar.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          );
        })}
      </div>
      <figcaption className="mt-6 flex flex-wrap items-center gap-2 text-[0.88rem] text-ink-2">
        <Badge kind="official" /> {w.inequalityNote}
      </figcaption>
      <div className="mt-3">
        <SourcesToggle ids={['fanningRaworth2025', 'eciOxford2025']} />
      </div>
    </figure>
  );
}
