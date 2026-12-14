import { useEffect } from 'react';
import type { RouteKey } from '../content/types';
import { useI18n } from '../i18n/I18nProvider';
import { MANAGED_HEAD_SELECTOR, buildHead, renderHeadTags } from '../seo/head';
import { SITE_URL } from '../seo/site';

/**
 * Keeps <title>, description, canonical, hreflang, Open Graph, Twitter and JSON-LD
 * in step with client-side navigation. The first page a visitor (or a bot) loads
 * already has the same tags in its static HTML, written at build time.
 * `null` marks the 404 page, which gets noindex.
 */
export function usePageMeta(key: RouteKey | null): void {
  const { t, lang } = useI18n();
  useEffect(() => {
    const head = buildHead(t, lang, key, SITE_URL);
    document.title = head.title;
    const html = renderHeadTags(head);
    // Skip the swap when the static HTML already carries exactly these tags.
    const current = Array.from(document.head.querySelectorAll(MANAGED_HEAD_SELECTOR));
    const fresh = document.createElement('template');
    fresh.innerHTML = html;
    const same =
      current.length === fresh.content.children.length &&
      current.every((el, i) => el.isEqualNode(fresh.content.children[i] ?? null));
    if (same) return;
    current.forEach((el) => el.remove());
    document.head.append(fresh.content);
  }, [key, t, lang]);
}
