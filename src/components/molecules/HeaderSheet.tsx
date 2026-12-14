import { X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

/**
 * A header popover that becomes a full-width sheet on phones:
 * dimmed backdrop, close button, Esc and outside click close it,
 * and focus returns to the trigger.
 */
export function HeaderSheet({
  buttonLabel,
  buttonContent,
  title,
  closeLabel,
  children,
}: {
  buttonLabel: string;
  buttonContent: ReactNode;
  title: string;
  closeLabel: string;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="ui-text inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full bg-panel px-3 text-[0.85rem] font-bold text-ink hover:bg-ocean-soft"
      >
        {buttonContent}
        <span className="sr-only">{buttonLabel}</span>
      </button>
      {open && (
        // Dim the page on phones so the panel reads as a sheet, not a stray box.
        <div aria-hidden="true" onClick={() => close(false)} className="fixed inset-0 z-40 bg-[rgb(4_16_28/0.45)] sm:hidden" />
      )}
      <div
        id={panelId}
        role="group"
        aria-labelledby={`${panelId}-title`}
        hidden={!open}
        className="fixed inset-x-3 top-[4.6rem] z-50 max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-3xl bg-surface p-5 text-ink shadow-soft ring-1 ring-line sm:absolute sm:inset-x-auto sm:top-auto sm:end-0 sm:mt-3 sm:w-[23rem] sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <p id={`${panelId}-title`} className="ui-text text-[1.1rem] font-bold">
            {title}
          </p>
          <button
            type="button"
            onClick={() => close()}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-panel hover:bg-ocean-soft"
          >
            <X aria-hidden="true" className="h-5 w-5" />
            <span className="sr-only">{closeLabel}</span>
          </button>
        </div>
        {children(() => close())}
      </div>
    </div>
  );
}
