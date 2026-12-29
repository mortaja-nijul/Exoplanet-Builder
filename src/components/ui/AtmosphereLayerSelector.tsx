/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Interactive Atmospheric Layer Selector ('Thin' | 'Dense' | 'Toxic')
 */

import React from 'react';
import { useExhibitStore } from '../../store/useExhibitStore';
import { AtmosphereLayerMode } from '../../types';
import { Wind, Cloud, Skull, Layers } from 'lucide-react';
import { soundFx } from '../../lib/soundFx';

export const AtmosphereLayerSelector: React.FC = () => {
  const { params, updateParam, language, ttsEnabled } = useExhibitStore();
  const currentMode = params.atmosphereLayerMode || 'dense';

  const handleSelectMode = (mode: AtmosphereLayerMode) => {
    soundFx.playButtonClick();
    updateParam('atmosphereLayerMode', mode);
    
    if (ttsEnabled) {
      soundFx.speakText(`${mode} atmospheric layer selected`, language);
    }
  };

  const modes: {
    id: AtmosphereLayerMode;
    label: string;
    sublabel: string;
    icon: React.ReactNode;
    activeClass: string;
    badgeText: string;
  }[] = [
    {
      id: 'thin',
      label: 'Thin Layer',
      sublabel: 'Wispy & Rarefied',
      icon: <Wind className="w-4 h-4 text-sky-400" />,
      activeClass: 'bg-sky-500/20 border-sky-400 text-sky-300 shadow-[0_0_15px_rgba(56,189,248,0.25)]',
      badgeText: 'Low Scatter',
    },
    {
      id: 'dense',
      label: 'Dense Layer',
      sublabel: 'Multi-Cloud Shroud',
      icon: <Cloud className="w-4 h-4 text-indigo-400" />,
      activeClass: 'bg-indigo-500/20 border-indigo-400 text-indigo-300 shadow-[0_0_15px_rgba(129,140,248,0.25)]',
      badgeText: 'Balanced',
    },
    {
      id: 'toxic',
      label: 'Toxic Layer',
      sublabel: 'Acid / Methane Haze',
      icon: <Skull className="w-4 h-4 text-lime-400 animate-pulse" />,
      activeClass: 'bg-lime-500/20 border-lime-400 text-lime-300 shadow-[0_0_15px_rgba(163,230,53,0.25)]',
      badgeText: 'Hazardous',
    },
  ];

  return (
    <div className="glass-panel rounded-2xl p-3.5 flex flex-col gap-2.5">
      <div className="flex items-center gap-2 px-1 text-sm font-semibold text-white">
        <Layers className="w-4 h-4 text-[#22D3EE]" />
        Cloud layer
      </div>

      {/* Mode Selector Button Grid */}
      <div className="grid grid-cols-3 gap-2">
        {modes.map((m) => {
          const isSelected = currentMode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => handleSelectMode(m.id)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[72px] group ${
                isSelected
                  ? m.activeClass
                  : 'bg-white/[0.03] border-white/10 hover:border-white/25 text-[#94A3B8] hover:text-white'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="p-1 rounded-md shrink-0 bg-white/5 border border-white/10 group-hover:scale-110 transition-transform">
                    {m.icon}
                  </div>
                  <span className="text-sm font-semibold font-heading text-white truncate">{m.label}</span>
                </div>
              </div>

              <div className="text-xs text-[#94A3B8] mt-1.5 truncate">
                {m.sublabel}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
