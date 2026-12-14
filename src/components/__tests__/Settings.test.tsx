import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '../../test/render';
import { AccessibilityToggle } from '../molecules/AccessibilityToggle';
import { StatCounter } from '../molecules/StatCounter';
import { AppRoutes } from '../../App';

describe('LanguageSwitcher', () => {
  it('links to the same page in every language; following one switches text, <html lang> and the address', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AppRoutes />, { route: '/proof/' });
    expect(await screen.findByRole('heading', { level: 1, name: /Not a utopia/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Language: English' }));
    const uk = screen.getByRole('link', { name: 'Українська' });
    expect(uk).toHaveAttribute('href', '/uk/proof/');
    expect(uk).toHaveAttribute('hreflang', 'uk');
    expect(screen.getByRole('link', { name: 'العربية' })).toHaveAttribute('href', '/ar/proof/');
    expect(screen.getByRole('link', { name: 'English' })).toHaveAttribute('aria-current', 'true');
    await user.click(uk);
    expect(await screen.findByRole('heading', { level: 1, name: /Це не утопія/ })).toBeInTheDocument();
    await waitFor(() => expect(document.documentElement.lang).toBe('uk'));
    expect(document.documentElement.dir).toBe('ltr');
    expect(localStorage.getItem('doughnut.lang')).toBe('uk');
    expect(screen.getByRole('button', { name: 'Мова: Українська' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('serves Arabic right-to-left from its own prefix', async () => {
    renderWithProviders(<AppRoutes />, { route: '/ar/' });
    await waitFor(() => expect(document.documentElement.dir).toBe('rtl'));
    expect(document.documentElement.lang).toBe('ar');
  });
});

describe('AccessibilityToggle', () => {
  it('turns on simplified mode and dark theme on <html> and persists them', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AccessibilityToggle />);
    await user.click(screen.getByRole('button', { name: 'Accessibility settings' }));
    const sw = screen.getByRole('switch', { name: 'Simplified mode' });
    expect(sw).toHaveAttribute('aria-checked', 'false');
    await user.click(sw);
    expect(sw).toHaveAttribute('aria-checked', 'true');
    expect(document.documentElement).toHaveClass('simple', 'reduce-motion');
    expect(localStorage.getItem('doughnut.simple')).toBe('1');
    await user.click(screen.getByRole('radio', { name: 'Dark' }));
    expect(document.documentElement).toHaveClass('dark');
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Accessibility settings' })).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('StatCounter', () => {
  it('shows the final value at once when motion is reduced, and always to screen readers', () => {
    localStorage.setItem('doughnut.simple', '1');
    renderWithProviders(<StatCounter value={31} label="indicators" certainty="official" source="hlegUnctadNews" />);
    expect(screen.getByText('31', { selector: '.sr-only' })).toBeInTheDocument();
    expect(screen.getByText('31', { selector: '[aria-hidden="true"]' })).toBeInTheDocument();
    expect(screen.getByText('data')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /UNCTAD, 2026/ })).toHaveAttribute('href', expect.stringContaining('unctad.org'));
  });
});
