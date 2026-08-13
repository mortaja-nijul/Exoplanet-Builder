/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Atmospheric Composition Multi-Gas Balancer
 * Ensures N2, O2, CO2, CH4, H2O dynamically sum to 100%.
 */

import React from 'react';
import { AtmosphereComposition } from '../../types';
import { useExhibitStore } from '../../store/useExhibitStore';
import { Wind, ShieldAlert, Sparkles, Flame, Droplets } from 'lucide-react';

interface GasMeta {
  key: keyof AtmosphereComposition;
  formula: string;
  name: string;
  color: string;
  badgeBg: string;
  icon: React.ReactNode;
}

const GASES: GasMeta[] = [
  {
    key: 'n2',
    formula: 'N₂',
    name: 'Nitrogen',
    color: '#8C6BFF',
    badgeBg: 'bg-[#8C6BFF]/15 text-[#8C6BFF] border-[#8C6BFF]/30',
    icon: <Wind className="w-4 h-4" />,
  },
  {
    key: 'o2',
    formula: 'O₂',
    name: 'Oxygen',
    color: '#00E5C7',
    badgeBg: 'bg-[#00E5C7]/15 text-[#00E5C7] border-[#00E5C7]/30',
    icon: <Sparkles className="w-4 h-4" />,
  },
  {
    key: 'co2',
    formula: 'CO₂',
    name: 'Carbon Dioxide',
    color: '#FF9C3E',
    badgeBg: 'bg-[#FF9C3E]/15 text-[#FF9C3E] border-[#FF9C3E]/30',
    icon: <Flame className="w-4 h-4" />,
  },
  {
    key: 'ch4',
    formula: 'CH₄',
    name: 'Methane',
    color: '#37F2A0',
    badgeBg: 'bg-[#37F2A0]/15 text-[#37F2A0] border-[#37F2A0]/30',
    icon: <ShieldAlert className="w-4 h-4" />,
  },
  {
    key: 'h2o',
    formula: 'H₂O',
    name: 'Water Vapor',
    color: '#3B82F6',
    badgeBg: 'bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/30',
    icon: <Droplets className="w-4 h-4" />,
  },
];

export const MixSlider: React.FC = () => {
  const { params, updateCompositionGas } = useExhibitStore();
  const composition = params.atmosphereComposition;

  return (
    <div className="glass-panel rounded-2xl p-4 flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-white/10">
        <span className="text-sm font-semibold text-[#F4F6FB] flex items-center gap-2">
          <Wind className="w-4 h-4 text-[#00E5C7]" />
          Atmospheric Gas Composition
        </span>
        <span className="text-xs font-mono text-[#00E5C7] bg-[#00E5C7]/10 px-2 py-0.5 rounded-full border border-[#00E5C7]/30">
          Auto-Normalized (Total: 100%)
        </span>
      </div>

      {/* Visual Composition Stacked Bar */}
      <div className="w-full h-3 rounded-full overflow-hidden flex bg-black/40 p-0.5 gap-0.5 border border-white/10">
        {GASES.map((gas) => {
          const pct = composition[gas.key] || 0;
          if (pct <= 0) return null;
          return (
            <div
              key={gas.key}
              className="h-full rounded-sm transition-all duration-300"
              style={{ width: `${pct}%`, backgroundColor: gas.color }}
              title={`${gas.name} (${gas.formula}): ${pct.toFixed(1)}%`}
            />
          );
        })}
      </div>

      {/* Individual Gas Mix Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1">
        {GASES.map((gas) => {
          const val = composition[gas.key] || 0;
          return (
            <div
              key={gas.key}
              className="glass-panel-interactive rounded-xl p-2.5 flex flex-col justify-between gap-2 border border-white/5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span style={{ color: gas.color }}>{gas.icon}</span>
                  <span className="text-xs font-semibold text-white">{gas.formula}</span>
                </div>
                <span className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded border ${gas.badgeBg}`}>
                  {val.toFixed(1)}%
                </span>
              </div>

              {/* Range Input Slider - Minimum 64px touch height container */}
              <div className="relative flex items-center h-10">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={0.5}
                  value={val}
                  onChange={(e) => updateCompositionGas(gas.key, parseFloat(e.target.value))}
                  aria-label={`${gas.name} (${gas.formula}) percentage`}
                  className="w-full h-2.5 bg-black/50 rounded-lg appearance-none cursor-pointer accent-[#00E5C7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5C7]"
                />
              </div>

              <span className="text-[10px] text-[#9BA3B4] font-medium truncate">
                {gas.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
