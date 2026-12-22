import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import en from '../../content/en';
import { CITIES } from '../../data/cities';
import { CONDITION_2022, conditionFromData, useWorld } from '../../store/world';
import { renderWithProviders } from '../../test/render';
import { DataYears } from '../organisms/DataYears';
import { DealMap } from '../organisms/DealMap';

describe('DataYears', () => {
  afterEach(() => act(() => useWorld.getState().setCondition(CONDITION_2022)));

  it('switches the bars, the table and the world between 2000 and 2022', async () => {
    const user = userEvent.setup();
    const { unmount } = renderWithProviders(<DataYears />);
    // The summary is counted from the study's own trend column.
    expect(screen.getByText('Social foundation: 17 of 22 indicators got better, 2 got worse.')).toBeInTheDocument();
    expect(screen.getByText('Ecological ceiling: 9 of 13 indicators got worse, 0 got better.')).toBeInTheDocument();

    const food = () => screen.getByText(en.extra.indicators.undernourished, { selector: 'p' });
    expect(food()).toHaveTextContent(/^10%/);
    expect(screen.getByText(en.extra.indicators.co2, { selector: 'p' })).toHaveTextContent(/^\+94%/);

    await user.click(screen.getByRole('button', { name: '2000' }));
    expect(screen.getByRole('button', { name: '2000' })).toHaveAttribute('aria-pressed', 'true');
    expect(food()).toHaveTextContent(/^13%/);
    expect(screen.getByText(en.extra.indicators.co2, { selector: 'p' })).toHaveTextContent(/^\+28%/);
    expect(useWorld.getState().condition).toEqual(conditionFromData(2000));

    // Every indicator is in the table, grouped under its dimension (21 group rows + 35 indicators + header).
    const table = screen.getByRole('table');
    expect(within(table).getAllByRole('row')).toHaveLength(1 + 21 + 35);
    const ozone = within(table).getByRole('rowheader', { name: en.extra.indicators.ozone }).closest('tr')!;
    expect(ozone).toHaveTextContent('−50%−53%about the same');

    unmount();
    expect(useWorld.getState().condition).toEqual(CONDITION_2022);
  });
});

describe('DealMap (globe and searchable list)', () => {
  const list = () => screen.getAllByRole('button').filter((b) => b.hasAttribute('aria-pressed'));

  it('filters places by name, country or kind of work, and shows the chosen one', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DealMap />);
    expect(screen.getByText(`${CITIES.length} of ${CITIES.length} places shown`)).toBeInTheDocument();
    // jsdom does not compute names for <svg>: check what aria-labelledby points to.
    const label = document.getElementById(screen.getByRole('application').getAttribute('aria-labelledby')!);
    expect(label).toHaveTextContent(`Globe marking ${CITIES.length} places`);

    await user.type(screen.getByRole('searchbox', { name: 'Find a place' }), 'india');
    expect(screen.getByText(`1 of ${CITIES.length} places shown`)).toBeInTheDocument();
    expect(list().map((b) => b.textContent)).toEqual(['Maniyur (India)']);
    await user.click(screen.getByRole('button', { name: 'Maniyur (India)' }));
    const card = screen.getByRole('article');
    expect(within(card).getByRole('heading')).toHaveTextContent('Maniyur (India)');
    expect(within(card).getByRole('link')).toHaveAttribute('href', 'https://doughnuteconomics.org/stories/doughnut-economics-based-budget-in-maniyur-gp');

    await user.clear(screen.getByRole('searchbox'));
    await user.type(screen.getByRole('searchbox'), 'mexico city');
    expect(list().map((b) => b.textContent)).toEqual(['Mexico City']);
    await user.clear(screen.getByRole('searchbox'));
    await user.type(screen.getByRole('searchbox'), 'compass');
    expect(list()).toHaveLength(CITIES.filter((c) => c.roles.includes('compass')).length);
    await user.clear(screen.getByRole('searchbox'));
    await user.type(screen.getByRole('searchbox'), 'qqq');
    expect(screen.getByText(en.extra.globe.none)).toBeInTheDocument();
  });

  it('turns with the arrow keys', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DealMap />);
    const globe = screen.getByRole('application');
    const land = () => globe.querySelectorAll('path')[2].getAttribute('d');
    const before = land();
    globe.focus();
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(land()).not.toBe(before);
  });
});
