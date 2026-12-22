import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import en from '../../content/en';
import CountPage from '../../pages/CountPage';
import { useWorld } from '../../store/world';
import { renderWithProviders } from '../../test/render';
import { NEED_SHAPE } from '../../world/shapes';
import { BuildDoughnut } from '../organisms/BuildDoughnut';
import { CeilingExplorer } from '../organisms/CeilingExplorer';
import { HoleExplorer } from '../organisms/HoleExplorer';
import { TrimTabGame } from '../organisms/TrimTabGame';

const missingSquares = (card: HTMLElement) => card.querySelectorAll('.grid-cols-10 > .border-dashed').length;

describe('HoleExplorer', () => {
  beforeEach(() => act(() => useWorld.getState().select(null)));

  it('shows a need as 100 squares, with as many missing as the 2022 indicator says', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HoleExplorer />);
    const card = screen.getByRole('article');
    expect(within(card).getByRole('heading', { level: 3 })).toHaveTextContent('Food');
    expect(card).toHaveTextContent('10%of people are undernourished');
    expect(missingSquares(card)).toBe(10);

    await user.click(screen.getByRole('button', { name: 'Energy' }));
    expect(screen.getByRole('button', { name: 'Energy' })).toHaveAttribute('aria-pressed', 'true');
    expect(card).toHaveTextContent('8%lack electricity');
    expect(missingSquares(card)).toBe(8);
    // The same choice turns the 3D world to that sector.
    expect(useWorld.getState().selection).toEqual({ kind: 'need', id: 'energy' });
  });

  it('shows an index as a score out of 100, without squares that would read as people', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HoleExplorer />);
    await user.click(screen.getByRole('button', { name: 'Equality' }));
    const card = screen.getByRole('article');
    expect(card).toHaveTextContent('35 / 100');
    expect(card).not.toHaveTextContent('35%');
    expect(missingSquares(card)).toBe(0);
    expect(card).toHaveTextContent(en.extra.explore.hole.indexNote);
  });

  it('follows a need chosen in the 3D world, and resets', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HoleExplorer />);
    act(() => useWorld.getState().select({ kind: 'need', id: 'water' }));
    expect(within(screen.getByRole('article')).getByRole('heading', { level: 3 })).toHaveTextContent('Water and sanitation');
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(useWorld.getState().selection).toBeNull();
    expect(within(screen.getByRole('article')).getByRole('heading', { level: 3 })).toHaveTextContent('Food');
  });
});

describe('CeilingExplorer', () => {
  beforeEach(() => act(() => useWorld.getState().select(null)));

  it('says what a boundary is, what crossing it affects and what helps', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CeilingExplorer />);
    const card = screen.getByRole('article');
    expect(card).toHaveTextContent(en.doughnut.ceilings.climate.short);
    expect(card).toHaveTextContent(en.doughnut.ceilings.climate.breach);
    expect(card).toHaveTextContent(en.extra.explore.ceiling.helpsBy.climate);
    expect(card).toHaveTextContent('+94% beyond the boundary');

    await user.click(screen.getByRole('button', { name: en.doughnut.ceilings.ozone.name }));
    expect(card).toHaveTextContent(en.extra.explore.ceiling.helpsBy.ozone);
    expect(within(card).getAllByText('within the boundary').length).toBeGreaterThan(0);
    expect(card).not.toHaveTextContent('beyond the boundary');
  });

  it('notes the visual cap only where a bar is cut short', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CeilingExplorer />);
    const card = screen.getByRole('article');
    expect(card).not.toHaveTextContent('The bar stops at');
    await user.click(screen.getByRole('button', { name: en.doughnut.ceilings.chemical.name }));
    expect(card).toHaveTextContent('+3,174% beyond the boundary');
    expect(card).toHaveTextContent('The bar stops at 200% beyond the boundary');
  });
});

describe('What things are made of', () => {
  it('walks the chain link by link with buttons, and the particles follow', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CountPage />);
    expect(screen.getByText('Link 1 of 5')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Back/ })).toHaveAttribute('aria-disabled', 'true');
    await user.click(screen.getByRole('button', { name: /^Next link/ }));
    expect(screen.getByText('Link 2 of 5')).toBeInTheDocument();
    expect(useWorld.getState().figure).toBe('bolt');
    // The chain chips jump straight to a link.
    await user.click(screen.getByRole('button', { name: /Emissions/ }));
    expect(screen.getByText('Link 5 of 5')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Next link/ })).toHaveAttribute('aria-disabled', 'true');
  });

  it('under the hood, more demand means more output, and cleaner energy fewer emissions', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CountPage />);
    await user.click(screen.getByRole('button', { name: 'Under the hood' }));
    const results = screen.getByRole('table', { name: /Output, emissions per unit/ });
    const totalRow = () => within(results).getByRole('row', { name: /^Total/ });
    const cells = () => within(totalRow()).getAllByRole('cell').map((c) => c.textContent);
    // One T-shirt: the economy works 2.11 units in all and emits 1.47.
    expect(cells()).toEqual(['1.0', '2.11', '', '1.47']);
    await user.click(screen.getByRole('button', { name: 'More: Transport' }));
    expect(Number(cells()[1])).toBeGreaterThan(2.11);
    await user.click(screen.getByRole('radio', { name: 'Almost all clean' }));
    expect(Number(cells()[3])).toBeLessThan(1.47);
  });
});

