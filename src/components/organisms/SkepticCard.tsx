import { ChevronDown, Link2, Scale, ThumbsUp } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import type { ObjectionV2 } from '../../content/extra/types';
import { useI18n } from '../../i18n/I18nProvider';
import { fmt } from '../../lib/format';
import { STORAGE_KEYS, readJson, writeStorage } from '../../lib/storage';
import { useExtra } from '../molecules/Extra';
import { SourcesToggle } from '../molecules/SourcesToggle';

type Vote = 'yes' | 'partly' | 'no';

/** "Did this change your mind?" Kept on this device only; nobody collects answers. */
function MindPoll({ id }: { id: string }) {
  const { x } = useExtra();
  const p = x.skeptic.poll;
  const uid = useId();
  const [vote, setVote] = useState<Vote | null>(null);
  useEffect(() => {
    setVote(readJson<Record<string, Vote>>(STORAGE_KEYS.skepticPoll, {})[id] ?? null);
  }, [id]);
  const save = (v: Vote | null) => {
    const all = readJson<Record<string, Vote>>(STORAGE_KEYS.skepticPoll, {});
    if (v) all[id] = v;
    else delete all[id];
    writeStorage(STORAGE_KEYS.skepticPoll, JSON.stringify(all));
    setVote(v);
  };
  return (
    <fieldset className="min-w-0">
      <legend className="ui-text text-[0.92rem] font-bold">{p.question}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {(['yes', 'partly', 'no'] as const).map((v) => (
          <label
            key={v}
            className="ui-text inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 text-[0.92rem] font-semibold ring-1 ring-line ring-inset has-[:checked]:bg-ink has-[:checked]:text-bg has-[:checked]:ring-ink has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ocean"
          >
            <input type="radio" name={`${uid}-vote`} value={v} checked={vote === v} onChange={() => save(v)} className="sr-only" />
            {p[v]}
          </label>
        ))}
      </div>
      <div aria-live="polite">
        {vote && (
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.86rem] text-ink-2">
            <ThumbsUp aria-hidden="true" className="h-4 w-4" />
            <span>{p.saved}</span>
            <button type="button" onClick={() => save(null)} className="ui-text inline-flex min-h-11 items-center font-semibold text-ocean underline">
              {p.clear}
            </button>
          </p>
        )}
      </div>
    </fieldset>
  );
}

/** Copies a link straight to this card and puts it in the address bar. */
function CopyLink({ id }: { id: string }) {
  const { x } = useExtra();
  const [copied, setCopied] = useState(false);
  const onClick = async () => {
    const base = window.location.href.split('#objection-')[0].replace(/#$/, '');
    const url = `${base}#objection-${id}`;
    try {
      window.history.replaceState(window.history.state, '', url);
    } catch {
      /* sandboxed: the address bar keeps the old address */
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-live="polite" className="ui-text text-[0.85rem] font-semibold text-dough-deep">
        {copied ? x.skeptic.labels.linkCopied : ''}
      </span>
      <button
        type="button"
        onClick={onClick}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-2 hover:bg-panel hover:text-ink"
        title={x.skeptic.labels.copyLink}
      >
        <Link2 aria-hidden="true" className="h-5 w-5" />
        <span className="sr-only">{x.skeptic.labels.copyLink}</span>
      </button>
    </span>
  );
}

/**
 * One objection, in the order the brief asks for: the objection in its
 * strongest form, a short answer, the detailed answer (a native disclosure,
 * readable without JavaScript), where the skeptic is right, what remains
 * disputed, sources. The last three are never hidden behind a click.
 */
export function SkepticCard({
  item,
  n,
  total,
  open,
  onOpenChange,
  hidden = false,
}: {
  item: ObjectionV2;
  n: number;
  total: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hidden?: boolean;
}) {
  const { t } = useI18n();
  const { x, xLang } = useExtra();
  const l = x.skeptic.labels;
  const uid = useId();
  const q = t.meta.quotes;

  return (
    <article
      id={`objection-${item.id}`}
      tabIndex={-1}
      hidden={hidden}
      aria-labelledby={`${uid}-obj`}
      lang={xLang}
      className="scroll-mt-24 border-t-2 border-ink py-10 outline-none"
      data-testid={`skeptic-${item.id}`}
    >
      <div className="flex items-center justify-between gap-4">
        <p className="ui-text text-[0.85rem] font-semibold text-ink-2">
          {l.objection} {fmt(l.counter, { n, total })}
          <span aria-hidden="true"> · </span>
          <span className="text-ink">{x.skeptic.topics[item.topic]}</span>
        </p>
        <CopyLink id={item.id} />
      </div>

      <h3 id={`${uid}-obj`} className="mt-3 max-w-[52rem] [font-family:var(--font-serif)] text-[clamp(1.35rem,1.15rem+0.8vw,1.75rem)] leading-snug font-semibold tracking-normal">
        <span aria-hidden="true" className="text-ink-2">
          {q[0]}
        </span>
        {item.objection}
        <span aria-hidden="true" className="text-ink-2">
          {q[1]}
        </span>
      </h3>
      {item.voice && (
        <p className="mt-3 max-w-[52rem] text-[0.95rem] text-ink-2">
          <span className="ui-text font-semibold text-ink">{l.voice}:</span> {item.voice}
        </p>
      )}

      <div className="mt-6 max-w-[52rem] border-s-4 border-dough ps-5">
        <p className="ui-text text-[0.9rem] font-bold">{l.shortAnswer}</p>
        <p className="mt-1 text-[1.08rem]">{item.shortAnswer}</p>
      </div>

      <details className="group mt-5 max-w-[52rem]" open={open} onToggle={(e) => onOpenChange?.(e.currentTarget.open)}>
        <summary className="ui-text inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-full bg-panel px-5 text-[0.95rem] font-semibold hover:bg-ocean-soft [&::-webkit-details-marker]:hidden">
          {l.fullAnswer}
          <ChevronDown aria-hidden="true" className="h-4 w-4 transition-transform group-open:rotate-180" />
        </summary>
        <div className="space-y-3 pt-5 text-[1.02rem]">
          {item.answer.map((a) => (
            <p key={a}>{a}</p>
          ))}
        </div>
      </details>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <section aria-labelledby={`${uid}-right`} className="rounded-3xl bg-ocean-soft p-6">
          <h4 id={`${uid}-right`} className="ui-text flex items-center gap-2 text-[0.98rem] font-bold">
            <ThumbsUp aria-hidden="true" className="h-5 w-5" />
            {l.skepticRight}
          </h4>
          <ul className="mt-3 list-disc space-y-2 ps-5">
            {item.skepticRight.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
        <section aria-labelledby={`${uid}-contested`} className="rounded-3xl bg-sandpanel p-6">
          <h4 id={`${uid}-contested`} className="ui-text flex items-center gap-2 text-[0.98rem] font-bold text-short">
            <Scale aria-hidden="true" className="h-5 w-5" />
            {l.contested}
          </h4>
          <ul className="mt-3 list-disc space-y-2 ps-5">
            {item.contested.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-x-10 gap-y-6">
        <SourcesToggle ids={item.sources} />
        <MindPoll id={item.id} />
      </div>
    </article>
  );
}
