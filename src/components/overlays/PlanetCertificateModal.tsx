/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Official Discovery Certificate & Share Moment Modal
 */

import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { useExhibitStore } from '../../store/useExhibitStore';
import { getTranslation } from '../../lib/i18n';
import { Trophy, BookmarkPlus, X, Edit2, Check, Sparkles } from 'lucide-react';

export const PlanetCertificateModal: React.FC = () => {
  const { params, habitability, updateParam, setAppMode, saveCurrentPlanetToGallery, language } = useExhibitStore();
  const t = getTranslation(language);
  const [isEditingName, setIsEditingName] = useState(false);
  const [planetName, setPlanetName] = useState(params.planetName);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Trigger Confetti Celebration on mount
  useEffect(() => {
    confetti({
      particleCount: 80,
      spread: 100,
      origin: { y: 0.6 },
      colors: ['#22D3EE', '#34D399', '#60A5FA', '#FFFFFF'],
    });
  }, []);

  const handleSaveName = () => {
    updateParam('planetName', planetName);
    setIsEditingName(false);
  };

  const handleSaveToGallery = () => {
    saveCurrentPlanetToGallery();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 overflow-y-auto bg-[#060B18]/80 backdrop-blur-md overflow-y-auto">
      <div className="glass-panel w-full max-w-2xl rounded-3xl p-6 sm:p-8 flex flex-col gap-6 border-2 border-[#34D399] shadow-[0_0_60px_rgba(52,211,153,0.25)] relative my-auto">
        {/* Close Modal Button */}
        <button
          onClick={() => setAppMode('ACTIVE')}
          className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Certificate Header Banner */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="inline-flex items-center gap-2 bg-[#34D399]/15 text-[#34D399] border border-[#34D399]/30 px-3.5 py-1 rounded-full text-xs font-bold">
            <Trophy className="w-4 h-4" />
            {t.congratulations}
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">
            {t.certificateTitle}
          </h2>
        </div>

        {/* Certificate Inner Frame */}
        <div className="bg-[#0C1426]/90 rounded-2xl p-6 border border-white/10 flex flex-col gap-5 relative">
          {/* Planet Name Designation Section */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div>
              <div className="text-[11px] text-[#94A3B8]">{t.planetName}</div>
              {isEditingName ? (
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="text"
                    value={planetName}
                    onChange={(e) => setPlanetName(e.target.value)}
                    className="bg-black/60 border border-[#22D3EE] rounded-lg px-3 py-1.5 text-lg font-bold text-white focus:outline-none"
                    autoFocus
                  />
                  <button
                    onClick={handleSaveName}
                    className="p-2 rounded-lg bg-[#22D3EE] text-black font-bold text-xs"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-2xl font-heading font-extrabold text-[#34D399]">
                    {params.planetName}
                  </span>
                  <button
                    onClick={() => setIsEditingName(true)}
                    className="text-[#94A3B8] hover:text-white p-1"
                    title="Edit Name"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="text-right">
              <div className="text-[11px] text-[#94A3B8]">{t.habitabilityScore}</div>
              <div className="text-3xl font-display font-bold text-[#34D399]">
                {habitability.totalScore} / 100
              </div>
            </div>
          </div>

          {/* Key Physics Telemetry Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-white/5 p-2.5 rounded-xl border border-white/5">
              <div className="text-[#94A3B8] text-[10px]">Classification</div>
              <div className="text-white font-bold truncate">{habitability.classification}</div>
            </div>
            <div className="bg-white/5 p-2.5 rounded-xl border border-white/5">
              <div className="text-[#94A3B8] text-[10px]">Star Distance</div>
              <div className="text-white font-bold">{params.distanceAu.toFixed(2)} AU</div>
            </div>
            <div className="bg-white/5 p-2.5 rounded-xl border border-white/5">
              <div className="text-[#94A3B8] text-[10px]">Surface Temp</div>
              <div className="text-white font-bold">{habitability.surfaceTempCelsius}°C</div>
            </div>
            <div className="bg-white/5 p-2.5 rounded-xl border border-white/5">
              <div className="text-[#94A3B8] text-[10px]">Surface Gravity</div>
              <div className="text-white font-bold">{habitability.derivedGravityG} g</div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-3 border-t border-white/10 text-xs text-[#94A3B8]">
            <span>Issued {new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            <span>Exoplanet Builder</span>
          </div>
        </div>

        {/* Modal Action Buttons (Min Touch Height 64px) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handleSaveToGallery}
            disabled={savedSuccess}
            className="min-h-[64px] rounded-2xl bg-[#60A5FA] text-white font-bold text-base flex items-center justify-center gap-2 hover:bg-[#60A5FA]/90 transition-colors shadow-[0_0_20px_rgba(96,165,250,0.3)] cursor-pointer disabled:opacity-80"
          >
            {savedSuccess ? (
              <>
                <Check className="w-5 h-5 text-[#34D399]" /> Saved to your gallery
              </>
            ) : (
              <>
                <BookmarkPlus className="w-5 h-5" /> {t.saveToGallery}
              </>
            )}
          </button>

          <button
            onClick={() => setAppMode('ACTIVE')}
            className="min-h-[64px] rounded-2xl bg-[#22D3EE] text-black font-bold text-base flex items-center justify-center gap-2 hover:bg-[#22D3EE]/90 transition-colors shadow-[0_0_20px_rgba(34,211,238,0.3)] cursor-pointer"
          >
            <Sparkles className="w-5 h-5" /> Keep building
          </button>
        </div>
      </div>
    </div>
  );
};
