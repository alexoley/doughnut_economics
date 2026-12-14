import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import type { AudienceId } from '../../content/types';
import { renderWithProviders } from '../../test/render';
import { AudienceSwitcher } from '../organisms/AudienceSwitcher';

function Harness() {
  const [id, setId] = useState<AudienceId>('poor');
  return (
    <AudienceSwitcher value={id} onChange={setId} label="Choose an audience">
      {(a) => <p data-testid="panel">panel:{a}</p>}
    </AudienceSwitcher>
  );
}

describe('AudienceSwitcher', () => {
  it('exposes seven tabs and switches panels on click', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />);
    expect(screen.getAllByRole('tab')).toHaveLength(7);
    expect(screen.getByTestId('panel')).toHaveTextContent('panel:poor');
    await user.click(screen.getByRole('tab', { name: /for teenagers/i }));
    expect(screen.getByRole('tab', { name: /for teenagers/i })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('panel')).toHaveTextContent('panel:teen');
  });

  it('supports arrow-key navigation between tabs', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />);
    await user.click(screen.getByRole('tab', { name: /money is tight/i }));
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: /middle class/i })).toHaveFocus();
    expect(screen.getByTestId('panel')).toHaveTextContent('panel:middle');
  });
});
