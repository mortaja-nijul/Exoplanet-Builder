/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Science Museum Kiosk Main Application Root
 *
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
import { getTranslation } from './lib/i18n';

export default function App() {
  const {
    appMode,
    themeMode,
    highContrast,
    largeTextMode,
    touchActivity,
    language,
  } = useExhibitStore();
  const t = getTranslation(language);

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
      className={`w-screen h-[100dvh] overflow-hidden flex flex-col bg-[var(--void-950)] text-[var(--text-primary)] relative select-none transition-colors duration-300 ${
        themeMode === 'DAY' ? 'day-mode' : 'night-mode'
      } ${highContrast ? 'high-contrast' : ''} ${
        largeTextMode ? 'large-text-mode' : ''
      }`}
    >
      {/* Kiosk Header */}
      <TopHeader />

      {/* Main Exhibit Stage Layout */}
      <main className="flex-1 min-h-0 w-full relative overflow-y-auto lg:overflow-hidden flex flex-col lg:flex-row">
        {/*
          =========================================================
          55" VERTICAL KIOSK (Portrait Branch) & TOUCH TABLE (Landscape Branch)
          The 3D planet sits prominently in the main viewport, framed by semi-transparent
          glass panels for controls in the ergonomic reach zone below/beside.
          =========================================================
        */}

        {/* 3D Planet WebGL Stage Area */}
        <div className="w-full lg:w-[46%] h-[42vh] sm:h-[48vh] lg:h-full shrink-0 relative flex items-center justify-center p-2">
          <PlanetScene />
          <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-[11px] text-[#94A3B8] bg-black/30 backdrop-blur px-3 py-1 rounded-full border border-white/10">
            {t.dragHint}
          </div>
        </div>

        {/* Control & Telemetry Panel (Reach Zone) */}
        <div className="w-full lg:w-[54%] lg:h-full lg:overflow-y-auto p-4 sm:p-5 flex flex-col gap-4 z-20">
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

      {/* Footer */}
      <footer className="h-9 px-4 sm:px-6 flex items-center justify-between border-t border-white/[0.08] bg-[#060B18]/70 text-[11px] text-[#94A3B8] z-40 shrink-0">
        <span className="truncate">{t.footerNote}</span>
        <span className="hidden sm:inline">
          Made by{' '}
          <a
            href="https://github.com/mortaja-nijul"
            target="_blank"
            rel="noreferrer"
            className="text-[#E2E8F0] hover:text-[#22D3EE] transition-colors"
          >
            Khandokar Mortaja Nijul
          </a>
        </span>
      </footer>

      {/* Auto-Reset Inactivity Nudge Toast */}
      <InactivityPrompt />
    </div>
  );
}
