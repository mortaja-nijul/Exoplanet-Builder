/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Habitability Physics & Astrobiology Engine
 *
 * SCIENCE FORMULA DOCUMENTATION:
 * 1. Surface Gravity: g = M / R^2 (in Earth gravities)
 * 2. Equilibrium Temp: Teq = 278.5 * (L_star / d^2)^0.25 [Kelvin]
 * 3. Greenhouse Effect: ΔT = 15 * (P_atm)^0.35 * (1 + 0.03*CO2% + 0.05*CH4% + 0.02*H2O%)
 * 4. Surface Temp: T_surf = Teq + ΔT
 * 5. Partial Oxygen Pressure: PO2 = P_atm * (O2% / 100)
 * 6. Weighted Score: S = 0.35*S_dist + 0.30*S_breath + 0.20*S_press + 0.15*S_grav
 */

import { ExoplanetParams, HabitabilityBreakdown, StarType } from '../types';

export function calculateStarLuminosity(starType: StarType): number {
  switch (starType) {
    case 'M-dwarf': return 0.05; // Cool Red Dwarf (e.g. Proxima Centauri)
    case 'K-dwarf': return 0.40; // Orange Dwarf (e.g. Alpha Centauri B)
    case 'G-type':  return 1.00; // Sun-like Yellow Dwarf
    case 'F-type':  return 2.50; // Hot Yellow-White Star
    default:        return 1.00;
  }
}

