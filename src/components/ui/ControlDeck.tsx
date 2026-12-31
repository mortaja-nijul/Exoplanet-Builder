/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Control deck
 * Tools and ready-made worlds on top, then the planet controls split into
 * tabs so a visitor only sees one group of choices at a time.
 */

import React, { useState } from 'react';
import { useExhibitStore } from '../../store/useExhibitStore';
import { RotaryKnob } from './RotaryKnob';
import { Tilt } from './Tilt';
import { MixSlider } from './MixSlider';
import { EonTimeLapse } from './EonTimeLapse';
import { AtmosphereLayerSelector } from './AtmosphereLayerSelector';
import { PRESET_PLANETS } from '../../lib/presets';
import { getTranslation } from '../../lib/i18n';
import { EXHIBIT_MISSIONS } from '../../lib/missions';
import { StarType } from '../../types';
import {
  Sun,
  Gauge,
  Weight,
  Compass,
  Sparkles,
  Disc,
  Dna,
  Radio,
  Trophy,
  Ruler,
  Wind,
  Globe2,
  Hourglass,
  ChevronRight,
} from 'lucide-react';

type TabId = 'star' | 'air' | 'body' | 'time';

const STAR_OPTIONS: { type: StarType; key: 'starM' | 'starK' | 'starG' | 'starF'; color: string }[] = [
  { type: 'M-dwarf', key: 'starM', color: '#F87171' },
  { type: 'K-dwarf', key: 'starK', color: '#FB923C' },
  { type: 'G-type', key: 'starG', color: '#FBBF24' },
  { type: 'F-type', key: 'starF', color: '#E0F2FE' },
];

const ToolButton: React.FC<{
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  badge?: string;
  accent: string;
  onClick: () => void;
}> = ({ icon, title, subtitle, badge, accent, onClick }) => (
  <Tilt strength={1.6} className="rounded-2xl">
  <button
    onClick={onClick}
    className="group glass-panel-interactive w-full h-full rounded-2xl p-3 flex items-center gap-3 text-left cursor-pointer"
  >
    <span
      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
      style={{ background: `${accent}1F`, color: accent, border: `1px solid ${accent}55` }}
    >
      {icon}
    </span>
    <span className="min-w-0 flex-1">
      <span className="block text-sm font-semibold font-heading text-white truncate">{title}</span>
      <span className="block text-xs text-[#94A3B8] truncate sm:hidden 2xl:block">{subtitle}</span>
    </span>
    {badge ? (
      <span
        className="text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums shrink-0"
        style={{ background: `${accent}1F`, color: accent }}
      >
        {badge}
      </span>
    ) : (
      <ChevronRight className="w-4 h-4 text-[#94A3B8] shrink-0" />
    )}
  </button>
  </Tilt>
);

