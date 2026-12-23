import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '../../test/render';
import { Footer } from '../organisms/Footer';

describe('Footer', () => {
  it('shows a QR code to the home page in the reader’s language, with downloads', () => {
    renderWithProviders(<Footer />, { lang: 'uk', route: '/uk/' });
    expect(screen.getByRole('heading', { level: 2, name: 'Поділитися сайтом' })).toBeInTheDocument();
    const img = screen.getByRole('img', { name: 'QR-код з адресою https://doughnut-economics.vercel.app/uk/' });
    expect(img).toHaveAttribute('src', '/qr/uk.svg');
    expect(screen.getByText('doughnut-economics.vercel.app/uk/')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'PNG' })).toHaveAttribute('href', '/qr/uk.png');
    expect(screen.getByRole('link', { name: 'SVG' })).toHaveAttribute('download', 'doughnut-economics-qr-uk.svg');
  });

  it('English opens the site root', () => {
    renderWithProviders(<Footer />);
    expect(screen.getByRole('img', { name: 'QR code for https://doughnut-economics.vercel.app/' })).toHaveAttribute('src', '/qr/en.svg');
    expect(screen.getByText('doughnut-economics.vercel.app')).toBeInTheDocument();
  });

  it('credits the author with a link to their site', () => {
    renderWithProviders(<Footer />, { lang: 'uk', route: '/uk/' });
    const uk = screen.getByRole('link', { name: /Олексій Олейник/ });
    expect(uk).toHaveAttribute('href', 'https://oleinyk.pp.ua/uk/');
    expect(uk.closest('p')).toHaveTextContent(/^Автор сайту — Олексій Олейник/);
  });

  it('keeps the credit word order of each language', () => {
    renderWithProviders(<Footer />, { lang: 'hi', route: '/hi/' });
    const link = screen.getByRole('link', { name: /Oleksii Oleinyk/ });
    expect(link).toHaveAttribute('href', 'https://oleinyk.pp.ua/');
    expect(link.closest('p')?.textContent?.endsWith('द्वारा निर्मित')).toBe(true);
  });
});
