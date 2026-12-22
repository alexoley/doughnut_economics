import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '../../test/render';
import { DoughnutChart } from '../organisms/DoughnutChart';

describe('DoughnutChart', () => {
  it('renders 21 segments with exactly one tab stop', () => {
    renderWithProviders(<DoughnutChart />);
    const segments = screen.getAllByTestId(/^segment-/);
    expect(segments).toHaveLength(21);
    expect(segments.filter((s) => s.getAttribute('tabindex') === '0')).toHaveLength(1);
  });

  it('arrow keys move selection and update the details panel', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DoughnutChart />);
    // The 2025 order of the social foundation starts with food, then health.
    screen.getByTestId('segment-food').focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('segment-health')).toHaveFocus();
    expect(screen.getByTestId('segment-health')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('doughnut-details')).toHaveTextContent('Health');
    await user.keyboard('{End}');
    expect(screen.getByTestId('doughnut-details')).toHaveTextContent('Ozone layer');
    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('segment-food')).toHaveFocus();
  });

  it('“show the state of the world” adds the 2025 status to accessible names', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DoughnutChart />);
    expect(screen.getByTestId('segment-climate')).not.toHaveAccessibleName(/crossed/);
    await user.click(screen.getByRole('switch', { name: /state of the world/i }));
    expect(screen.getByTestId('segment-climate')).toHaveAccessibleName(/boundary crossed/);
    expect(screen.getByTestId('segment-ozone')).toHaveAccessibleName(/within safe limits/);
  });

  it('list view offers the same choices without the diagram', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DoughnutChart />);
    await user.click(screen.getByRole('button', { name: 'As a list' }));
    expect(screen.queryAllByTestId(/^segment-/)).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: 'Biodiversity loss' }));
    expect(screen.getByTestId('doughnut-details')).toHaveTextContent('Nature loses its supports');
  });
});
