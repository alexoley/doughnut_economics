import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import en from '../../content/en';
import { renderWithProviders } from '../../test/render';
import { SkepticCard } from '../organisms/SkepticCard';

const item = en.extra.skeptic.items[1];

describe('SkepticCard', () => {
  beforeEach(() => window.localStorage.clear());

  it('shows the objection, the short answer, where the skeptic is right and what remains disputed without any click', () => {
    renderWithProviders(<SkepticCard item={item} n={2} total={10} />);
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(item.objection);
    expect(screen.getByText(item.shortAnswer)).toBeVisible();
    expect(screen.getByRole('region', { name: 'Where the skeptic is right' })).toHaveTextContent(item.skepticRight[0]);
    expect(screen.getByRole('region', { name: 'What remains disputed' })).toHaveTextContent(item.contested[0]);
    // A named critic is credited.
    expect(screen.getByText(/Who argues this/).closest('p')).toHaveTextContent('Branko Milanovic');
  });

  it('keeps the detailed answer in a native disclosure that opens and closes', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SkepticCard item={item} n={2} total={10} />);
    const details = screen.getByText('Detailed answer').closest('details')!;
    // Present in the HTML (readable without JavaScript), closed by default.
    expect(details).toContainElement(screen.getByText(item.answer[0]));
    expect(details.open).toBe(false);
    await user.click(screen.getByText('Detailed answer'));
    expect(details.open).toBe(true);
  });

  it('lists every source with links that open safely in a new tab', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SkepticCard item={item} n={2} total={10} />);
    await user.click(screen.getByText(/show sources/i));
    const links = screen.getAllByRole('link');
    expect(links.length).toBe(item.sources.length);
    links.forEach((a) => expect(a).toHaveAttribute('rel', 'noopener noreferrer'));
  });

  it('remembers “did this change your mind?” on this device only, and can forget it', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SkepticCard item={item} n={2} total={10} />);
    await user.click(screen.getByRole('radio', { name: 'Partly' }));
    expect(JSON.parse(window.localStorage.getItem('doughnut.skepticPoll')!)).toEqual({ milanovic: 'partly' });
    expect(screen.getByText(/no results to show/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear my answer' }));
    expect(JSON.parse(window.localStorage.getItem('doughnut.skepticPoll')!)).toEqual({});
    expect(screen.getByRole('radio', { name: 'Partly' })).not.toBeChecked();
  });
});
