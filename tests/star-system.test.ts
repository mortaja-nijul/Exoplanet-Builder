import { describe, expect, it } from 'vitest';
import { auToSceneRadius, habitableZoneAu } from '../src/lib/starSystem';

describe('star system view', () => {
  it('puts Earth inside the Sun-like habitable zone', () => {
    const zone = habitableZoneAu('G-type');
    expect(zone.inner).toBeLessThan(1);
    expect(zone.outer).toBeGreaterThan(1);
  });

  it('moves the zone closer in for dimmer stars', () => {
    expect(habitableZoneAu('M-dwarf').outer).toBeLessThan(habitableZoneAu('K-dwarf').inner);
    expect(habitableZoneAu('F-type').inner).toBeGreaterThan(habitableZoneAu('G-type').inner);
  });

  it('draws farther orbits farther out and keeps them in view', () => {
    expect(auToSceneRadius(0.1)).toBeLessThan(auToSceneRadius(1));
    expect(auToSceneRadius(1)).toBeLessThan(auToSceneRadius(5));
    expect(auToSceneRadius(5)).toBeLessThan(4);
  });
});
