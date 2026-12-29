/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Science Museum Kiosk Attract Loop Overlay
 * Designed to engage passersby from 3+ meters away.
 */

import React from 'react';
import { useExhibitStore } from '../../store/useExhibitStore';
import { getTranslation } from '../../lib/i18n';
import { Sparkles, Globe, Compass } from 'lucide-react';

export const AttractLoop: React.FC = () => {
  const { setAppMode, language } = useExhibitStore();
  const t = getTranslation(language);

  const handleStart = () => {
    setAppMode('ONBOARDING');
  };

  return (
    <div
      onClick={handleStart}
      className="absolute inset-0 z-50 flex flex-col items-center justify-between p-8 sm:p-12 bg-gradient-to-t from-[#060B18]/90 via-[#060B18]/40 to-[#060B18]/80 cursor-pointer select-none backdrop-blur-[2px]"
    >
      {/* Top Header Badge */}
      <div className="flex flex-col items-center text-center gap-2 pt-4">
        <div className="inline-flex items-center gap-2 bg-[#22D3EE]/10 border border-[#22D3EE]/30 px-4 py-1.5 rounded-full text-[#22D3EE] text-xs sm:text-sm font-mono tracking-widest uppercase">
          <Sparkles className="w-4 h-4 animate-spin" />
          {t.wingSubtitle}
        </div>
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-[#E2E8F0] to-[#22D3EE] tracking-wider drop-shadow-lg">
          {t.appTitle}
        </h1>
      </div>

      {/* Center Hero Call To Action Ring */}
      <div className="flex flex-col items-center text-center gap-6 my-auto">
        <div className="relative group">
          <div className="w-40 h-40 sm:w-52 sm:h-52 rounded-full border-2 border-[#22D3EE]/40 flex items-center justify-center animate-ping absolute inset-0 opacity-25" />
          <div className="w-40 h-40 sm:w-52 sm:h-52 rounded-full bg-[#22D3EE]/10 border-2 border-[#22D3EE] flex items-center justify-center shadow-[0_0_50px_rgba(34,211,238,0.3)] group-hover:scale-105 transition-transform">
            <Globe className="w-20 h-20 sm:w-28 sm:h-28 text-[#22D3EE] animate-pulse" />
          </div>
        </div>

        <div className="flex flex-col items-center gap-2">
          <h2 className="text-2xl sm:text-4xl font-heading font-bold text-white tracking-wide animate-bounce">
            {t.touchToBuild}
          </h2>
          <p className="text-sm sm:text-lg text-[#94A3B8] max-w-xl font-light">
            {t.attractSub}
          </p>
        </div>
      </div>

      {/* Footer Instructions */}
      <div className="flex items-center gap-6 text-xs sm:text-sm font-mono text-[#94A3B8] pb-4">
        <span className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-[#60A5FA]" />
          Real-Time 3D Physics Simulation
        </span>
        <span>•</span>
        <span>Science Museum Interactive Exhibit</span>
      </div>
    </div>
  );
};
