/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Science Museum Curator Missions & Directives
 */

import { ExhibitMission } from '../types';

export const EXHIBIT_MISSIONS: ExhibitMission[] = [
  {
    id: 'm1_red_dwarf_oasis',
    title: 'Mission 1: Red Dwarf Oasis',
    description: 'Design a stable habitable world orbiting a cool M-dwarf star close enough for liquid oceans.',
    targetCriteria: 'Star: M-dwarf | Water: Liquid | Score >= 70',
    badgeIcon: 'Flame',
    isCompleted: (params, habitability) =>
      params.starType === 'M-dwarf' &&
      habitability.waterState === 'liquid' &&
      habitability.totalScore >= 70,
  },
  {
    id: 'm2_super_earth_fortress',
    title: 'Mission 2: Heavy-G Super-Earth',
    description: 'Build a dense Super-Earth with high surface gravity (>1.5 G) and a thick breathable atmosphere.',
    targetCriteria: 'Gravity > 1.5 G | O2 >= 15% | Score >= 75',
    badgeIcon: 'ShieldAlert',
    isCompleted: (params, habitability) =>
      habitability.derivedGravityG > 1.5 &&
      params.atmosphereComposition.o2 >= 15 &&
      habitability.totalScore >= 75,
  },
  {
    id: 'm3_titan_methane_world',
    title: 'Mission 3: Titan Cryo-Sister',
    description: 'Engineer a cold cryogenic ocean world with high atmospheric Methane (>15%) and low pressure.',
    targetCriteria: 'Methane (CH4) >= 15% | Temp < -10°C',
    badgeIcon: 'Droplets',
    isCompleted: (params, habitability) =>
      params.atmosphereComposition.ch4 >= 15 && habitability.surfaceTempCelsius < -10,
  },
  {
    id: 'm4_ringed_garden',
    title: 'Mission 4: Ringed Paradise',
    description: 'Create a terrestrial gem featuring planetary rings, optimal 1.0 atm pressure, and high habitability (>85).',
    targetCriteria: 'Rings: Active | Score >= 85',
    badgeIcon: 'Sparkles',
    isCompleted: (params, habitability) =>
      params.hasRings && habitability.totalScore >= 85,
  },
];
