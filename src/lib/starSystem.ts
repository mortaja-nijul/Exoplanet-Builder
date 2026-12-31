/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Star system helpers
 * Star colours, the habitable zone and how far from the star to draw an orbit.
 */

import { StarType } from '../types';
import { calculateStarLuminosity } from './HabitabilityEngine';

export const STAR_COLORS: Record<StarType, { core: string; light: string }> = {
  'M-dwarf': { core: '#FF7A45', light: '#FFB08A' },
  'K-dwarf': { core: '#FFB25C', light: '#FFD3A0' },
  'G-type': { core: '#FFE7A8', light: '#FFF6E5' },
  'F-type': { core: '#EAF2FF', light: '#F4F8FF' },
};

/** Inner and outer edge of the zone where liquid water can last, in AU. */
export function habitableZoneAu(starType: StarType): { inner: number; outer: number } {
  const lum = calculateStarLuminosity(starType);
  return { inner: Math.sqrt(lum / 1.1), outer: Math.sqrt(lum / 0.53) };
}

/** Maps 0.1 to 5 AU onto a drawing radius of about 1.4 to 3.6, so close and far orbits both fit. */
export function auToSceneRadius(au: number): number {
  return 1 + (2.6 * Math.log10(1 + au * 9)) / Math.log10(46);
}