describe('BuildDoughnut', () => {
  afterEach(() => act(() => useWorld.getState().setBuilt(null)));
  const b = en.extra.build;

  it('adds pieces in order or by choice, and the world shows only what is built', async () => {
    const user = userEvent.setup();
    const { unmount } = renderWithProviders(<BuildDoughnut />);
    expect(screen.getByText('0 of 21 pieces')).toBeInTheDocument();
    // Until the first piece the world stays whole.
    expect(useWorld.getState().built).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Add next: Food' }));
    expect(screen.getByText('1 of 21 pieces')).toBeInTheDocument();
    expect(useWorld.getState().built).toEqual({ needs: ['food'], ceilings: [] });
    expect(useWorld.getState().figure).toBe(NEED_SHAPE.food);
    expect(screen.getByRole('button', { name: 'Add next: Health' })).toBeInTheDocument();

    const climate = en.doughnut.ceilings.climate.name;
    await user.click(screen.getByRole('button', { name: climate }));
    expect(screen.getByRole('button', { name: climate })).toHaveAttribute('aria-pressed', 'true');
    expect(useWorld.getState().built?.ceilings).toEqual(['climate']);
    expect(screen.getByRole('img', { name: 'The Doughnut as built so far: 2 of 21 pieces.' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: climate }));
    expect(useWorld.getState().built?.ceilings).toEqual([]);

    await user.click(screen.getByRole('button', { name: b.addAll }));
    expect(screen.getByText(b.done)).toBeInTheDocument();
    expect(useWorld.getState().built?.needs).toHaveLength(12);
    expect(useWorld.getState().built?.ceilings).toHaveLength(9);

    await user.click(screen.getByRole('button', { name: b.reset }));
    expect(screen.getByRole('button', { name: 'Add next: Food' })).toBeInTheDocument();
    expect(useWorld.getState().built).toEqual({ needs: [], ceilings: [] });
    unmount();
    expect(useWorld.getState().built).toBeNull();
  });
});

describe('TrimTabGame (motion paused: one press = one second)', () => {
  beforeEach(() => act(() => useWorld.getState().setPaused(true)));
  afterEach(() => act(() => useWorld.getState().setPaused(false)));
  const g = en.extra.trim;
  const status = () => document.querySelector('[id$="-status"]')!.textContent!;

  it('moves the tab one way and the rudder the other, by keys and buttons, and resets', async () => {
    const user = userEvent.setup();
    renderWithProviders(<TrimTabGame audience="adult" />);
    expect(status()).toBe('Trim tab straight; rudder straight; ship holding its course; harbour 45° to the right, far away.');
    expect(screen.getByText(g.stillNote)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Turn right/ }));
    expect(status()).toMatch(/^Trim tab 30° to the left; rudder \d+° to the right; ship turning right;/);

    screen.getByRole('application', { name: g.seaLabel }).focus();
    for (let i = 0; i < 3; i++) await user.keyboard('{ArrowLeft}');
    expect(status()).toMatch(/^Trim tab 30° to the right; rudder \d+° to the left;/);

    await user.click(screen.getByRole('button', { name: g.reset }));
    expect(status()).toBe('Trim tab straight; rudder straight; ship holding its course; harbour 45° to the right, far away.');
  });

  it('reaches the harbour with small corrections, then offers actions for the chosen group', async () => {
    const user = userEvent.setup();
    renderWithProviders(<TrimTabGame audience="teen" />);
    for (let i = 0; i < 80 && !status().startsWith('In the harbour'); i++) {
      const harbour = status().split('; ').pop()!;
      const name = harbour.includes('to the right') ? /Turn right/ : harbour.includes('to the left') ? /Turn left/ : /Sail on/;
      await user.click(screen.getByRole('button', { name }));
    }
    expect(status()).toBe(g.arrived);
    expect(screen.getByRole('heading', { name: g.nextTitle })).toBeInTheDocument();
    for (const a of en.act.actions.teen.slice(0, 3)) expect(screen.getByText(a)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: g.allActions })).toHaveAttribute('href', '#actions-title');
  });
});
