/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Interactive Atmospheric Layer Selector ('Thin' | 'Dense' | 'Toxic')
 */

import React from 'react';
import { useExhibitStore } from '../../store/useExhibitStore';
import { AtmosphereLayerMode } from '../../types';
import { Wind, Cloud, Skull, Layers, Sparkles } from 'lucide-react';
import { soundFx } from '../../lib/soundFx';

export const AtmosphereLayerSelector: React.FC = () => {
  const { params, updateParam, habitability, language, ttsEnabled } = useExhibitStore();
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
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[#00E5C7]/15 border border-[#00E5C7]/30 text-[#00E5C7]">
            <Layers className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold uppercase font-display tracking-tight text-white flex items-center gap-1.5">
            Atmospheric Layer Generator
            <span className="text-[10px] font-mono text-[#00E5C7] bg-[#00E5C7]/10 px-2 py-0.5 rounded border border-[#00E5C7]/30">
              3D Dynamic Density
            </span>
          </span>
        </div>

        <div className="text-[11px] font-mono text-[#9BA3B4] hidden sm:flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span>Habitability Color Blend: {habitability.totalScore}%</span>
        </div>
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
                  : 'bg-black/30 border-white/10 hover:border-white/20 text-[#9BA3B4] hover:text-white'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded-md bg-white/5 border border-white/10 group-hover:scale-110 transition-transform">
                    {m.icon}
                  </div>
                  <span className="text-xs font-bold font-heading text-white">{m.label}</span>
                </div>
                <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-white/5 text-[#9BA3B4]'
                }`}>
                  {m.badgeText}
                </span>
              </div>

              <div className="text-[10px] text-[#9BA3B4] font-mono mt-1.5 truncate">
                {m.sublabel}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
