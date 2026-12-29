/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Science Museum Kiosk Exhibit State Store
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  AppMode,
  ExoplanetParams,
  HabitabilityBreakdown,
  Language,
  PresetPlanet,
  SavedPlanet,
} from '../types';
import { calculateHabitability } from '../lib/HabitabilityEngine';
import { soundFx } from '../lib/soundFx';
import { PRESET_PLANETS } from '../lib/presets';

export type ThemeMode = 'NIGHT' | 'DAY';

interface ExhibitStore {
  // Exhibit State
  appMode: AppMode;
  themeMode: ThemeMode;
  params: ExoplanetParams;
  habitability: HabitabilityBreakdown;
  
  // Accessibility & Museum Kiosk Toggles
  highContrast: boolean;
  largeTextMode: boolean;
  language: Language;
  ttsEnabled: boolean;
  reducedMotion: boolean;
  
  // Inactivity / Auto-reset
  lastInteractionTime: number;
  
  // Museum Discovery Gallery Wall
  savedGallery: SavedPlanet[];

  // Actions
  setAppMode: (mode: AppMode) => void;
  toggleThemeMode: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  updateParam: <K extends keyof ExoplanetParams>(key: K, value: ExoplanetParams[K]) => void;
  updateCompositionGas: (gas: keyof ExoplanetParams['atmosphereComposition'], value: number) => void;
  loadPreset: (preset: PresetPlanet) => void;
  resetExhibit: () => void;
  
  // Accessibility Toggles
  toggleHighContrast: () => void;
  toggleLargeText: () => void;
  setLanguage: (lang: Language) => void;
  toggleTTS: () => void;
  toggleReducedMotion: () => void;
  
  // Inactivity Pulse
  touchActivity: () => void;
  
  // Gallery Management
  saveCurrentPlanetToGallery: () => void;
}

const DEFAULT_PARAMS: ExoplanetParams = {
  distanceAu: 1.0,
  atmosphereComposition: { n2: 78, o2: 21, co2: 0.04, ch4: 0.01, h2o: 0.95 },
  atmospherePressureAtm: 1.0,
  atmosphereLayerMode: 'dense',
  massEarth: 1.0,
  radiusEarth: 1.0,
  axialTiltDeg: 23.5,
  hasRings: false,
  starType: 'G-type',
  planetName: 'ExoWorld Alpha',
};

