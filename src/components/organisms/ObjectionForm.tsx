import { useId, useState, type FormEvent } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { fmt } from '../../lib/format';
import { STORAGE_KEYS, readJson, writeStorage } from '../../lib/storage';
import { Button } from '../atoms/Button';
import { LottieBadge } from '../molecules/LottieBadge';

interface Saved {
  text: string;
  at: string;
}

/** "Your objection" — a gesture of openness. No backend: saved in this browser only. */
export function ObjectionForm() {
  const { t } = useI18n();
  const f = t.skeptic.form;
  const id = useId();
  const [text, setText] = useState('');
  const [error, setError] = useState(false);
  const [count, setCount] = useState(() => readJson<Saved[]>(STORAGE_KEYS.objections, []).length);
  const [done, setDone] = useState(false);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const value = text.trim();
    if (value.length < 3) {
      setError(true);
      setDone(false);
      return;
    }
    const list = readJson<Saved[]>(STORAGE_KEYS.objections, []);
    list.push({ text: value.slice(0, 2000), at: new Date().toISOString() });
    writeStorage(STORAGE_KEYS.objections, JSON.stringify(list));
    setCount(list.length);
    setText('');
    setError(false);
    setDone(true);
  };

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-8">
      <label htmlFor={`${id}-text`} className="ui-text block text-[1rem] font-bold">
        {f.label}
      </label>
      <textarea
        id={`${id}-text`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={5}
        placeholder={f.placeholder}
        aria-invalid={error}
        aria-describedby={`${id}-privacy${error ? ` ${id}-err` : ''}`}
        className="mt-2 w-full rounded-2xl border border-line bg-bg p-4 text-ink placeholder:text-ink-2"
      />
      <p id={`${id}-privacy`} className="mt-2 text-[0.88rem] text-ink-2">
        {f.privacy}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Button type="submit" variant="primary">
          {f.submit}
        </Button>
        {count > 0 && <span className="ui-text text-[0.88rem] text-ink-2">{fmt(f.saved, { n: count })}</span>}
      </div>
      <div aria-live="polite" className="mt-3">
        {error && (
          <p id={`${id}-err`} className="font-semibold text-over">
            {f.empty}
          </p>
        )}
        {done && (
          <p className="flex items-center gap-3">
            <LottieBadge />
            {f.thanks}
          </p>
        )}
      </div>
    </form>
  );
}