export const ControlDeck: React.FC = () => {
  const { params, updateParam, loadPreset, language, habitability, setAppMode } = useExhibitStore();
  const t = getTranslation(language);
  const [tab, setTab] = useState<TabId>('star');

  const completedMissions = EXHIBIT_MISSIONS.filter((m) => m.isCompleted(params, habitability)).length;

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'star', label: t.tabStar, icon: <Sun className="w-4 h-4" /> },
    { id: 'air', label: t.tabAir, icon: <Wind className="w-4 h-4" /> },
    { id: 'body', label: t.tabBody, icon: <Globe2 className="w-4 h-4" /> },
    { id: 'time', label: t.tabTime, icon: <Hourglass className="w-4 h-4" /> },
  ];

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Tools */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <ToolButton
          icon={<Dna className="w-5 h-5" />}
          title={t.bioProbe}
          subtitle={t.bioProbeSub}
          accent="#22D3EE"
          onClick={() => setAppMode('ASTROBIOLOGY')}
        />
        <ToolButton
          icon={<Radio className="w-5 h-5" />}
          title={t.setiReceiver}
          subtitle={t.setiSub}
          accent="#34D399"
          onClick={() => setAppMode('SETI')}
        />
        <ToolButton
          icon={<Trophy className="w-5 h-5" />}
          title={t.missionsTitle}
          subtitle={t.missionsSub}
          badge={`${completedMissions}/${EXHIBIT_MISSIONS.length}`}
          accent="#FBBF24"
          onClick={() => setAppMode('MISSIONS')}
        />
      </div>

      {/* Ready-made worlds */}
      <Tilt strength={0.5} className="glass-panel rounded-2xl p-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-sm font-semibold font-heading text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#22D3EE]" />
            {t.presetWorlds}
          </span>
          <span className="text-xs text-[#94A3B8] hidden sm:inline">{t.presetHint}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 2xl:grid-cols-6 gap-2">
          {PRESET_PLANETS.map((preset) => {
            const isSelected = params.planetName === preset.params.planetName;
            return (
              <button
                key={preset.id}
                onClick={() => loadPreset(preset)}
                aria-pressed={isSelected}
                title={preset.name}
                className={`px-3 py-2.5 rounded-xl text-left border transition-all cursor-pointer flex flex-col gap-0.5 ${
                  isSelected
                    ? 'bg-[#22D3EE]/10 border-[#22D3EE]/70 shadow-[0_0_16px_rgba(34,211,238,0.15)]'
                    : 'bg-white/[0.03] border-white/10 hover:border-white/25 hover:bg-white/[0.05]'
                }`}
              >
                <span className="text-sm font-semibold font-heading text-white truncate">
                  {preset.name.split(' (')[0]}
                </span>
                <span className="text-[11px] text-[#94A3B8] truncate">{preset.tagline}</span>
              </button>
            );
          })}
        </div>
      </Tilt>

      {/* Planet controls in tabs */}
      <div className="glass-panel rounded-2xl p-3 flex flex-col gap-3">
        <div role="tablist" aria-label="Planet controls" className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-black/25">
          {tabs.map(({ id, label, icon }) => (
            <button
              key={id}
              role="tab"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`panel-${id}`}
              onClick={() => setTab(id)}
              className="tab-btn h-10 px-3 rounded-lg border border-transparent text-sm font-medium text-[#94A3B8] hover:text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {icon}
              <span className="truncate">{label}</span>
            </button>
          ))}
        </div>

        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} key={tab} className="animate-fade-up flex flex-col gap-3">
          {tab === 'star' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="glass-panel-interactive rounded-2xl p-4 flex flex-col gap-3">
                <div>
                  <div className="text-sm font-semibold text-white flex items-center gap-2">
                    <Sun className="w-4 h-4 text-[#FBBF24]" />
                    {t.starType}
                  </div>
                  <div className="text-xs text-[#94A3B8] mt-1">{t.starTypeSub}</div>
                </div>
                <div role="radiogroup" aria-label={t.starType} className="grid grid-cols-2 gap-2">
                  {STAR_OPTIONS.map(({ type, key, color }) => {
                    const active = params.starType === type;
                    return (
                      <button
                        key={type}
                        role="radio"
                        aria-checked={active}
                        onClick={() => updateParam('starType', type)}
                        className={`h-12 px-3 rounded-xl border text-sm flex items-center gap-2.5 transition-all cursor-pointer ${
                          active
                            ? 'bg-white/[0.07] border-[#22D3EE]/70 text-white'
                            : 'bg-white/[0.02] border-white/10 text-[#94A3B8] hover:text-white hover:border-white/25'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full shrink-0"
                          style={{ background: color, boxShadow: `0 0 10px ${color}` }}
                        />
                        <span className="truncate">{t[key]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <RotaryKnob
                label={t.distanceFromStar}
                unit="AU"
                value={params.distanceAu}
                min={0.1}
                max={5.0}
                step={0.05}
                onChange={(val) => updateParam('distanceAu', val)}
                icon={<Sun className="w-4 h-4 text-[#FBBF24]" />}
                subtitle={t.distanceSub}
                valueFormatter={(val) => `${val.toFixed(2)} AU`}
              />
            </div>
          )}

          {tab === 'air' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3">
                <RotaryKnob
                  label={t.pressureDensity}
                  unit="atm"
                  value={params.atmospherePressureAtm}
                  min={0.01}
                  max={50.0}
                  step={0.1}
                  onChange={(val) => updateParam('atmospherePressureAtm', val)}
                  icon={<Gauge className="w-4 h-4 text-[#22D3EE]" />}
                  subtitle={t.pressureSub}
                  valueFormatter={(val) => `${val.toFixed(2)} atm`}
                />
                <AtmosphereLayerSelector />
              </div>
              <MixSlider />
            </>
          )}

          {tab === 'body' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              <RotaryKnob
                label={t.planetMass}
                unit="× Earth"
                value={params.massEarth}
                min={0.1}
                max={10.0}
                step={0.1}
                onChange={(val) => updateParam('massEarth', val)}
                icon={<Weight className="w-4 h-4 text-[#60A5FA]" />}
                subtitle={`${t.surfaceGravity}: ${habitability.derivedGravityG} g`}
                valueFormatter={(val) => `${val.toFixed(1)} × Earth`}
              />

              <RotaryKnob
                label={t.planetRadius}
                unit="× Earth"
                value={params.radiusEarth}
                min={0.4}
                max={2.5}
                step={0.05}
                onChange={(val) => updateParam('radiusEarth', Math.round(val * 100) / 100)}
                icon={<Ruler className="w-4 h-4 text-[#60A5FA]" />}
                subtitle={t.radiusSub}
                valueFormatter={(val) => `${val.toFixed(2)} × Earth`}
              />

              <div className="glass-panel-interactive rounded-2xl p-4 flex flex-col justify-between gap-3 min-h-[170px] sm:col-span-2 xl:col-span-1">
                <div className="flex items-center justify-between text-sm font-semibold text-white">
                  <span className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-[#34D399]" />
                    {t.axialTilt}
                  </span>
                  <span className="tabular-nums text-[#34D399] bg-[#34D399]/10 px-2 py-0.5 rounded-full border border-[#34D399]/30 text-xs">
                    {params.axialTiltDeg.toFixed(0)}°
                  </span>
                </div>

                <input
                  type="range"
                  min={0}
                  max={90}
                  step={1}
                  value={params.axialTiltDeg}
                  aria-label={t.axialTilt}
                  onChange={(e) => updateParam('axialTiltDeg', parseFloat(e.target.value))}
                  className="w-full h-2 bg-black/50 rounded-lg appearance-none cursor-pointer accent-[#34D399]"
                />

                <button
                  onClick={() => updateParam('hasRings', !params.hasRings)}
                  aria-pressed={params.hasRings}
                  className={`w-full min-h-[44px] rounded-xl flex items-center justify-center gap-2 text-sm font-medium transition-all cursor-pointer border ${
                    params.hasRings
                      ? 'bg-[#60A5FA]/15 border-[#60A5FA]/70 text-[#BFDBFE]'
                      : 'bg-white/[0.03] border-white/10 text-[#94A3B8] hover:text-white'
                  }`}
                >
                  <Disc className="w-4 h-4" />
                  {params.hasRings ? t.ringsOn : t.ringsOff}
                </button>
              </div>
            </div>
          )}

          {tab === 'time' && <EonTimeLapse />}
        </div>
      </div>
    </div>
  );
};
