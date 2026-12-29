/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Habitability Score Gauge & Science Formula Drawer
 */

import React, { useState, useEffect } from 'react';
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
    if (score >= 75) return { stroke: '#37F2A0', text: 'text-[#37F2A0]', bg: 'bg-[#37F2A0]/10 border-[#37F2A0]/30' };
    if (score >= 50) return { stroke: '#FF9C3E', text: 'text-[#FF9C3E]', bg: 'bg-[#FF9C3E]/10 border-[#FF9C3E]/30' };
    return { stroke: '#FF4D4D', text: 'text-[#FF4D4D]', bg: 'bg-[#FF4D4D]/10 border-[#FF4D4D]/30' };
  };

  const colors = getScoreColor(animatedScore);
  const strokeDash = 283; // 2 * PI * r (r=45)
  const offset = strokeDash - (strokeDash * animatedScore) / 100;

  return (
    <div className="glass-panel rounded-2xl p-5 flex flex-col gap-4 relative overflow-hidden shrink-0">
      {/* Upper Score Card Row */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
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
                className="transition-all duration-300 ease-out filter drop-shadow-[0_0_8px_rgba(55,242,160,0.5)]"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className={`text-4xl sm:text-5xl font-display font-bold tracking-tighter tabular-nums ${colors.text}`}>
                {animatedScore}
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#9BA3B4]">Score</span>
            </div>
          </div>

          {/* Classification & Status Summary */}
          <div className="flex flex-col gap-1 text-left">
            <div className="flex items-center gap-2">
              <span className={`text-xs font-mono font-bold uppercase px-2 py-0.5 rounded border ${colors.bg}`}>
                {habitability.classification}
              </span>
              {habitability.totalScore >= 70 && appMode !== 'RESULT' && (
                <button
                  onClick={() => setAppMode('RESULT')}
                  className="bg-[#37F2A0] text-black font-bold text-xs px-2.5 py-1 rounded-lg animate-pulse hover:bg-[#37F2A0]/90 transition-all cursor-pointer"
                >
                  Claim Certificate
                </button>
              )}
            </div>

            <p className="text-base font-semibold text-[#F4F6FB] leading-snug">
              {habitability.statusReadout}
            </p>

            {habitability.primaryWarning && (
              <p className="text-xs text-[#FF4D4D] flex items-center gap-1.5 mt-0.5 font-medium">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                {habitability.primaryWarning}
              </p>
            )}
          </div>
        </div>

        {/* Right Quick Telemetry Chips */}
        <div className="grid grid-cols-2 gap-2 shrink-0 text-left font-mono text-xs w-full sm:w-auto">
          <div className="bg-black/30 p-2 rounded-xl border border-white/5 flex items-center gap-2">
            <Thermometer className="w-4 h-4 text-[#FF9C3E]" />
            <div>
              <div className="text-[10px] text-[#9BA3B4]">Surface Temp</div>
              <div className="text-white font-bold">{habitability.surfaceTempCelsius}°C ({habitability.surfaceTempKelvin}K)</div>
            </div>
          </div>

          <div className="bg-black/30 p-2 rounded-xl border border-white/5 flex items-center gap-2">
            <Droplets className="w-4 h-4 text-[#3B82F6]" />
            <div>
              <div className="text-[10px] text-[#9BA3B4]">Water State</div>
              <div className="text-white font-bold capitalize">{habitability.waterState}</div>
            </div>
          </div>

          <div className="bg-black/30 p-2 rounded-xl border border-white/5 flex items-center gap-2">
            <Gauge className="w-4 h-4 text-[#00E5C7]" />
            <div>
              <div className="text-[10px] text-[#9BA3B4]">Surface Gravity</div>
              <div className="text-white font-bold">{habitability.derivedGravityG} g</div>
            </div>
          </div>

          <div className="bg-black/30 p-2 rounded-xl border border-white/5 flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#8C6BFF]" />
            <div>
              <div className="text-[10px] text-[#9BA3B4]">Greenhouse +</div>
              <div className="text-white font-bold">+{habitability.greenhouseWarmingK} K</div>
            </div>
          </div>
        </div>
      </div>

      {/* Transparent Science Formula Toggle Drawer */}
      <div className="border-t border-white/10 pt-3">
        <button
          onClick={() => setShowFormula(!showFormula)}
          className="w-full flex items-center justify-between text-xs text-[#9BA3B4] hover:text-[#00E5C7] py-1 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-1.5 font-semibold">
            <Info className="w-4 h-4 text-[#00E5C7]" />
            {t.howItWorks} (Museum Science Model)
          </span>
          <span className="flex items-center gap-1 font-mono text-[11px] text-[#00E5C7]">
            {showFormula ? 'Hide Formula' : 'Show Formula'}
            {showFormula ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {showFormula && (
          <div className="mt-3 bg-black/40 rounded-xl p-4 border border-white/10 text-xs flex flex-col gap-3 font-sans">
            <div className="font-mono text-[#00E5C7] bg-[#00E5C7]/10 p-2.5 rounded-lg border border-[#00E5C7]/20">
              Score = (Distance × 0.35) + (Breathability × 0.30) + (Pressure × 0.20) + (Gravity × 0.15)
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="bg-white/5 p-2.5 rounded-lg border border-white/5">
                <div className="font-semibold text-white mb-1 flex justify-between">
                  <span>Stellar Zone</span>
                  <span className="text-[#00E5C7] font-mono">{habitability.stellarDistanceScore}%</span>
                </div>
                <p className="text-[11px] text-[#9BA3B4]">
                  Equilibrium temp evaluated against liquid water range (273K–373K).
                </p>
              </div>

              <div className="bg-white/5 p-2.5 rounded-lg border border-white/5">
                <div className="font-semibold text-white mb-1 flex justify-between">
                  <span>Breathability</span>
                  <span className="text-[#00E5C7] font-mono">{habitability.breathabilityScore}%</span>
                </div>
                <p className="text-[11px] text-[#9BA3B4]">
                  Requires O₂ partial pressure (0.16–0.30 atm) and low CO₂/CH₄ toxicity.
                </p>
              </div>

              <div className="bg-white/5 p-2.5 rounded-lg border border-white/5">
                <div className="font-semibold text-white mb-1 flex justify-between">
                  <span>Pressure</span>
                  <span className="text-[#00E5C7] font-mono">{habitability.pressureScore}%</span>
                </div>
                <p className="text-[11px] text-[#9BA3B4]">
                  Evaluates atmosphere retention and surface water phase stability.
                </p>
              </div>

              <div className="bg-white/5 p-2.5 rounded-lg border border-white/5">
                <div className="font-semibold text-white mb-1 flex justify-between">
                  <span>Gravity</span>
                  <span className="text-[#00E5C7] font-mono">{habitability.gravityScore}%</span>
                </div>
                <p className="text-[11px] text-[#9BA3B4]">
                  Surface gravity derived from planet mass & radius (g = M/R²).
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
