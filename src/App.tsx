/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Science Museum Kiosk Main Application Root
 *
 * HARDWARE LAYOUT CONSTRAINTS NOTE:
 * Touch controls are positioned within the 900–1200mm ergonomic reach zone
 * for a physical 55" vertical kiosk (1080x1920 portrait) and 1920x1080 landscape touch tables.
 */

import React, { useEffect } from 'react';
import { useExhibitStore } from './store/useExhibitStore';
import { PlanetScene } from './components/3d/PlanetScene';
import { TopHeader } from './components/ui/TopHeader';
import { ControlDeck } from './components/ui/ControlDeck';
import { HabitabilityGauge } from './components/ui/HabitabilityGauge';
import { AttractLoop } from './components/overlays/AttractLoop';
import { OnboardingTutorial } from './components/overlays/OnboardingTutorial';
import { PlanetCertificateModal } from './components/overlays/PlanetCertificateModal';
import { MuseumGalleryModal } from './components/overlays/MuseumGalleryModal';
import { AstrobiologyModal } from './components/overlays/AstrobiologyModal';
import { SetiRadioModal } from './components/overlays/SetiRadioModal';
import { MissionsModal } from './components/overlays/MissionsModal';
import { InactivityPrompt } from './components/ui/InactivityPrompt';

export default function App() {
  const {
    appMode,
    themeMode,
    highContrast,
    largeTextMode,
    touchActivity,
  } = useExhibitStore();

  // Reset inactivity timer on any user click or touch anywhere on screen
  useEffect(() => {
    const handleGlobalUserActivity = () => {
      touchActivity();
    };

    window.addEventListener('pointerdown', handleGlobalUserActivity);
    window.addEventListener('keydown', handleGlobalUserActivity);

    return () => {
      window.removeEventListener('pointerdown', handleGlobalUserActivity);
      window.removeEventListener('keydown', handleGlobalUserActivity);
    };
  }, [touchActivity]);

  return (
    <div
      className={`w-screen h-screen overflow-hidden flex flex-col bg-[var(--void-950)] text-[var(--text-primary)] relative select-none transition-colors duration-300 ${
        themeMode === 'DAY' ? 'day-mode' : 'night-mode'
      } ${highContrast ? 'high-contrast' : ''} ${
        largeTextMode ? 'large-text-mode' : ''
      }`}
    >
      {/* Kiosk Header */}
      <TopHeader />

      {/* Main Exhibit Stage Layout */}
      <main className="flex-1 w-full h-full relative overflow-hidden flex flex-col lg:flex-row">
        {/*
          =========================================================
          55" VERTICAL KIOSK (Portrait Branch) & TOUCH TABLE (Landscape Branch)
          The 3D planet sits prominently in the main viewport, framed by semi-transparent
          glass panels for controls in the ergonomic reach zone below/beside.
          =========================================================
        */}

        {/* 3D Planet WebGL Stage Area */}
        <div className="w-full lg:w-1/2 h-[45vh] lg:h-full relative flex items-center justify-center p-2">
          <PlanetScene />
        </div>

        {/* Control & Telemetry Panel (Reach Zone) */}
        <div className="w-full lg:w-1/2 h-[55vh] lg:h-full overflow-y-auto p-4 sm:p-6 flex flex-col gap-4 z-20">
          {/* Habitability Gauge & Telemetry */}
          <HabitabilityGauge />

          {/* Interactive Dials & Gas Matrix */}
          <ControlDeck />
        </div>
      </main>

      {/* State Machine Overlays */}
      {appMode === 'IDLE' && <AttractLoop />}
      {appMode === 'ONBOARDING' && <OnboardingTutorial />}
      {appMode === 'RESULT' && <PlanetCertificateModal />}
      {appMode === 'GALLERY' && <MuseumGalleryModal />}
      {appMode === 'ASTROBIOLOGY' && <AstrobiologyModal />}
      {appMode === 'SETI' && <SetiRadioModal />}
      {appMode === 'MISSIONS' && <MissionsModal />}

      {/* Exhibit Footer Bar */}
      <footer className="h-10 sm:h-12 px-4 sm:px-8 flex items-center justify-between border-t border-white/10 bg-[var(--void-900)] text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)] z-50 shrink-0">
        <span>Science Museum Kiosk // Exoplanet Exhibit ({themeMode === 'DAY' ? 'Day Solar Lab' : 'Night Deep Space'})</span>
        <div className="flex items-center gap-6 hidden sm:flex">
          <div className="flex items-center gap-2">
            <div className={`w-3.5 h-3.5 border rounded-sm flex items-center justify-center text-[8px] ${highContrast ? 'border-[#00E5C7] text-[#00E5C7]' : 'border-current opacity-60'}`}>
              ✓
            </div>
            <span>High Contrast {highContrast ? 'On' : 'Off'}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3.5 h-3.5 border border-current opacity-60 rounded-sm flex items-center justify-center text-[8px]">
              ✓
            </div>
            <span>Audio Assistance</span>
          </div>
          <span className="opacity-50">Station ID: VR-04A</span>
        </div>
      </footer>

      {/* Auto-Reset Inactivity Nudge Toast */}
      <InactivityPrompt />
    </div>
  );
}
