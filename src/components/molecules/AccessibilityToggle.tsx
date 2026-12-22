import { Accessibility, Monitor, Moon, Sun } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import type { GraphicsChoice } from '../../content/types';
import { useSettings, type MotionChoice, type TextSize, type ThemeChoice } from '../../hooks/settings';
import { useI18n } from '../../i18n/I18nProvider';
import { effectiveLevel, useWorld } from '../../store/world';
import { HeaderSheet } from './HeaderSheet';

function Choice<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
  columns = 3,
  hint,
}: {
  legend: string;
  name: string;
  value: T;
  options: { value: T; label: string; icon?: ReactNode }[];
  onChange: (v: T) => void;
  columns?: number;
  hint?: ReactNode;
}) {
  return (
    <fieldset className="mt-5 min-w-0">
      <legend className="ui-text mb-2.5 text-[0.88rem] font-semibold text-ink-2">{legend}</legend>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {options.map((o) => (
          <label
            key={o.value}
            className="ui-text flex min-h-12 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl bg-panel px-1.5 py-2 text-center text-[0.8rem] leading-tight font-semibold ring-inset transition-colors has-[:checked]:bg-ocean-soft has-[:checked]:ring-2 has-[:checked]:ring-ocean has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus"
          >
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
            {o.icon}
            {o.label}
          </label>
        ))}
      </div>
      {hint}
    </fieldset>
  );
}

function Switch({ id, label, hint, on, onToggle }: { id: string; label: string; hint: string; on: boolean; onToggle: () => void }) {
  return (
    <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl bg-panel p-4">
      <div className="min-w-0">
        <p id={`${id}-l`} className="ui-text text-[0.98rem] font-bold">
          {label}
        </p>
        <p id={`${id}-h`} className="ui-text mt-1 text-[0.82rem] leading-snug text-ink-2">
          {hint}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={`${id}-l`}
        aria-describedby={`${id}-h`}
        onClick={onToggle}
        className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full ring-1 ring-inset transition-colors ${
          on ? 'bg-dough-deep ring-dough-deep' : 'bg-surface ring-line'
        }`}
      >
        <span
          aria-hidden="true"
          className={`inline-block h-6 w-6 rounded-full shadow transition-transform ${
            on ? 'translate-x-7 bg-white rtl:-translate-x-7' : 'translate-x-1 bg-ink-2 rtl:-translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

/**
 * The "Comfort" panel: graphics level, motion, text size, theme, sound and
 * simplified mode. Every choice is saved in this browser only.
 */
export function AccessibilityToggle() {
  const { t } = useI18n();
  const c = t.chrome;
  const { theme, setTheme, simplified, setSimplified, motion, setMotion, textSize, setTextSize } = useSettings();
  const graphicsChoice = useWorld((s) => s.graphicsChoice);
  const setGraphicsChoice = useWorld((s) => s.setGraphicsChoice);
  const failed = useWorld((s) => s.failed);
  const level = useWorld((s) => effectiveLevel(s));
  const sound = useWorld((s) => s.sound);
  const setSound = useWorld((s) => s.setSound);
  const volume = useWorld((s) => s.volume);
  const setVolume = useWorld((s) => s.setVolume);
  const id = useId();

  const levelName = level === 1 ? c.graphicsOptions.light : level === 2 ? c.graphicsOptions.standard : c.graphicsOptions.max;
  const graphics: { value: GraphicsChoice; label: string }[] = (['auto', 'light', 'standard', 'max'] as const).map((v) => ({
    value: v,
    label: c.graphicsOptions[v],
  }));

  return (
    <HeaderSheet
      buttonLabel={t.ui.settings}
      buttonContent={<Accessibility aria-hidden="true" className="h-5 w-5" />}
      title={t.ui.settings}
      closeLabel={t.home.sixty.close}
    >
      {() => (
        <>
          <Choice
            legend={c.graphics}
            name={`${id}-gfx`}
            value={graphicsChoice}
            options={graphics}
            onChange={setGraphicsChoice}
            columns={2}
            hint={
              <p className="ui-text mt-2 text-[0.8rem] leading-snug text-ink-2" aria-live="polite">
                {failed ? c.graphicsFallback : c.graphicsActive.replace('{level}', levelName)} {c.graphicsHint}
              </p>
            }
          />
          <Choice<MotionChoice>
            legend={c.motion}
            name={`${id}-motion`}
            value={motion}
            options={[
              { value: 'system', label: c.motionOptions.system },
              { value: 'reduce', label: c.motionOptions.reduce },
            ]}
            onChange={setMotion}
            columns={2}
          />
          <Choice<TextSize>
            legend={c.textSize}
            name={`${id}-text`}
            value={textSize}
            options={[
              { value: 'm', label: c.textSizeOptions.m, icon: <span aria-hidden="true" className="text-[0.95rem] font-extrabold">A</span> },
              { value: 'l', label: c.textSizeOptions.l, icon: <span aria-hidden="true" className="text-[1.15rem] font-extrabold">A</span> },
              { value: 'xl', label: c.textSizeOptions.xl, icon: <span aria-hidden="true" className="text-[1.35rem] font-extrabold">A</span> },
            ]}
            onChange={setTextSize}
          />
          <Choice<ThemeChoice>
            legend={t.ui.theme}
            name={`${id}-theme`}
            value={theme}
            options={[
              { value: 'light', label: t.ui.themeLight, icon: <Sun aria-hidden="true" className="h-5 w-5" /> },
              { value: 'dark', label: t.ui.themeDark, icon: <Moon aria-hidden="true" className="h-5 w-5" /> },
              { value: 'system', label: t.ui.themeSystem, icon: <Monitor aria-hidden="true" className="h-5 w-5" /> },
            ]}
            onChange={setTheme}
          />
          <Switch id={`${id}-sound`} label={c.sound} hint={c.soundHint} on={sound} onToggle={() => setSound(!sound)} />
          {sound && (
            <div className="mt-3 px-1">
              <label htmlFor={`${id}-vol`} className="ui-text text-[0.88rem] font-semibold text-ink-2">
                {c.volume}
              </label>
              <input
                id={`${id}-vol`}
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="mt-1 w-full accent-[var(--c-dough-deep)]"
              />
            </div>
          )}
          <Switch id={`${id}-simple`} label={t.ui.simplified} hint={t.ui.simplifiedHint} on={simplified} onToggle={() => setSimplified(!simplified)} />
        </>
      )}
    </HeaderSheet>
  );
}
