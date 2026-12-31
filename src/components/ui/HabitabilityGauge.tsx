/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Habitability Score Gauge & Science Formula Drawer
 */

import React, { useState, useEffect } from 'react';
import { Tilt } from './Tilt';
import { useExhibitStore } from '../../store/useExhibitStore';
import { ChevronDown, ChevronUp, Info, ShieldCheck, AlertTriangle, Flame, Droplets, Thermometer, Gauge, Compass } from 'lucide-react';
import { getTranslation } from '../../lib/i18n';

export const HabitabilityGauge: React.FC = () => {
  const { habitability, language, setAppMode, appMode } = useExhibitStore();
  const t = getTranslation(language);
  const [showFormula, setShowFormula] = useState(false);
  const [animatedScore, setAnimatedScore] = useState(habitability.totalScore);

  // Animated Count-Up Effect for Score changes
  useEffect(() => {
    const target = habitability.totalScore;
    if (animatedScore === target) return;

    const step = target > animatedScore ? 1 : -1;
    const timer = setInterval(() => {
      setAnimatedScore((prev) => {
        if ((step > 0 && prev >= target) || (step < 0 && prev <= target)) {
          clearInterval(timer);
          return target;
        }
        return prev + step;
      });
    }, 15);

    return () => clearInterval(timer);
  }, [habitability.totalScore, animatedScore]);

  // Interpolate Ring Color based on Score
  const getScoreColor = (score: number) => {
    if (score >= 75) return { stroke: '#34D399', text: 'text-[#34D399]', bg: 'bg-[#34D399]/10 border-[#34D399]/30' };
    if (score >= 50) return { stroke: '#FBBF24', text: 'text-[#FBBF24]', bg: 'bg-[#FBBF24]/10 border-[#FBBF24]/30' };
    return { stroke: '#F87171', text: 'text-[#F87171]', bg: 'bg-[#F87171]/10 border-[#F87171]/30' };
  };

  const colors = getScoreColor(animatedScore);
  const strokeDash = 283; // 2 * PI * r (r=45)
  const offset = strokeDash - (strokeDash * animatedScore) / 100;

  return (
    <Tilt strength={0.6} className="glass-panel rounded-2xl p-5 flex flex-col gap-4 overflow-hidden shrink-0">
      {/* Upper Score Card Row */}
      <div className="flex flex-col 2xl:flex-row items-stretch 2xl:items-center justify-between gap-4">
        {/* Left: Circular SVG Score Gauge with 72px Tabular Number */}
        <div className="flex items-center gap-4">
          <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
            <svg className="w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="rgba(255, 255, 255, 0.1)"
                strokeWidth="8"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke={colors.stroke}
                strokeWidth="8"
                strokeDasharray={strokeDash}
                strokeDashoffset={offset}
                strokeLinecap="round"
                className="transition-all duration-300 ease-out filter drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className={`text-4xl sm:text-5xl font-display font-bold tracking-tighter tabular-nums ${colors.text}`}>
                {animatedScore}
              </span>
              <span className="text-[11px] font-medium text-[#94A3B8]">Score</span>
            </div>
          </div>

          {/* Classification & Status Summary */}
          <div className="flex flex-col gap-1 text-left">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap border ${colors.bg}`}>
                {habitability.classification}
              </span>
              {habitability.totalScore >= 70 && appMode !== 'RESULT' && (
                <button
                  onClick={() => setAppMode('RESULT')}
                  className="bg-[#34D399] text-[#052e1f] font-semibold text-xs px-3 py-1 rounded-full whitespace-nowrap hover:bg-[#6EE7B7] transition-colors cursor-pointer"
                >
                  Claim Certificate
                </button>
              )}
            </div>

            <p className="text-base font-medium text-[#E2E8F0] leading-snug">
              {habitability.statusReadout}
            </p>

            {habitability.primaryWarning && (
              <p className="text-xs text-[#F87171] flex items-center gap-1.5 mt-0.5 font-medium">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                {habitability.primaryWarning}
              </p>
            )}
          </div>
        </div>

        {/* Right Quick Telemetry Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 2xl:grid-cols-2 gap-2 shrink-0 text-left text-sm w-full 2xl:w-auto">
          <div className="bg-white/[0.03] px-3 py-2 rounded-xl border border-white/[0.06] flex items-center gap-2.5">
            <Thermometer className="w-4 h-4 text-[#FBBF24]" />
            <div>
              <div className="text-[11px] text-[#94A3B8]">Surface Temp</div>
              <div className="text-white font-semibold tabular-nums">{habitability.surfaceTempCelsius}°C ({habitability.surfaceTempKelvin}K)</div>
            </div>
          </div>

          <div className="bg-white/[0.03] px-3 py-2 rounded-xl border border-white/[0.06] flex items-center gap-2.5">
            <Droplets className="w-4 h-4 text-[#3B82F6]" />
            <div>
              <div className="text-[11px] text-[#94A3B8]">Water State</div>
              <div className="text-white font-semibold tabular-nums capitalize">{habitability.waterState}</div>
            </div>
          </div>

          <div className="bg-white/[0.03] px-3 py-2 rounded-xl border border-white/[0.06] flex items-center gap-2.5">
            <Gauge className="w-4 h-4 text-[#22D3EE]" />
            <div>
              <div className="text-[11px] text-[#94A3B8]">Surface Gravity</div>
              <div className="text-white font-semibold tabular-nums">{habitability.derivedGravityG} g</div>
            </div>
          </div>

          <div className="bg-white/[0.03] px-3 py-2 rounded-xl border border-white/[0.06] flex items-center gap-2.5">
            <Compass className="w-4 h-4 text-[#60A5FA]" />
            <div>
              <div className="text-[11px] text-[#94A3B8]">Greenhouse +</div>
              <div className="text-white font-semibold tabular-nums">+{habitability.greenhouseWarmingK} K</div>
            </div>
          </div>
        </div>
      </div>

      {/* Transparent Science Formula Toggle Drawer */}
      <div className="border-t border-white/10 pt-3">
        <button
          onClick={() => setShowFormula(!showFormula)}
          className="w-full flex items-center justify-between text-xs text-[#94A3B8] hover:text-[#22D3EE] py-1 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-1.5 font-semibold">
            <Info className="w-4 h-4 text-[#22D3EE]" />
            {t.howItWorks}
          </span>
          <span className="flex items-center gap-1 text-xs text-[#22D3EE]">
            {showFormula ? 'Hide formula' : 'Show formula'}
            {showFormula ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {showFormula && (
          <div className="mt-3 bg-black/40 rounded-xl p-4 border border-white/10 text-xs flex flex-col gap-3 font-sans">
            <div className="text-[#22D3EE] bg-[#22D3EE]/10 p-2.5 rounded-lg border border-[#22D3EE]/20">
              Score = (Distance × 0.35) + (Breathability × 0.30) + (Pressure × 0.20) + (Gravity × 0.15)
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="bg-white/5 p-2.5 rounded-lg border border-white/5">
                <div className="font-semibold text-white mb-1 flex justify-between">
                  <span>Stellar Zone</span>
                  <span className="text-[#22D3EE]">{habitability.stellarDistanceScore}%</span>
                </div>
                <p className="text-[11px] text-[#94A3B8]">
                  Equilibrium temp evaluated against liquid water range (273K–373K).
                </p>
              </div>

              <div className="bg-white/5 p-2.5 rounded-lg border border-white/5">
                <div className="font-semibold text-white mb-1 flex justify-between">
                  <span>Breathability</span>
                  <span className="text-[#22D3EE]">{habitability.breathabilityScore}%</span>
                </div>
                <p className="text-[11px] text-[#94A3B8]">
                  Requires O₂ partial pressure (0.16–0.30 atm) and low CO₂/CH₄ toxicity.
                </p>
              </div>

              <div className="bg-white/5 p-2.5 rounded-lg border border-white/5">
                <div className="font-semibold text-white mb-1 flex justify-between">
                  <span>Pressure</span>
                  <span className="text-[#22D3EE]">{habitability.pressureScore}%</span>
                </div>
                <p className="text-[11px] text-[#94A3B8]">
                  Evaluates atmosphere retention and surface water phase stability.
                </p>
              </div>

              <div className="bg-white/5 p-2.5 rounded-lg border border-white/5">
                <div className="font-semibold text-white mb-1 flex justify-between">
                  <span>Gravity</span>
                  <span className="text-[#22D3EE]">{habitability.gravityScore}%</span>
                </div>
                <p className="text-[11px] text-[#94A3B8]">
                  Surface gravity derived from planet mass & radius (g = M/R²).
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Tilt>
  );
};
