import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import en from '../../content/en';
import { renderWithProviders } from '../../test/render';
import { CeilingGame, zoneFor } from '../organisms/CeilingGame';
import { Timeline } from '../organisms/Timeline';

describe('Timeline', () => {
  it('renders every event in order inside an ordered list', () => {
    renderWithProviders(<Timeline events={en.proof.timeline} />);
    const list = screen.getByRole('list');
    expect(list.tagName).toBe('OL');
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(en.proof.timeline.length);
    expect(items[0]).toHaveTextContent('2012');
    expect(items.at(-1)).toHaveTextContent('May 2026');
  });
});

describe('CeilingGame', () => {
  it('maps the slider to the hole, the dough and overshoot', () => {
    expect(zoneFor(10)).toBe('hole');
    expect(zoneFor(50)).toBe('safe');
    expect(zoneFor(90)).toBe('over');
  });

  it('announces the zone when the slider moves', () => {
    renderWithProviders(<CeilingGame />);
    const slider = screen.getByRole('slider', { name: 'How much we take from the planet' });
    expect(screen.getByText(/This is the dough of the Doughnut/)).toBeInTheDocument();
    fireEvent.change(slider, { target: { value: '95' } });
    expect(slider).toHaveAttribute('aria-valuetext', '95% — Above the ceiling');
    expect(screen.getByText(/We broke through the ceiling/)).toBeInTheDocument();
  });
});
