import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import en from '../../content/en';
import { STORAGE_KEYS } from '../../lib/storage';
import { renderWithProviders } from '../../test/render';
import { FindSpot } from '../molecules/FindSpot';
import { SkepticAsks } from '../molecules/SkepticAsks';
import { FindsList } from '../organisms/FindsList';
import { PassOn } from '../organisms/PassOn';
import { SixtySeconds } from '../organisms/SixtySeconds';

const g = en.extra.passOn;

describe('PassOn (time-binding)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('keeps the text only in this browser, lights the thread and deletes on request', async () => {
    const user = userEvent.setup();
    renderWithProviders(<PassOn />);
    expect(screen.getByRole('img')).toHaveAccessibleName(`Threads of light run from the people before us to the people after us. ${g.stateEmpty}`);
    await user.type(screen.getByRole('textbox', { name: g.label }), 'How to mend a bicycle tyre');
    expect(screen.getByText('26 / 280')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: g.save }));
    expect(window.localStorage.getItem(STORAGE_KEYS.passOn)).toBe('How to mend a bicycle tyre');
    expect(screen.getByRole('status')).toHaveTextContent(g.saved);
    expect(screen.getByRole('img')).toHaveAccessibleName(/runs on into the future/);

    await user.click(screen.getByRole('button', { name: g.remove }));
    expect(window.localStorage.getItem(STORAGE_KEYS.passOn)).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent(g.removed);
  });

  it('shows what was kept on an earlier visit', () => {
    window.localStorage.setItem(STORAGE_KEYS.passOn, 'Plant trees early');
    renderWithProviders(<PassOn />);
    expect(screen.getByText('Plant trees early', { selector: 'blockquote p' })).toBeInTheDocument();
  });

  it('does not break when storage is unavailable', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    const user = userEvent.setup();
    renderWithProviders(<PassOn />);
    await user.type(screen.getByRole('textbox'), 'Listen first');
    await user.click(screen.getByRole('button', { name: g.save }));
    // It says honestly that nothing was kept.
    expect(screen.getByRole('status')).toHaveTextContent(g.notKept);
  });
});

describe('SkepticAsks', () => {
  it('links to the objection on the skeptic page, in the language being read', () => {
    renderWithProviders(<SkepticAsks ids={['utopia', 'power']} />, { lang: 'uk', route: '/uk/act/' });
    const links = screen.getAllByRole('link');
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/uk/skeptic/#objection-utopia', '/uk/skeptic/#objection-power']);
    expect(links[0]).toHaveTextContent('Хіба це не утопія?');
  });
});

describe('SixtySeconds', () => {
  it('has five steps with Back, Next and Skip', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderWithProviders(<SixtySeconds open onClose={onClose} />);
    const s = en.home.sixty;
    expect(s.steps).toHaveLength(5);
    expect(screen.getByText('Step 1 of 5')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: s.next }));
    expect(screen.getByText('Step 2 of 5')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: s.prev }));
    expect(screen.getByText('Step 1 of 5')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: s.skip }));
    expect(onClose).toHaveBeenCalled();
  });
});

describe('Hidden finds', () => {
  afterEach(() => window.localStorage.clear());

  it('open a fact with its source, and /about lists every find with the opened ones marked', async () => {
    const user = userEvent.setup();
    const { unmount } = renderWithProviders(<FindSpot id="leontief1973" />);
    const f = en.extra.finds;
    const spot = screen.getByRole('button', { name: f.spot });
    expect(spot).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(f.items.leontief1973)).not.toBeVisible();
    await user.click(spot);
    expect(screen.getByRole('button', { name: f.hide })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(f.items.leontief1973)).toBeVisible();
    expect(screen.getByRole('link', { name: /Wassily Leontief — Facts/ })).toHaveAttribute('href', 'https://www.nobelprize.org/prizes/economic-sciences/1973/leontief/facts/');
    unmount();

    renderWithProviders(<FindsList />);
    expect(screen.getAllByRole('listitem')).toHaveLength(6);
    expect(screen.getAllByText(f.found)).toHaveLength(1);
    expect(screen.getByText(f.items.leontief1973).closest('li')).toHaveTextContent(f.found);
  });
});
