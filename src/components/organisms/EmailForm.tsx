import { useId, useState, type FormEvent } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { Button } from '../atoms/Button';
import { LottieBadge } from '../molecules/LottieBadge';

/** Newsletter stub. No backend: the address is validated and then discarded. */
export function EmailForm() {
  const { t } = useI18n();
  const f = t.footer;
  const id = useId();
  const [status, setStatus] = useState<'idle' | 'invalid' | 'done'>('idle');

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = new FormData(e.currentTarget).get('email');
    const ok = typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
    setStatus(ok ? 'done' : 'invalid');
    if (ok) e.currentTarget.reset();
  };

  return (
    <form onSubmit={onSubmit} noValidate aria-describedby={`${id}-note`}>
      <h2 className="ui-text text-[1.1rem] font-bold">{f.emailTitle}</h2>
      <label htmlFor={`${id}-email`} className="ui-text mt-3 block text-[0.9rem] font-semibold">
        {f.emailLabel}
      </label>
      <div className="mt-1.5 flex flex-wrap gap-2">
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          aria-invalid={status === 'invalid'}
          aria-describedby={status === 'invalid' ? `${id}-err` : undefined}
          className="min-h-11 min-w-0 flex-1 rounded-full border border-line bg-surface px-4 text-ink placeholder:text-ink-2"
        />
        <Button type="submit" variant="primary">
          {f.emailSubmit}
        </Button>
      </div>
      <p id={`${id}-note`} className="mt-2 text-[0.85rem] text-ink-2">
        {f.emailNote}
      </p>
      <div aria-live="polite" className="mt-2">
        {status === 'invalid' && (
          <p id={`${id}-err`} className="text-[0.9rem] font-semibold text-over">
            {f.emailInvalid}
          </p>
        )}
        {status === 'done' && (
          <p className="flex items-center gap-3 text-[0.92rem]">
            <LottieBadge size={44} />
            {f.emailThanks}
          </p>
        )}
      </div>
    </form>
  );
}
