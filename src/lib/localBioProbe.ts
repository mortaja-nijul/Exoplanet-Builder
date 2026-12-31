/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Built-in Bio-Probe report
 * Builds a report from the planet's own numbers, so the Bio-Probe still
 * answers when its server can't be reached.
 */

import { AlienSpecies, AstrobiologyReport, ExoplanetParams, HabitabilityBreakdown } from '../types';

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const PREFIX = ['Aero', 'Litho', 'Hydro', 'Cryo', 'Pyro', 'Helio', 'Thalasso', 'Xeno', 'Umbra', 'Vitro'];
const SUFFIX = ['phyta', 'morpha', 'coccus', 'zoa', 'cetus', 'pteryx', 'fungia', 'sessilis'];

function speciesName(seed: number, i: number): string {
  const n = (seed >>> (i * 3)) ^ (i * 2654435761);
  const genus = PREFIX[Math.abs(n) % PREFIX.length] + SUFFIX[Math.abs(n >> 5) % SUFFIX.length];
  const epithet = ['nova', 'umbrae', 'profunda', 'lucida', 'gelida', 'ardens', 'vagans'][Math.abs(n >> 9) % 7];
  return `${genus} ${epithet}`;
}

function gases(p: ExoplanetParams, living: boolean): string[] {
  const c = p.atmosphereComposition;
  const list: string[] = [];
  if (c.o2 >= 5) list.push('Oxygen (O₂)');
  if (c.o2 >= 5) list.push('Ozone (O₃)');
  if (c.ch4 >= 0.5) list.push('Methane (CH₄)');
  if (c.h2o >= 1) list.push('Water vapour (H₂O)');
  if (c.co2 >= 1) list.push('Carbon dioxide (CO₂)');
  if (living && c.o2 >= 5 && c.ch4 >= 0.5) list.push('Nitrous oxide (N₂O)');
  return list.length ? list : ['None detected'];
}

export function buildLocalBioProbeReport(
  p: ExoplanetParams,
  h: HabitabilityBreakdown
): AstrobiologyReport {
  const seed = hash(`${p.planetName}|${p.starType}|${p.distanceAu.toFixed(2)}`);
  const name = (i: number) => speciesName(seed, i);
  const t = h.surfaceTempCelsius;
  const c = p.atmosphereComposition;
  const species: AlienSpecies[] = [];
  let hasLife = false;
  let lifeType = 'No life detected';
  let ecosystem = '';
  let seti = 'None';

  if (p.atmospherePressureAtm < 0.01) {
    ecosystem =
      'With almost no air, the surface is open to radiation and swings between extreme heat and cold. Any water would boil away or freeze at once, so the probe finds no sign of life.';
  } else if (h.waterState === 'liquid' && h.totalScore >= 70) {
    hasLife = true;
    lifeType = c.o2 >= 10 ? 'Complex multicellular life' : 'Microbial mats and simple plants';
    ecosystem = `Liquid water at ${t.toFixed(0)}°C and a gentle ${h.derivedGravityG.toFixed(2)} g allow rich ecosystems. Shallow seas and coasts are the most crowded places, and ${
      c.o2 >= 10 ? 'oxygen in the air lets larger animals evolve on land' : 'low oxygen keeps most life small and close to the water'
    }.`;
    seti = h.totalScore >= 90 ? 'Moderate' : 'Low';
    species.push(
      { speciesName: name(0), habitat: 'Sunlit coastal shallows', metabolism: 'Photosynthesis', adaptation: 'Broad leaf-like fronds that track the star across the sky' },
      { speciesName: name(1), habitat: 'Open ocean', metabolism: 'Filter feeding on plankton', adaptation: 'Glowing skin used to find mates in deep water' },
      { speciesName: name(2), habitat: 'Forested lowlands', metabolism: c.o2 >= 10 ? 'Oxygen breathing' : 'Fermentation', adaptation: `Sturdy legs built for ${h.derivedGravityG.toFixed(1)} g` }
    );
  } else if (h.waterState === 'liquid') {
    hasLife = true;
    lifeType = 'Hardy microbes';
    ecosystem = `Water stays liquid, but the conditions are harsh. Life would likely stay single-celled, living in thin films around warm springs and in damp rock.`;
    seti = 'None';
    species.push(
      { speciesName: name(0), habitat: 'Hot springs', metabolism: 'Chemosynthesis from sulfur', adaptation: 'Heat-resistant cell walls' },
      { speciesName: name(1), habitat: 'Damp rock cracks', metabolism: 'Slow fermentation', adaptation: 'Goes dormant for years when water dries up' }
    );
  } else if (h.waterState === 'frozen') {
    if (p.atmospherePressureAtm >= 0.05 && c.ch4 >= 20 && t < -150) {
      hasLife = true;
      lifeType = 'Speculative methane-based life';
      ecosystem = 'The surface is far too cold for water, but lakes of liquid methane could host a very different kind of chemistry. Any life would be slow and strange.';
      species.push({ speciesName: name(0), habitat: 'Methane lakes', metabolism: 'Hydrogen and acetylene reactions', adaptation: 'Cell walls that stay flexible at −180°C' });
    } else {
      hasLife = h.totalScore >= 25;
      lifeType = hasLife ? 'Possible microbes under the ice' : 'No life detected';
      ecosystem = hasLife
        ? `At ${t.toFixed(0)}°C the surface is frozen solid. A hidden ocean warmed from below could still hold simple life, far from sunlight.`
        : `At ${t.toFixed(0)}°C everything is frozen and the probe finds no sign of an ocean below the ice.`;
      if (hasLife) {
        species.push({ speciesName: name(0), habitat: 'Under-ice ocean near volcanic vents', metabolism: 'Chemosynthesis', adaptation: 'Antifreeze proteins' });
      }
    }
  } else {
    hasLife = t < 150 && p.atmospherePressureAtm > 0.5;
    lifeType = hasLife ? 'Possible cloud-floating microbes' : 'No life detected';
    ecosystem = hasLife
      ? `The surface at ${t.toFixed(0)}°C is too hot for oceans, but cooler cloud layers high above could carry floating microbes.`
      : `At ${t.toFixed(0)}°C water can only exist as steam, and the heat breaks apart the molecules life needs.`;
    if (hasLife) {
      species.push({ speciesName: name(0), habitat: 'Upper cloud decks', metabolism: 'Sulfur chemistry powered by starlight', adaptation: 'Acid-proof shells that stay afloat' });
    }
  }

  return {
    hasLife,
    lifeType,
    ecosystemDescription: ecosystem,
    biosignatureGases: gases(p, hasLife),
    setiSignalPotential: seti,
    alienTaxonomy: species,
  };
}
