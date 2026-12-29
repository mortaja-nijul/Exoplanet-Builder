import { describe, expect, it } from 'vitest';
import { translations } from '../src/lib/i18n';
import { PRESET_PLANETS } from '../src/lib/presets';
import { EXHIBIT_MISSIONS } from '../src/lib/missions';
import { calculateHabitability } from '../src/lib/HabitabilityEngine';

describe('translations', () => {
  const english = Object.keys(translations.EN).sort();

  it.each(['ES', 'ZH'] as const)('%s has every English label', (lang) => {
    expect(Object.keys(translations[lang]).sort()).toEqual(english);
  });

  it('has three tour steps in every language', () => {
    for (const lang of ['EN', 'ES', 'ZH'] as const) {
      expect(translations[lang].tutorialSteps).toHaveLength(3);
    }
  });
});

describe('ready-made worlds', () => {
  it('have gases that add up to 100%', () => {
    for (const preset of PRESET_PLANETS) {
      const total = Object.values(preset.params.atmosphereComposition).reduce((a, b) => a + b, 0);
      expect(total).toBeCloseTo(100, 0);
    }
  });

  it('have unique ids', () => {
    const ids = PRESET_PLANETS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('missions', () => {
  it('can each be completed by some planet', () => {
    const earth = PRESET_PLANETS[0].params;
    const solutions = {
      m1_red_dwarf_oasis: { ...earth, starType: 'M-dwarf' as const, distanceAu: 0.22 },
      m2_super_earth_fortress: { ...earth, massEarth: 1.7, radiusEarth: 1.05 },
      m3_titan_methane_world: {
        ...earth,
        distanceAu: 3,
        atmosphereComposition: { n2: 79, o2: 5, co2: 0.5, ch4: 15, h2o: 0.5 },
      },
      m4_ringed_garden: { ...earth, hasRings: true },
    };
    for (const mission of EXHIBIT_MISSIONS) {
      const params = solutions[mission.id as keyof typeof solutions];
      expect(params, mission.id).toBeDefined();
      expect(mission.isCompleted(params, calculateHabitability(params)), mission.id).toBe(true);
    }
  });
});
