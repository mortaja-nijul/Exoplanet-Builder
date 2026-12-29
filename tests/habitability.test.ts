import { describe, expect, it } from 'vitest';
import { calculateHabitability, calculateStarLuminosity } from '../src/lib/HabitabilityEngine';
import { PRESET_PLANETS } from '../src/lib/presets';
import { ExoplanetParams } from '../src/types';

const earth: ExoplanetParams = PRESET_PLANETS.find((p) => p.id === 'earth-twin')!.params;
const withChanges = (changes: Partial<ExoplanetParams>): ExoplanetParams => ({ ...earth, ...changes });

describe('calculateStarLuminosity', () => {
  it('orders the stars from dimmest to brightest', () => {
    const order = (['M-dwarf', 'K-dwarf', 'G-type', 'F-type'] as const).map(calculateStarLuminosity);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(calculateStarLuminosity('G-type')).toBe(1);
  });
});

describe('calculateHabitability', () => {
  it('gives an Earth twin a high score with liquid water', () => {
    const result = calculateHabitability(earth);
    expect(result.totalScore).toBeGreaterThanOrEqual(90);
    expect(result.waterState).toBe('liquid');
    expect(result.derivedGravityG).toBe(1);
  });

  it('keeps every score between 0 and 100', () => {
    for (const preset of PRESET_PLANETS) {
      const r = calculateHabitability(preset.params);
      for (const score of [r.totalScore, r.stellarDistanceScore, r.breathabilityScore, r.pressureScore, r.gravityScore]) {
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
      }
    }
  });

  it('computes gravity as mass divided by radius squared', () => {
    expect(calculateHabitability(withChanges({ massEarth: 4, radiusEarth: 2 })).derivedGravityG).toBe(1);
    expect(calculateHabitability(withChanges({ massEarth: 2, radiusEarth: 1 })).derivedGravityG).toBe(2);
  });

  it('freezes water far from the star and boils it close in', () => {
    expect(calculateHabitability(withChanges({ distanceAu: 5 })).waterState).toBe('frozen');
    expect(calculateHabitability(withChanges({ distanceAu: 0.1 })).waterState).toBe('vapor');
  });

  it('gets warmer as the planet moves closer to its star', () => {
    const far = calculateHabitability(withChanges({ distanceAu: 1.5 })).surfaceTempKelvin;
    const near = calculateHabitability(withChanges({ distanceAu: 0.7 })).surfaceTempKelvin;
    expect(near).toBeGreaterThan(far);
  });

  it('warms the surface when CO2 rises', () => {
    const low = calculateHabitability(earth).surfaceTempKelvin;
    const high = calculateHabitability(
      withChanges({ atmosphereComposition: { n2: 60, o2: 20, co2: 19, ch4: 0.01, h2o: 0.99 } })
    ).surfaceTempKelvin;
    expect(high).toBeGreaterThan(low);
  });

  it('reports no liquid water with almost no air', () => {
    expect(calculateHabitability(withChanges({ atmospherePressureAtm: 0.001 })).waterState).toBe('critical');
  });

  it('lets a red dwarf world reach liquid water when it orbits close', () => {
    const r = calculateHabitability(withChanges({ starType: 'M-dwarf', distanceAu: 0.22 }));
    expect(r.waterState).toBe('liquid');
  });
});
