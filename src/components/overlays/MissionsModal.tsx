/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Museum Curator Missions & Directives Modal
 */

import React from 'react';
import { useExhibitStore } from '../../store/useExhibitStore';
import { EXHIBIT_MISSIONS } from '../../lib/missions';
import { soundFx } from '../../lib/soundFx';
import {
  Trophy,
  X,
  CheckCircle2,
  Circle,
  Flame,
  ShieldAlert,
  Droplets,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export const MissionsModal: React.FC = () => {
  const { params, habitability, setAppMode } = useExhibitStore();

  const getBadgeIcon = (iconName: string) => {
    switch (iconName) {
      case 'Flame':
        return <Flame className="w-5 h-5 text-orange-400" />;
      case 'ShieldAlert':
        return <ShieldAlert className="w-5 h-5 text-red-400" />;
      case 'Droplets':
        return <Droplets className="w-5 h-5 text-cyan-400" />;
      case 'Sparkles':
      default:
        return <Sparkles className="w-5 h-5 text-amber-400" />;
    }
  };

  const completedCount = EXHIBIT_MISSIONS.filter((m) =>
    m.isCompleted(params, habitability)
  ).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-fade-in select-none">
      <div className="relative w-full max-w-3xl bg-[#0B0E17]/95 border-2 border-amber-500/50 rounded-3xl p-6 sm:p-8 flex flex-col shadow-[0_0_60px_rgba(245,158,11,0.25)] overflow-hidden">
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400">
              <Trophy className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-display uppercase tracking-tight text-white flex items-center gap-2">
                Exoplanet Architect Missions
              </h2>
              <p className="text-xs text-[#9BA3B4] font-mono">
                Curator Challenges ({completedCount} / {EXHIBIT_MISSIONS.length} Directives Unlocked)
              </p>
            </div>
          </div>

          <button
            onClick={() => setAppMode('ACTIVE')}
            className="p-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/15 text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Missions List */}
        <div className="py-6 space-y-4 flex-1 overflow-y-auto">
          {EXHIBIT_MISSIONS.map((mission) => {
            const isDone = mission.isCompleted(params, habitability);

            return (
              <div
                key={mission.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                  isDone
                    ? 'bg-[#37F2A0]/10 border-[#37F2A0]/50 shadow-[0_0_20px_rgba(55,242,160,0.15)]'
                    : 'bg-white/5 border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-2xl bg-black/40 border border-white/10 shrink-0 mt-0.5">
                    {getBadgeIcon(mission.badgeIcon)}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-white font-display">
                        {mission.title}
                      </h3>
                      {isDone && (
                        <span className="px-2 py-0.5 rounded-md bg-[#37F2A0]/20 border border-[#37F2A0]/40 text-[#37F2A0] text-[10px] font-mono font-bold uppercase">
                          ACCOMPLISHED
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#9BA3B4] leading-relaxed">
                      {mission.description}
                    </p>
                    <div className="text-[11px] font-mono text-[#00E5C7]">
                      Criteria: {mission.targetCriteria}
                    </div>
                  </div>
                </div>

                <div className="self-end sm:self-center shrink-0">
                  {isDone ? (
                    <div className="flex items-center gap-2 text-[#37F2A0] font-bold text-xs font-mono uppercase">
                      <CheckCircle2 className="w-5 h-5" />
                      <span>Unlocked</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        soundFx.playButtonClick();
                        setAppMode('ACTIVE');
                      }}
                      className="px-4 py-2 rounded-xl bg-white/10 border border-white/15 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Adjust Parameters</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4 shrink-0">
          <div className="text-xs text-[#9BA3B4] font-mono">
            Current World: <span className="text-white font-bold">{params.planetName}</span> (Score: {habitability.totalScore})
          </div>

          <button
            onClick={() => setAppMode('ACTIVE')}
            className="px-6 py-3 rounded-2xl bg-amber-500 text-black font-bold text-xs uppercase tracking-widest hover:scale-[0.98] transition-transform cursor-pointer shadow-[0_0_20px_rgba(245,158,11,0.3)]"
          >
            Return to Deck
          </button>
        </div>
      </div>
    </div>
  );
};
