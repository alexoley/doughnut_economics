import { Copy, Download, Info } from 'lucide-react';
import { useId, useState } from 'react';
import { Button } from '../atoms/Button';
import { DoneBadge } from '../molecules/DoneBadge';
import { useExtra } from '../molecules/Extra';

type Status = 'idle' | 'empty' | 'copied' | 'copyFailed' | 'downloaded';

/**
 * "Your objection": a demonstration form, labelled as one. There is no server,
 * so the text goes nowhere unless the person copies it or downloads a file.
 */
export function ObjectionForm() {
  const { x, xLang } = useExtra();
  const f = x.skeptic.form;
  const id = useId();
  const [text, setText] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  const value = text.trim();
  const ready = () => {
    if (value.length < 3) {
      setStatus('empty');
      document.getElementById(`${id}-text`)?.focus();
      return false;
    }
    return true;
  };

  const copy = async () => {
    if (!ready()) return;
    try {
      await navigator.clipboard.writeText(value);
      setStatus('copied');
    } catch {
      setStatus('copyFailed');
    }
  };

  const download = () => {
    if (!ready()) return;
    const url = URL.createObjectURL(new Blob([value + '\n'], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = f.fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus('downloaded');
  };

  return (
    <form onSubmit={(e) => e.preventDefault()} noValidate lang={xLang} className="rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-8">
      <p id={`${id}-demo`} className="flex items-start gap-3 rounded-2xl bg-panel p-4 text-[0.92rem]">
        <Info aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
        {f.demoNote}
      </p>
      <label htmlFor={`${id}-text`} className="ui-text mt-5 block text-[1rem] font-bold">
        {f.label}
      </label>
      <textarea
        id={`${id}-text`}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          if (status !== 'idle') setStatus('idle');
        }}
        rows={6}
        maxLength={4000}
        placeholder={f.placeholder}
        aria-invalid={status === 'empty'}
        aria-describedby={`${id}-demo${status === 'empty' ? ` ${id}-err` : ''}`}
        className="mt-2 w-full rounded-2xl border border-line bg-bg p-4 text-ink placeholder:text-ink-2"
      />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button type="button" variant="primary" onClick={copy}>
          <Copy aria-hidden="true" className="h-4 w-4" />
          {f.copy}
        </Button>
        <Button type="button" onClick={download}>
          <Download aria-hidden="true" className="h-4 w-4" />
          {f.download}
        </Button>
      </div>
      <div aria-live="polite" className="mt-3 min-h-6">
        {status === 'empty' && (
          <p id={`${id}-err`} className="font-semibold text-over">
            {f.empty}
          </p>
        )}
        {status === 'copyFailed' && <p className="font-semibold">{f.copyFailed}</p>}
        {(status === 'copied' || status === 'downloaded') && (
          <p className="flex items-center gap-3">
            <DoneBadge size={36} />
            {status === 'copied' ? f.copied : f.fileName}
          </p>
        )}
      </div>
    </form>
  );
}
