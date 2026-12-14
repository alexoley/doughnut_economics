import { ArrowDown, ArrowRight } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { fmt, formatNumber } from '../../lib/format';
import { TEACHING_A, teachingIntensity, totalEmissions, totalOutput } from '../../lib/leontief';
import { Badge } from '../atoms/Badge';
import { SegmentedControl } from '../molecules/SegmentedControl';
import { SourcesToggle } from '../molecules/SourcesToggle';

type Level = 'simple' | 'policy';

function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  suffix = '',
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  suffix?: string;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <div className="ui-text flex items-baseline justify-between gap-3 text-[0.92rem]">
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        <output htmlFor={id} className="font-bold tabular-nums">
          {value}
          {suffix}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-11 w-full accent-[var(--c-ocean)]"
      />
    </div>
  );
}

/**
 * "How do you count it?" — two levels:
 *  1) a four-step chain for conversation;
 *  2) a real 3-sector Leontief model with illustrative numbers.
 */
export function InputOutputExplainer() {
  const { t } = useI18n();
  const io = t.what.io;
  const m = io.model;
  const locale = t.meta.htmlLang;
  const [level, setLevel] = useState<Level>('simple');
  const [demand, setDemand] = useState<[number, number, number]>([40, 30, 50]);
  const [clean, setClean] = useState(20);

  const result = useMemo(() => {
    const x = totalOutput(TEACHING_A, demand);
    const intensity = teachingIntensity(clean / 100);
    const emissions = totalEmissions(intensity, x);
    const perSector = x.map((v, i) => v * intensity[i]);
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = demand.reduce((a, b) => a + b, 0);
    return { x, emissions, perSector, sumX, sumY };
  }, [demand, clean]);

  const maxBar = Math.max(...result.x, 1);
  const setD = (i: number) => (v: number) => setDemand((d) => d.map((old, j) => (j === i ? v : old)) as [number, number, number]);

  return (
    <div>
      <SegmentedControl
        label={io.levelsLabel}
        value={level}
        onChange={setLevel}
        options={[
          { value: 'simple', label: io.levelSimple },
          { value: 'policy', label: io.levelPolicy },
        ]}
      />

      {level === 'simple' ? (
        <div className="mt-8">
          <h3 className="h-card flex flex-wrap items-center gap-3">
            {io.chainTitle} <Badge kind="example" />
          </h3>
          <ol className="mt-6 grid gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] lg:items-stretch">
            {io.chain.map((step, i) => (
              <li key={step.title} className="contents">
                <div className="rounded-2xl bg-surface p-5 ring-1 ring-line">
                  <p className="ui-text text-[0.85rem] font-bold text-ink-2 tabular-nums">{i + 1}</p>
                  <p className="ui-text mt-1 text-[1.1rem] font-bold">{step.title}</p>
                  <p className="mt-2 text-[0.98rem] leading-snug">{step.text}</p>
                </div>
                {i < io.chain.length - 1 && (
                  <span aria-hidden="true" className="flex items-center justify-center text-ink-2">
                    <ArrowRight className="hidden h-5 w-5 lg:block rtl:-scale-x-100" />
                    <ArrowDown className="h-5 w-5 lg:hidden" />
                  </span>
                )}
              </li>
            ))}
          </ol>
          <p className="mt-5 text-[0.95rem] text-ink-2">{io.chainExample}</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div>
            <p className="flex flex-wrap items-center gap-2">
              <Badge kind="illustrative" />
              <span>{m.intro}</span>
            </p>
            <fieldset className="mt-6 flex min-w-0 flex-col gap-4">
              <legend className="ui-text mb-2 text-[1rem] font-bold">{m.demandTitle}</legend>
              {m.demandLabels.map((label, i) => (
                <Slider key={label} label={label} value={demand[i]} onChange={setD(i)} />
              ))}
            </fieldset>
            <div className="mt-6">
              <Slider label={m.cleanShare} value={clean} onChange={setClean} suffix="%" />
            </div>

            <div className="mt-8 overflow-x-auto">
              <table className="ui-text w-full min-w-[18rem] border-collapse text-[0.9rem] tabular-nums">
                <caption className="mb-2 text-start">
                  <span className="block font-bold">{m.matrixTitle}</span>
                  <span className="block font-normal text-ink-2">{m.matrixCaption}</span>
                </caption>
                <thead>
                  <tr>
                    <td />
                    {m.sectors.map((s) => (
                      <th key={s} scope="col" className="border-b border-line px-2 py-1.5 text-end font-semibold">
                        {s}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {TEACHING_A.map((row, i) => (
                    <tr key={m.sectors[i]}>
                      <th scope="row" className="border-b border-line py-1.5 pe-2 text-start font-semibold">
                        {m.sectors[i]}
                      </th>
                      {row.map((v, j) => (
                        <td key={j} className="border-b border-line px-2 py-1.5 text-end">
                          {formatNumber(v, locale, 2)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="ui-text text-[1.1rem] font-bold">{m.outputTitle}</h3>
            <ul className="ui-text mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[0.82rem]" aria-hidden="true">
              <li className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm bg-ocean" />
                {m.demandTitle}
              </li>
              <li className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm bg-[color-mix(in_oklab,var(--c-ocean)_38%,var(--c-surface))]" />
                {m.intermediate}
              </li>
            </ul>
            <ul className="mt-4 flex flex-col gap-4">
              {m.sectors.map((s, i) => {
                const total = result.x[i];
                const direct = demand[i];
                return (
                  <li key={s}>
                    <div className="ui-text flex justify-between text-[0.95rem]">
                      <span className="font-semibold">{s}</span>
                      <span className="tabular-nums">
                        {formatNumber(direct, locale)} → <strong>{formatNumber(total, locale, 1)}</strong>
                      </span>
                    </div>
                    <div
                      className="mt-1.5 flex h-4 overflow-hidden rounded-[4px] bg-panel"
                      role="img"
                      aria-label={`${s}: ${formatNumber(direct, locale)} → ${formatNumber(total, locale, 1)}`}
                    >
                      <span className="h-full rounded-s-[4px] bg-ocean" style={{ width: `${(direct / maxBar) * 100}%` }} />
                      <span
                        className="ms-[2px] h-full rounded-e-[4px] bg-[color-mix(in_oklab,var(--c-ocean)_38%,var(--c-surface))]"
                        style={{ width: `${(Math.max(total - direct, 0) / maxBar) * 100}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-5" aria-live="polite">
              {fmt(m.resultSentence, {
                total: formatNumber(result.sumX, locale, 1),
                extra: formatNumber(result.sumY ? (result.sumX / result.sumY - 1) * 100 : 0, locale),
              })}
            </p>

            <div className="mt-8 border-t-2 border-ink pt-4">
              <h3 className="ui-text text-[1rem] font-bold">{m.emissionsTitle}</h3>
              <p className="ui-text mt-1 text-[2.6rem] leading-none font-extrabold tabular-nums">
                {formatNumber(result.emissions, locale, 1)}{' '}
                <span className="text-[1rem] font-semibold text-ink-2">{m.emissionsUnit}</span>
              </p>
              <ul className="ui-text mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.88rem] text-ink-2 tabular-nums">
                {m.sectors.map((s, i) => (
                  <li key={s}>
                    {s}: {formatNumber(result.perSector[i], locale, 1)}
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-6 rounded-2xl bg-panel p-5 text-[0.98rem]">
              <code className="ui-text font-bold">x = (I − A)⁻¹ · y</code>
              <br />
              {m.howToRead}
            </p>
            <p className="mt-4 text-[0.95rem] text-ink-2">{m.realWorld}</p>
          </div>
        </div>
      )}
      <div className="mt-8">
        <SourcesToggle ids={['leontiefNobel', 'eeioa', 'exiobase', 'mrioDifferences']} />
      </div>
    </div>
  );
}
