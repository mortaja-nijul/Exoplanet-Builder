import { describe, expect, it } from 'vitest';
import { buildLocalBioProbeReport } from '../src/lib/localBioProbe';
import { calculateHabitability } from '../src/lib/HabitabilityEngine';
import { PRESET_PLANETS } from '../src/lib/presets';

describe('built-in Bio-Probe report', () => {
  it('gives every ready-made world a complete report', () => {
    for (const preset of PRESET_PLANETS) {
      const r = buildLocalBioProbeReport(preset.params, calculateHabitability(preset.params));
      expect(r.lifeType.length).toBeGreaterThan(0);
      expect(r.ecosystemDescription.length).toBeGreaterThan(20);
      expect(r.biosignatureGases.length).toBeGreaterThan(0);
      expect(r.hasLife).toBe(r.alienTaxonomy.length > 0);
    }
  });

  it('finds life on an Earth-like world and none on an airless one', () => {
    const earth = PRESET_PLANETS.find((p) => p.id.includes('gaia')) ?? PRESET_PLANETS[0];
    expect(buildLocalBioProbeReport(earth.params, calculateHabitability(earth.params)).hasLife).toBe(true);
    const airless = { ...earth.params, atmospherePressureAtm: 0.001 };
    expect(buildLocalBioProbeReport(airless, calculateHabitability(airless)).hasLife).toBe(false);
  });
});
