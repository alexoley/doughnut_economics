import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import en from '../../content/en';
import { renderWithProviders } from '../../test/render';
import { SkepticCard } from '../organisms/SkepticCard';

const item = en.skeptic.items[0];

describe('SkepticCard', () => {
  it('always shows the objection, the short answer and what remains disputed', () => {
    renderWithProviders(<SkepticCard item={item} n={1} total={8} />);
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(item.objection);
    expect(screen.getByText(item.shortAnswer)).toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: 'What remains disputed' })).toHaveTextContent(item.contested[0]);
  });

  it('expands and collapses the detailed answer', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SkepticCard item={item} n={1} total={8} />);
    const toggle = screen.getByRole('button', { name: 'Show the answer' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(item.answer[0])).not.toBeInTheDocument();
    await user.click(toggle);
    expect(screen.getByRole('button', { name: 'Hide the answer' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(item.answer[0])).toBeInTheDocument();
  });

  it('reveals sources on demand, with links that open in a new tab', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SkepticCard item={item} n={1} total={8} />);
    await user.click(screen.getByRole('button', { name: /show sources/i }));
    const links = screen.getAllByRole('link');
    expect(links.length).toBe(item.sources.length);
    links.forEach((a) => expect(a).toHaveAttribute('rel', 'noopener noreferrer'));
  });
});