export const useExhibitStore = create<ExhibitStore>()(
  persist(
  (set, get) => ({
  appMode: 'IDLE',
  themeMode: 'NIGHT',
  params: DEFAULT_PARAMS,
  habitability: calculateHabitability(DEFAULT_PARAMS),
  
  highContrast: false,
  largeTextMode: false,
  language: 'EN',
  ttsEnabled: false,
  reducedMotion: false,
  
  lastInteractionTime: Date.now(),
  savedGallery: [],

  setAppMode: (mode) => {
    soundFx.playButtonClick();
    set({ appMode: mode, lastInteractionTime: Date.now() });
    if (mode === 'RESULT') {
      soundFx.playCelebration();
    }
  },

  toggleThemeMode: () => {
    soundFx.playButtonClick();
    set((state) => {
      const next = state.themeMode === 'NIGHT' ? 'DAY' : 'NIGHT';
      if (state.ttsEnabled) {
        soundFx.speakText(`${next === 'DAY' ? 'Day' : 'Night'} mode activated`, state.language);
      }
      return { themeMode: next };
    });
  },

  setThemeMode: (mode) => {
    soundFx.playButtonClick();
    set({ themeMode: mode });
  },

  updateParam: (key, value) => {
    soundFx.playKnobTick();
    const currentParams = get().params;
    const newParams = { ...currentParams, [key]: value };
    const newHabitability = calculateHabitability(newParams);
    
    // Check if score transitioned into celebratory status (>70) from below 70
    const oldScore = get().habitability.totalScore;
    if (oldScore < 70 && newHabitability.totalScore >= 70 && get().appMode === 'ACTIVE') {
      soundFx.playScoreUp();
    }

    set({
      params: newParams,
      habitability: newHabitability,
      lastInteractionTime: Date.now(),
    });

    if (get().ttsEnabled) {
      soundFx.speakText(`${key} updated. Score is ${newHabitability.totalScore}`, get().language);
    }
  },

  updateCompositionGas: (gas, val) => {
    soundFx.playKnobTick();
    const currentComp = { ...get().params.atmosphereComposition };
    const clampedVal = Math.min(100, Math.max(0, val));
    const oldGasVal = currentComp[gas];
    const diff = clampedVal - oldGasVal;

    currentComp[gas] = clampedVal;

    // Normalize other gases proportionally so total equals 100%
    const otherGases = (Object.keys(currentComp) as Array<keyof typeof currentComp>).filter(g => g !== gas);
    const otherSum = otherGases.reduce((acc, g) => acc + currentComp[g], 0);

    if (otherSum > 0) {
      otherGases.forEach(g => {
        const factor = currentComp[g] / otherSum;
        currentComp[g] = Math.max(0, currentComp[g] - diff * factor);
      });
    } else {
      // Equal split if all others were 0
      otherGases.forEach(g => {
        currentComp[g] = Math.max(0, (100 - clampedVal) / otherGases.length);
      });
    }

    // Round for clean presentation
    const total = Object.values(currentComp).reduce((a, b) => a + b, 0);
    if (total > 0) {
      (Object.keys(currentComp) as Array<keyof typeof currentComp>).forEach(g => {
        currentComp[g] = Math.round((currentComp[g] / total) * 1000) / 10;
      });
    }

    const newParams = { ...get().params, atmosphereComposition: currentComp };
    const newHabitability = calculateHabitability(newParams);

    set({
      params: newParams,
      habitability: newHabitability,
      lastInteractionTime: Date.now(),
    });
  },

  loadPreset: (preset) => {
    soundFx.playButtonClick();
    const newHabitability = calculateHabitability(preset.params);
    set({
      params: { ...preset.params },
      habitability: newHabitability,
      appMode: 'ACTIVE',
      lastInteractionTime: Date.now(),
    });
  },

  resetExhibit: () => {
    soundFx.playReset();
    const defaultHabitability = calculateHabitability(DEFAULT_PARAMS);
    set({
      params: { ...DEFAULT_PARAMS },
      habitability: defaultHabitability,
      appMode: 'IDLE',
      lastInteractionTime: Date.now(),
    });
  },

  toggleHighContrast: () => {
    soundFx.playButtonClick();
    set((state) => ({ highContrast: !state.highContrast }));
  },

  toggleLargeText: () => {
    soundFx.playButtonClick();
    set((state) => ({ largeTextMode: !state.largeTextMode }));
  },

  setLanguage: (lang) => {
    soundFx.playButtonClick();
    set({ language: lang });
  },

  toggleTTS: () => {
    soundFx.playButtonClick();
    set((state) => {
      const next = !state.ttsEnabled;
      if (next) {
        soundFx.speakText("Read aloud accessibility mode activated.", state.language);
      }
      return { ttsEnabled: next };
    });
  },

  toggleReducedMotion: () => {
    soundFx.playButtonClick();
    set((state) => ({ reducedMotion: !state.reducedMotion }));
  },

  touchActivity: () => {
    set({ lastInteractionTime: Date.now() });
  },

  saveCurrentPlanetToGallery: () => {
    soundFx.playButtonClick();
    const { params, habitability, savedGallery } = get();
    const newEntry: SavedPlanet = {
      id: `planet-${Date.now()}`,
      timestamp: Date.now(),
      name: params.planetName || 'Uncharted World',
      classification: habitability.classification,
      score: habitability.totalScore,
      params: { ...params },
      habitability: { ...habitability },
    };

    set({ savedGallery: [newEntry, ...savedGallery].slice(0, 12) });
  },
}),
    {
      name: 'exoplanet-builder',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Keep the visitor's gallery and settings between visits, not the live session
      partialize: (state) => ({
        savedGallery: state.savedGallery,
        themeMode: state.themeMode,
        language: state.language,
        highContrast: state.highContrast,
        largeTextMode: state.largeTextMode,
        ttsEnabled: state.ttsEnabled,
        reducedMotion: state.reducedMotion,
      }),
    }
  )
);
