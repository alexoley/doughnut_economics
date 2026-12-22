import { describe, expect, it } from 'vitest';
import {
  CAPITAL_FLIGHT,
  DEFAULT_LEVELS,
  EVENTS,
  LEVERS,
  SCENARIOS,
  SCENARIO_DATA,
  decodeState,
  encodeState,
  leverBudget,
  simulate,
  type EventId,
  type Levels,
  type ScenarioId,
} from './sandbox';

/** "32333142" → levels in lever order (homes, energy, transport, food, repair, care, taxes, nature). */
const lv = (digits: string): Levels => Object.fromEntries(LEVERS.map((l, i) => [l, Number(digits[i])])) as Levels;

/** One known way into the Doughnut for each starting point, found by searching every combination. */
const KNOWN: Record<ScenarioId, string> = { rich: '32333142', low: '43420322', city: '32332232', crisis: '42231232' };

describe('sandbox model', () => {
  it('is deterministic: the same input gives the same result', () => {
    const input = { scenario: 'city' as const, levels: lv('23142031'), event: 'drought' as const };
    expect(simulate(input)).toEqual(simulate(structuredClone(input)));
  });

  it.each(SCENARIOS)('%s: starts outside the Doughnut, and a way inside exists', (scenario) => {
    expect(simulate({ scenario, levels: DEFAULT_LEVELS, event: 'none' }).inside).toBe(false);
    const r = simulate({ scenario, levels: lv(KNOWN[scenario]), event: 'none' });
    expect(r.inside).toBe(true);
    expect(r.hint).toBeNull();
  });

  it('has no perfect solution: every way inside is paid for by someone, and the game says by whom', () => {
    // Every combination of settings 2–4 (where all ways inside lie), in every scenario and event.
    let insideCount = 0;
    for (const scenario of SCENARIOS) {
      for (const event of EVENTS) {
        for (let code = 0; code < 3 ** LEVERS.length; code++) {
          let c = code;
          const levels = {} as Levels;
          for (const l of LEVERS) {
            levels[l] = 2 + (c % 3);
            c = Math.floor(c / 3);
          }
          const r = simulate({ scenario, levels, event });
          if (!r.inside) continue;
          insideCount++;
          expect(r.levers.length).toBeGreaterThan(0);
          expect(r.consequences.length).toBeGreaterThan(0);
        }
      }
    }
    expect(insideCount).toBeGreaterThan(100);
  });

  it('names the trade-offs of a combination: strongest levers first, then the extra consequences', () => {
    const r = simulate({ scenario: 'rich', levels: lv('00000044'), event: 'none' });
    expect(r.levers).toEqual(['taxes', 'nature']);
    expect(r.consequences).toEqual(expect.arrayContaining(['capitalFlight', 'farmland']));
  });

  it('at full strength, taxes lose part of their revenue as capital leaves', () => {
    const strong = leverBudget('taxes', 3, 'rich', 'none');
    const full = leverBudget('taxes', 4, 'rich', 'none');
    expect(full).toBeCloseTo((strong / 3) * 4 * (1 - CAPITAL_FLIGHT));
    expect(full).toBeLessThanOrEqual(strong);
  });

  it('clean energy cuts the climate cost of new homes', () => {
    const homesOnly = simulate({ scenario: 'low', levels: lv('40000000'), event: 'none' });
    const nothing = simulate({ scenario: 'low', levels: DEFAULT_LEVELS, event: 'none' });
    const homeCost = homesOnly.overshoot.climate - nothing.overshoot.climate;
    expect(homeCost).toBeGreaterThan(0);
    const withEnergy = simulate({ scenario: 'low', levels: lv('44000000'), event: 'none' });
    const energyOnly = simulate({ scenario: 'low', levels: lv('04000000'), event: 'none' });
    expect(withEnergy.overshoot.climate - energyOnly.overshoot.climate).toBeLessThan(homeCost);
  });

  it('a drought hits water and rivers, and nature protection softens it', () => {
    const calm = simulate({ scenario: 'rich', levels: DEFAULT_LEVELS, event: 'none' });
    const dry = simulate({ scenario: 'rich', levels: DEFAULT_LEVELS, event: 'drought' });
    expect(dry.shortfall.water).toBeGreaterThan(calm.shortfall.water);
    expect(dry.overshoot.freshwater).toBeGreaterThan(calm.overshoot.freshwater);
    const protectedCalm = simulate({ scenario: 'rich', levels: lv('00030004'), event: 'none' });
    const protectedDry = simulate({ scenario: 'rich', levels: lv('00030004'), event: 'drought' });
    expect(protectedDry.overshoot.freshwater - protectedCalm.overshoot.freshwater).toBeLessThan(dry.overshoot.freshwater - calm.overshoot.freshwater);
  });

  it('a new technology makes clean energy cheaper and stronger', () => {
    expect(leverBudget('energy', 4, 'rich', 'tech')).toBeGreaterThan(leverBudget('energy', 4, 'rich', 'none'));
    const normal = simulate({ scenario: 'rich', levels: lv('04000000'), event: 'none' });
    const tech = simulate({ scenario: 'rich', levels: lv('04000000'), event: 'tech' });
    expect(tech.overshoot.climate).toBeLessThan(normal.overshoot.climate);
  });

  it('a deficit beyond the room to borrow pushes people back into the hole, and the hint says to fix the budget first', () => {
    const r = simulate({ scenario: 'crisis', levels: lv('44444404'), event: 'none' });
    expect(r.budgetOk).toBe(false);
    expect(r.overflow).toBeGreaterThan(0);
    expect(r.consequences).toContain('overDebt');
    expect(r.hint).toEqual({ kind: 'budget', lever: 'taxes' });
    // The same levers with unlimited room to borrow: no strain.
    const room = SCENARIO_DATA.crisis.room;
    SCENARIO_DATA.crisis.room = 99;
    const unstrained = simulate({ scenario: 'crisis', levels: lv('44444404'), event: 'none' });
    SCENARIO_DATA.crisis.room = room;
    for (const n of ['incomeWork', 'health', 'education'] as const) expect(r.shortfall[n]).toBeGreaterThan(unstrained.shortfall[n]);
    expect(r.shortfall.housing).toBe(unstrained.shortfall.housing);
  });

  it('points to the lever that does most for the furthest gap', () => {
    const r = simulate({ scenario: 'rich', levels: DEFAULT_LEVELS, event: 'none' });
    expect(r.hint).toEqual({ kind: 'ceiling', id: 'climate', lever: 'energy' });
  });

  it('keeps political voice, and peace and justice, as they start', () => {
    const start = simulate({ scenario: 'low', levels: DEFAULT_LEVELS, event: 'none' });
    const busy = simulate({ scenario: 'low', levels: lv('44444444'), event: 'prices' });
    expect(busy.shortfall.politicalVoice).toBe(start.shortfall.politicalVoice);
    expect(busy.shortfall.peaceJustice).toBe(start.shortfall.peaceJustice);
    expect(busy.needsTotal).toBe(10);
  });

  it('round-trips the state through the URL and ignores anything malformed', () => {
    const state = { scenario: 'low' as ScenarioId, levels: lv('43420322'), event: 'prices' as EventId };
    expect(encodeState(state)).toBe('s=low&l=43420322&e=prices');
    expect(decodeState('?' + encodeState(state))).toEqual(state);
    expect(decodeState('s=mars&l=99&e=meteor')).toEqual({ scenario: 'rich', levels: DEFAULT_LEVELS, event: 'none' });
    expect(decodeState('')).toEqual({ scenario: 'rich', levels: DEFAULT_LEVELS, event: 'none' });
  });
});
