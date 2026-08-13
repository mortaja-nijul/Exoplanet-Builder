/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Type Definitions for Science Museum Kiosk Exhibit
 */

export interface AtmosphereComposition {
  n2: number;  // Nitrogen %
  o2: number;  // Oxygen %
  co2: number; // Carbon Dioxide %
  ch4: number; // Methane %
  h2o: number; // Water Vapor %
}

export type StarType = 'G-type' | 'M-dwarf' | 'F-type' | 'K-dwarf';

export type AtmosphereLayerMode = 'thin' | 'dense' | 'toxic';

export interface ExoplanetParams {
  distanceAu: number;                  // 0.1 - 5.0 AU
  atmosphereComposition: AtmosphereComposition;
  atmospherePressureAtm: number;       // 0.01 - 50.0 atm
  atmosphereLayerMode: AtmosphereLayerMode; // 'thin' | 'dense' | 'toxic'
  massEarth: number;                   // 0.1 - 10.0 M_earth
  radiusEarth: number;                 // 0.4 - 2.5 R_earth
  axialTiltDeg: number;                // 0° - 90°
  hasRings: boolean;
  starType: StarType;
  planetName: string;
}

export interface HabitabilityBreakdown {
  totalScore: number;                  // 0 - 100
  stellarDistanceScore: number;        // 0 - 100
  breathabilityScore: number;          // 0 - 100
  pressureScore: number;               // 0 - 100
  gravityScore: number;                // 0 - 100
  
  // Physical & Chemical Calculated Readings
  derivedGravityG: number;             // g = Mass / Radius^2
  surfaceTempKelvin: number;           // Equilibrium + Greenhouse
  surfaceTempCelsius: number;
  waterState: 'frozen' | 'liquid' | 'vapor' | 'critical';
  greenhouseWarmingK: number;
  
  // Science Explanations
  statusReadout: string;
  primaryWarning: string | null;
  classification: string;
  colorTheme: 'success' | 'solar' | 'danger';
}

export type AppMode = 'IDLE' | 'ONBOARDING' | 'ACTIVE' | 'RESULT' | 'GALLERY' | 'ASTROBIOLOGY' | 'SETI' | 'MISSIONS';

export type GeologicalEon = 'HADEAN' | 'ARCHEAN' | 'PROTEROZOIC' | 'PHANEROZOIC';

export interface AlienSpecies {
  speciesName: string;
  habitat: string;
  metabolism: string;
  adaptation: string;
}

export interface AstrobiologyReport {
  hasLife: boolean;
  lifeType: string;
  ecosystemDescription: string;
  biosignatureGases: string[];
  setiSignalPotential: string;
  alienTaxonomy: AlienSpecies[];
}

export interface ExhibitMission {
  id: string;
  title: string;
  description: string;
  targetCriteria: string;
  badgeIcon: string;
  isCompleted: (params: ExoplanetParams, habitability: HabitabilityBreakdown) => boolean;
}

export type Language = 'EN' | 'ES' | 'ZH';

export interface PresetPlanet {
  id: string;
  name: string;
  tagline: string;
  iconName: string;
  description: string;
  params: ExoplanetParams;
}

export interface SavedPlanet {
  id: string;
  timestamp: number;
  name: string;
  classification: string;
  score: number;
  params: ExoplanetParams;
  habitability: HabitabilityBreakdown;
}