export function calculateHabitability(params: ExoplanetParams): HabitabilityBreakdown {
  const {
    distanceAu,
    atmosphereComposition,
    atmospherePressureAtm,
    massEarth,
    radiusEarth,
    starType,
  } = params;

  // 1. Derived Surface Gravity (g = M / R^2)
  const derivedGravityG = Math.round((massEarth / Math.pow(radiusEarth, 2)) * 100) / 100;

  // 2. Star Luminosity & Equilibrium Temperature
  const starLuminosity = calculateStarLuminosity(starType);
  const Teq = 278.5 * Math.pow(starLuminosity / Math.pow(distanceAu, 2), 0.25);

  // 3. Greenhouse Warming (CO2, CH4, H2O vapor under atmospheric pressure)
  const { co2, ch4, h2o, o2 } = atmosphereComposition;
  
  // Dense greenhouse effect factor
  const greenhouseMult = 1 + (co2 * 0.035) + (ch4 * 0.060) + (h2o * 0.025);
  const pressureFactor = Math.pow(Math.max(0.01, atmospherePressureAtm), 0.35);
  const greenhouseWarmingK = Math.round(15 * pressureFactor * greenhouseMult);

  // 4. Final Surface Temperature
  const surfaceTempKelvin = Math.round(Teq + greenhouseWarmingK);
  const surfaceTempCelsius = Math.round(surfaceTempKelvin - 273.15);

  // 5. Water State Determination
  let waterState: 'frozen' | 'liquid' | 'vapor' | 'critical' = 'frozen';
  const boilTempK = 373.15 + (18 * Math.log(Math.max(0.01, atmospherePressureAtm)));

  if (atmospherePressureAtm < 0.006) {
    // Below Armstrong limit / triple point of water
    waterState = 'critical';
  } else if (surfaceTempKelvin < 273.15) {
    waterState = 'frozen';
  } else if (surfaceTempKelvin > boilTempK) {
    waterState = 'vapor';
  } else {
    waterState = 'liquid';
  }

  // ==========================================
  // SUB-SCORE CALCULATIONS (0 to 100)
  // ==========================================

  // A. Stellar Distance & Temperature Score
  // Ideal surface temp range for liquid water & complex life: 278K - 308K (5°C to 35°C)
  let stellarDistanceScore = 0;
  const optimalTempK = 288; // 15°C
  const tempDiff = Math.abs(surfaceTempKelvin - optimalTempK);
  
  if (tempDiff === 0) {
    stellarDistanceScore = 100;
  } else if (tempDiff < 50) {
    stellarDistanceScore = Math.round(100 * Math.exp(-Math.pow(tempDiff / 25, 2)));
  } else {
    stellarDistanceScore = Math.max(0, Math.round(30 * Math.exp(-Math.pow((tempDiff - 50) / 40, 2))));
  }

  // B. Breathability Score (Partial Oxygen & Toxic Gas Penalty)
  const partialO2Atm = atmospherePressureAtm * (o2 / 100);
  let breathabilityScore = 0;

  if (partialO2Atm >= 0.16 && partialO2Atm <= 0.30) {
    // Optimal human breathability
    breathabilityScore = 100;
  } else if (partialO2Atm > 0.05 && partialO2Atm < 0.16) {
    breathabilityScore = Math.round((partialO2Atm / 0.16) * 80);
  } else if (partialO2Atm > 0.30 && partialO2Atm <= 0.60) {
    breathabilityScore = Math.round(100 - ((partialO2Atm - 0.30) / 0.30) * 50);
  } else {
    breathabilityScore = Math.max(0, Math.round(20 * (partialO2Atm / 0.16)));
  }

  // Penalize toxic high CO2 or CH4 levels for aerobic complex life
  if (co2 > 10) {
    breathabilityScore = Math.max(0, breathabilityScore - Math.round((co2 - 10) * 1.5));
  }
  if (ch4 > 10) {
    breathabilityScore = Math.max(0, breathabilityScore - Math.round((ch4 - 10) * 1.2));
  }

  // C. Atmospheric Pressure Score
  // Optimal: 0.5 atm to 2.5 atm
  let pressureScore = 0;
  if (atmospherePressureAtm >= 0.7 && atmospherePressureAtm <= 1.5) {
    pressureScore = 100;
  } else if (atmospherePressureAtm > 0.1 && atmospherePressureAtm < 0.7) {
    pressureScore = Math.round((atmospherePressureAtm / 0.7) * 90);
  } else if (atmospherePressureAtm > 1.5 && atmospherePressureAtm <= 10.0) {
    pressureScore = Math.max(10, Math.round(100 - ((atmospherePressureAtm - 1.5) / 8.5) * 75));
  } else if (atmospherePressureAtm > 10.0) {
    pressureScore = Math.max(0, Math.round(20 - Math.min(20, (atmospherePressureAtm - 10) * 0.5)));
  } else {
    pressureScore = Math.round(atmospherePressureAtm * 100);
  }

  // D. Gravity & Retention Score
  // Optimal: 0.7g to 1.4g
  let gravityScore = 0;
  const gravDiff = Math.abs(derivedGravityG - 1.0);
  if (gravDiff <= 0.3) {
    gravityScore = 100;
  } else if (derivedGravityG < 0.4) {
    // Too low gravity: atmosphere leaks off over cosmic time
    gravityScore = Math.max(0, Math.round((derivedGravityG / 0.4) * 50));
  } else if (derivedGravityG > 1.4 && derivedGravityG <= 3.0) {
    gravityScore = Math.max(10, Math.round(100 - ((derivedGravityG - 1.4) / 1.6) * 70));
  } else {
    gravityScore = Math.max(0, Math.round(50 - gravDiff * 20));
  }

  // ==========================================
  // WEIGHTED TOTAL SCORE
  // ==========================================
  const rawTotalScore = (
    stellarDistanceScore * 0.35 +
    breathabilityScore * 0.30 +
    pressureScore * 0.20 +
    gravityScore * 0.15
  );

  const totalScore = Math.min(100, Math.max(0, Math.round(rawTotalScore)));

  // ==========================================
  // STATUS READOUTS & SCIENCE DIAGNOSTICS
  // ==========================================
  let statusReadout = '';
  let primaryWarning: string | null = null;
  let classification = 'Class X Unclassified';
  let colorTheme: 'success' | 'solar' | 'danger' = 'danger';

  if (totalScore >= 75) {
    colorTheme = 'success';
    statusReadout = 'Liquid water stable. Earth-like biosphere conditions supported!';
    classification = surfaceTempCelsius > 25 ? 'Class M Tropical Terran' : 'Class M Standard Earth Twin';
  } else if (totalScore >= 50) {
    colorTheme = 'solar';
    if (surfaceTempCelsius < 0) {
      statusReadout = 'Borderline icy world. Microbial extremophiles possible under subsurface ocean.';
      classification = 'Class L Glacial Sub-Habitable';
      primaryWarning = 'Low surface temperature limits surface liquid oceans.';
    } else if (surfaceTempCelsius > 45) {
      statusReadout = 'Hot greenhouse environment. Extreme heat stress on complex life.';
      classification = 'Class H Arid Desert World';
      primaryWarning = 'High surface temperature risks thermal runaway.';
    } else if (co2 > 15) {
      statusReadout = 'Dense CO2 atmosphere creates heavy respiratory toxicity.';
      classification = 'Class K Acid-Greenhouse World';
      primaryWarning = 'Atmosphere toxic to aerobic animal life.';
    } else {
      statusReadout = 'Marginally habitable. Requires environmental modification.';
      classification = 'Class N Sub-Habitable World';
    }
  } else {
    colorTheme = 'danger';
    if (atmospherePressureAtm < 0.1) {
      statusReadout = 'Atmosphere too thin to retain surface heat or prevent vacuum exposure.';
      primaryWarning = 'Vacuum hazard: Surface water instantly boils or freezes into space.';
      classification = 'Class D Airless Barren Rock';
    } else if (surfaceTempCelsius > 120 || co2 > 50) {
      statusReadout = 'Runaway greenhouse effect likely! Extreme heat and pressure.';
      primaryWarning = 'Venusian furnace: Lethal atmospheric pressure and scorching heat.';
      classification = 'Class Y Super-Greenhouse Hellscape';
    } else if (surfaceTempCelsius < -50) {
      statusReadout = 'Deep cryogenic freeze. Total surface glaciation.';
      primaryWarning = 'Deep freeze: Surface water completely frozen solid.';
      classification = 'Class P Cryogenic Iceball';
    } else if (ch4 > 25) {
      statusReadout = 'Methane-choked haze with hydrocarbon rain.';
      primaryWarning = 'Toxic hydrocarbon saturation.';
      classification = 'Class T Titan-Type Petro-World';
    } else if (derivedGravityG < 0.3) {
      statusReadout = 'Gravity too weak to retain a stable atmosphere over time.';
      primaryWarning = 'Atmospheric escape: Low gravity cannot bind atmospheric gas.';
      classification = 'Class F Sub-Gravity Asteroidal Body';
    } else {
      statusReadout = 'Inhospitable planetary parameters. Life cannot survive.';
      primaryWarning = 'Multiple compounding environmental hazards detected.';
      classification = 'Class X Uninhabitable Extremity';
    }
  }

  return {
    totalScore,
    stellarDistanceScore,
    breathabilityScore,
    pressureScore,
    gravityScore,
    derivedGravityG,
    surfaceTempKelvin,
    surfaceTempCelsius,
    waterState,
    greenhouseWarmingK,
    statusReadout,
    primaryWarning,
    classification,
    colorTheme,
  };
}
