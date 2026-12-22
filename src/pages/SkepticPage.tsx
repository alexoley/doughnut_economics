import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router';
import { Container } from '../components/atoms/Container';
import { TranslationNote, useExtra } from '../components/molecules/Extra';
import { NextPageLink } from '../components/molecules/NextPageLink';
import { PageHeader } from '../components/molecules/PageHeader';
import { Section } from '../components/molecules/Section';
import { ObjectionForm } from '../components/organisms/ObjectionForm';
import { SkepticCard } from '../components/organisms/SkepticCard';
import type { SkepticTopic } from '../content/extra/types';
import { useSettings } from '../hooks/settings';
import { usePageMeta } from '../hooks/usePageMeta';
import { useI18n } from '../i18n/I18nProvider';
import { fmt } from '../lib/format';

type Filter = SkepticTopic | 'all';
const FILTERS: Filter[] = ['all', 'growth', 'fairness', 'science', 'practice', 'politics'];

export default function SkepticPage() {
  usePageMeta('skeptic');
  const { t } = useI18n();
  const { x, xLang } = useExtra();
  const s = x.skeptic;
  const total = s.items.length;
  const { reducedMotion } = useSettings();
  const { hash } = useLocation();
  const [filter, setFilter] = useState<Filter>('all');
  const [open, setOpen] = useState<Record<string, boolean>>({});

  const visible = useMemo(() => s.items.filter((it) => filter === 'all' || it.topic === filter), [s.items, filter]);

  const goTo = (id: string, smooth: boolean) => {
    const el = document.getElementById(`objection-${id}`);
    if (!el) return;
    el.scrollIntoView({ behavior: smooth && !reducedMotion ? 'smooth' : 'auto', block: 'start' });
    el.focus({ preventScroll: true });
  };

  // A link straight to a card (…/skeptic/#objection-milanovic) opens it, even if a filter hid it.
  useEffect(() => {
    const id = /^#objection-([\w-]+)$/.exec(hash)?.[1];
    if (!id || !s.items.some((it) => it.id === id)) return;
    setFilter('all');
    setOpen((o) => ({ ...o, [id]: true }));
    const raf = requestAnimationFrame(() => goTo(id, false));
    return () => cancelAnimationFrame(raf);
    // goTo reads the latest motion setting; re-running on it is not wanted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash, s.items]);

  return (
    <>
      <PageHeader title={t.skeptic.title} lead={s.lead} summary={t.skeptic.summary} view="skeptic" calm />

      <section aria-labelledby="objections-title" className="py-12 sm:py-16" lang={xLang}>
        <Container>
          <TranslationNote className="mb-6" />
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="prose-width space-y-4 text-[1.08rem]">
              {s.intro.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <nav aria-labelledby="objections-title">
              <h2 id="objections-title" className="ui-text text-[1rem] font-bold">
                {s.labels.index} ({total})
              </h2>
              <ol className="mt-3 flex flex-col">
                {s.items.map((it, i) => (
                  <li key={it.id} hidden={!visible.includes(it)}>
                    <a
                      href={`#objection-${it.id}`}
                      onClick={(e) => {
                        // No hash navigation, so this works with every router mode.
                        e.preventDefault();
                        goTo(it.id, true);
                      }}
                      className="ui-text flex min-h-11 items-center gap-3 border-b border-line py-2 text-[0.95rem] text-ink no-underline hover:text-ocean"
                    >
                      <span className="w-5 shrink-0 font-bold text-ink-2 tabular-nums">{i + 1}</span>
                      <span>{it.ask}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>

          <div role="group" aria-labelledby="topic-label" className="mt-12">
            <p id="topic-label" className="ui-text text-[0.95rem] font-bold">
              {s.topicLabel}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                  className="ui-text inline-flex min-h-11 items-center rounded-full px-4 text-[0.92rem] font-semibold ring-1 ring-line ring-inset hover:ring-ink-2 aria-pressed:bg-ink aria-pressed:text-bg aria-pressed:ring-ink"
                >
                  {s.topics[f]}
                </button>
              ))}
            </div>
            <p aria-live="polite" className="ui-text mt-3 text-[0.9rem] text-ink-2">
              {fmt(s.shown, { n: visible.length, total })}
            </p>
          </div>

          <div className="mt-6">
            {s.items.map((it, i) => (
              <SkepticCard
                key={it.id}
                item={it}
                n={i + 1}
                total={total}
                hidden={!visible.includes(it)}
                open={open[it.id] ?? false}
                onOpenChange={(o) => setOpen((prev) => (prev[it.id] === o ? prev : { ...prev, [it.id]: o }))}
              />
            ))}
          </div>
        </Container>
      </section>

      <Section id="your-objection" title={s.form.title} lead={s.form.lead} tone="panel" lang={xLang}>
        <div className="max-w-3xl">
          <ObjectionForm />
        </div>
      </Section>

      <NextPageLink current="skeptic" />
    </>
  );
}
