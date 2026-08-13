/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Interactive Kiosk Control Deck Panel
 */

import React from 'react';
import { useExhibitStore } from '../../store/useExhibitStore';
import { RotaryKnob } from './RotaryKnob';
import { MixSlider } from './MixSlider';
import { EonTimeLapse } from './EonTimeLapse';
import { AtmosphereLayerSelector } from './AtmosphereLayerSelector';
import { PRESET_PLANETS } from '../../lib/presets';
import { getTranslation } from '../../lib/i18n';
import { Sun, Gauge, Weight, Compass, Sparkles, Disc, Dna, Radio, Trophy } from 'lucide-react';

export const ControlDeck: React.FC = () => {
  const { params, updateParam, loadPreset, language, habitability, setAppMode } = useExhibitStore();
  const t = getTranslation(language);

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Unique Exhibit Science Modules Action Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          onClick={() => setAppMode('ASTROBIOLOGY')}
          className="p-3.5 rounded-2xl bg-gradient-to-r from-[#5B3CFF]/20 to-[#00E5C7]/20 border border-[#00E5C7]/40 hover:border-[#00E5C7] transition-all flex items-center justify-between text-white cursor-pointer group shadow-[0_0_15px_rgba(0,229,199,0.15)]"
        >
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#00E5C7]/20 border border-[#00E5C7]/40 text-[#00E5C7] group-hover:scale-110 transition-transform">
              <Dna className="w-4.5 h-4.5 animate-pulse" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold uppercase font-display tracking-tight">AI Bio-Probe</div>
              <div className="text-[10px] text-[#9BA3B4] font-mono">Scan Alien Taxonomy</div>
            </div>
          </div>
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#00E5C7]/20 text-[#00E5C7]">Gemini AI</span>
        </button>

        <button
          onClick={() => setAppMode('SETI')}
          className="p-3.5 rounded-2xl bg-gradient-to-r from-[#00E5C7]/20 to-[#37F2A0]/20 border border-[#37F2A0]/40 hover:border-[#37F2A0] transition-all flex items-center justify-between text-white cursor-pointer group shadow-[0_0_15px_rgba(55,242,160,0.15)]"
        >
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#37F2A0]/20 border border-[#37F2A0]/40 text-[#37F2A0] group-hover:scale-110 transition-transform">
              <Radio className="w-4.5 h-4.5 animate-pulse" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold uppercase font-display tracking-tight">SETI Receiver</div>
              <div className="text-[10px] text-[#9BA3B4] font-mono">Radio Wave Tuner</div>
            </div>
          </div>
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#37F2A0]/20 text-[#37F2A0]">1.42 GHz</span>
        </button>

        <button
          onClick={() => setAppMode('MISSIONS')}
          className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/40 hover:border-amber-400 transition-all flex items-center justify-between text-white cursor-pointer group shadow-[0_0_15px_rgba(245,158,11,0.15)]"
        >
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 group-hover:scale-110 transition-transform">
              <Trophy className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold uppercase font-display tracking-tight">Curator Missions</div>
              <div className="text-[10px] text-[#9BA3B4] font-mono">Exhibit Directives</div>
            </div>
          </div>
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-400">4 Directives</span>
        </button>
      </div>

      {/* Geological Eon Time-Lapse Evolution Simulator */}
      <EonTimeLapse />

      {/* Dynamic 3D Atmospheric Layer Density & Color Blending Selector ('Thin' | 'Dense' | 'Toxic') */}
      <AtmosphereLayerSelector />

      {/* Museum Preset Quick Select Bar */}
      <div className="glass-panel rounded-2xl p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-semibold text-[#9BA3B4] flex items-center gap-1.5 uppercase font-mono">
            <Sparkles className="w-3.5 h-3.5 text-[#00E5C7]" />
            {t.presetWorlds}
          </span>
          <span className="text-[11px] text-[#9BA3B4]">Tap to load a museum catalog world</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {PRESET_PLANETS.map((preset) => {
            const isSelected = params.planetName === preset.params.planetName;
            return (
              <button
                key={preset.id}
                onClick={() => loadPreset(preset)}
                className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer flex flex-col justify-between min-h-[64px] ${
                  isSelected
                    ? 'bg-[#00E5C7]/15 border-[#00E5C7] text-white shadow-[0_0_15px_rgba(0,229,199,0.2)]'
                    : 'bg-black/30 border-white/10 hover:border-white/20 text-[#9BA3B4] hover:text-white'
                }`}
              >
                <div className="text-xs font-bold font-heading text-white truncate">{preset.name}</div>
                <div className="text-[10px] opacity-80 truncate">{preset.tagline}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 4 Parameter Rotary Dials & Mass/Radius Derivative Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Dial 1: Distance from Star */}
        <RotaryKnob
          label={t.distanceFromStar}
          unit="AU"
          value={params.distanceAu}
          min={0.1}
          max={5.0}
          step={0.05}
          onChange={(val) => updateParam('distanceAu', val)}
          icon={<Sun className="w-4 h-4 text-[#FF9C3E]" />}
          subtitle="Affects solar irradiance & temperature"
          valueFormatter={(val) => `${val.toFixed(2)} AU`}
        />

        {/* Dial 2: Atmospheric Pressure */}
        <RotaryKnob
          label={t.pressureDensity}
          unit="atm"
          value={params.atmospherePressureAtm}
          min={0.01}
          max={50.0}
          step={0.1}
          onChange={(val) => updateParam('atmospherePressureAtm', val)}
          icon={<Gauge className="w-4 h-4 text-[#00E5C7]" />}
          subtitle="Affects greenhouse warming & haze"
          valueFormatter={(val) => `${val.toFixed(2)} atm`}
        />

        {/* Dial 3: Planetary Mass (Derived Gravity) */}
        <RotaryKnob
          label="Mass & Derived Gravity"
          unit="M⊕"
          value={params.massEarth}
          min={0.1}
          max={10.0}
          step={0.1}
          onChange={(val) => updateParam('massEarth', val)}
          icon={<Weight className="w-4 h-4 text-[#8C6BFF]" />}
          subtitle={`Surface Gravity: ${habitability.derivedGravityG} g`}
          valueFormatter={(val) => `${val.toFixed(1)} M⊕ (${habitability.derivedGravityG}g)`}
        />

        {/* Dial 4: Axial Tilt & Rings */}
        <div className="glass-panel-interactive rounded-2xl p-4 flex flex-col justify-between min-h-[170px]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#F4F6FB]">
            <span className="flex items-center gap-1.5 text-sm">
              <Compass className="w-4 h-4 text-[#37F2A0]" />
              {t.axialTilt}
            </span>
            <span className="tabular-nums font-mono text-[#37F2A0] bg-[#37F2A0]/10 px-2 py-0.5 rounded-full border border-[#37F2A0]/30 text-xs">
              {params.axialTiltDeg.toFixed(0)}°
            </span>
          </div>

          <div className="relative flex items-center h-10 my-2">
            <input
              type="range"
              min={0}
              max={90}
              step={1}
              value={params.axialTiltDeg}
              onChange={(e) => updateParam('axialTiltDeg', parseFloat(e.target.value))}
              className="w-full h-2.5 bg-black/50 rounded-lg appearance-none cursor-pointer accent-[#37F2A0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#37F2A0]"
            />
          </div>

          {/* Planetary Ring Toggle Button (Min Touch Target 64px) */}
          <button
            onClick={() => updateParam('hasRings', !params.hasRings)}
            className={`w-full min-h-[48px] rounded-xl flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer border ${
              params.hasRings
                ? 'bg-[#8C6BFF]/20 border-[#8C6BFF] text-[#8C6BFF]'
                : 'bg-black/30 border-white/10 text-[#9BA3B4] hover:text-white'
            }`}
          >
            <Disc className="w-4 h-4" />
            {params.hasRings ? 'Ring System Active' : 'Add Planetary Rings'}
          </button>
        </div>
      </div>

      {/* Atmospheric Gas Composition Mix Matrix */}
      <MixSlider />
    </div>
  );
};
