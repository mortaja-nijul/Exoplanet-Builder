/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Museum Discovery Wall / Saved Planets Gallery Modal
 */

import React from 'react';
import { useExhibitStore } from '../../store/useExhibitStore';
import { getTranslation } from '../../lib/i18n';
import { Globe, Trophy, ArrowRight, X, Sparkles } from 'lucide-react';

export const MuseumGalleryModal: React.FC = () => {
  const { savedGallery, setAppMode, loadPreset, language } = useExhibitStore();
  const t = getTranslation(language);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="glass-panel w-full max-w-4xl rounded-3xl p-6 sm:p-8 flex flex-col gap-6 border border-[#22D3EE]/30 shadow-[0_0_50px_rgba(34,211,238,0.2)] relative my-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-[#22D3EE]/15 text-[#22D3EE]">
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-display font-black text-white">{t.viewGallery}</h2>
              <p className="text-xs text-[#94A3B8]">Recent habitable worlds discovered by visitors</p>
            </div>
          </div>

          <button
            onClick={() => setAppMode('ACTIVE')}
            className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Saved Gallery List or Empty State */}
        {savedGallery.length === 0 ? (
          <div className="flex flex-col items-center text-center py-12 gap-3">
            <Sparkles className="w-12 h-12 text-[#94A3B8]/50" />
            <h3 className="text-lg font-bold text-white">No Discovery Cards Saved Yet</h3>
            <p className="text-sm text-[#94A3B8] max-w-md">
              Construct a planet with a Habitability Score above 70 to publish it to this exhibit&apos;s wall!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 max-h-[60vh] overflow-y-auto pr-1">
            {savedGallery.map((planet) => (
              <div
                key={planet.id}
                className="glass-panel-interactive rounded-2xl p-4 flex flex-col justify-between gap-3 border border-white/10"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-[#22D3EE] bg-[#22D3EE]/10 px-2 py-0.5 rounded border border-[#22D3EE]/20">
                    {planet.classification}
                  </span>
                  <div className="flex items-center gap-1 text-[#34D399] font-mono font-bold text-sm">
                    <Trophy className="w-3.5 h-3.5" />
                    {planet.score}
                  </div>
                </div>

                <div>
                  <h4 className="text-base font-bold text-white truncate">{planet.name}</h4>
                  <div className="text-[11px] text-[#94A3B8] font-mono mt-1">
                    {planet.params.distanceAu.toFixed(2)} AU • {planet.habitability.surfaceTempCelsius}°C • {planet.habitability.derivedGravityG}g
                  </div>
                </div>

                <button
                  onClick={() => {
                    loadPreset({
                      id: planet.id,
                      name: planet.name,
                      tagline: planet.classification,
                      iconName: 'Globe',
                      description: 'Loaded from Museum Discovery Gallery',
                      params: planet.params,
                    });
                  }}
                  className="w-full min-h-[44px] rounded-xl bg-white/10 hover:bg-[#22D3EE] hover:text-black text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  Load World onto 3D Stage <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-end pt-2 border-t border-white/10">
          <button
            onClick={() => setAppMode('ACTIVE')}
            className="min-h-[52px] px-6 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
