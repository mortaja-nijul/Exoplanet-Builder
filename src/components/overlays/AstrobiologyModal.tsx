/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Astrobiology Bio-Probe
 */

import React, { useState, useEffect } from 'react';
import { useExhibitStore } from '../../store/useExhibitStore';
import { AstrobiologyReport } from '../../types';
import { soundFx } from '../../lib/soundFx';
import {
  Dna,
  Sparkles,
  X,
  Radio,
  Cpu,
  AlertCircle,
  CheckCircle2,
  Bug,
  Compass,
  RefreshCw,
  Zap,
} from 'lucide-react';

export const AstrobiologyModal: React.FC = () => {
  const { params, habitability, setAppMode, language } = useExhibitStore();
  const [loading, setLoading] = useState<boolean>(true);
  const [report, setReport] = useState<AstrobiologyReport | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchAstrobiologyReport = async () => {
    setLoading(true);
    setErrorMsg(null);
    soundFx.playKnobTick(880);

    try {
      const res = await fetch('/api/astrobiology', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ params, habitability }),
      });

      const text = await res.text();
      let json: { success?: boolean; data?: AstrobiologyReport; error?: string } | null = null;
      try {
        json = JSON.parse(text);
      } catch {
        json = null;
      }
      if (!json) {
        throw new Error(
          res.status === 404
            ? "The Bio-Probe can't reach its server from this page. Open the live site to scan your planet."
            : 'The Bio-Probe could not finish the scan. Please try again in a moment.'
        );
      }
      if (json.success && json.data) {
        setReport(json.data);
        soundFx.playCelebration();
      } else {
        throw new Error(json.error || 'Failed to scan biogenic activity.');
      }
    } catch (err: unknown) {
      console.error('Astrobiology probe error:', err);
      setErrorMsg(
        err instanceof TypeError
          ? 'The Bio-Probe is offline. Check your internet connection and try again.'
          : (err as Error).message || 'The Bio-Probe could not finish the scan. Please try again in a moment.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAstrobiologyReport();
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 overflow-y-auto bg-[#060B18]/80 backdrop-blur-md animate-fade-in select-none">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-[#0C1426]/95 border-2 border-[#2563EB]/50 rounded-3xl p-6 sm:p-8 flex flex-col shadow-[0_0_60px_rgba(37,99,235,0.3)] overflow-hidden">
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-[#2563EB]/20 border border-[#2563EB]/40 text-[#22D3EE]">
              <Dna className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-display tracking-tight text-white flex items-center gap-2">
                Bio-Probe Scanner
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Exoplanet Biosignature & Speculative Alien Taxonomy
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

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto py-6 space-y-6">
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-center space-y-6">
              <div className="relative w-28 h-28 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-4 border-[#2563EB]/20 animate-ping"></div>
                <div className="absolute inset-0 rounded-full border-4 border-t-[#22D3EE] border-r-[#2563EB] border-b-transparent border-l-transparent animate-spin"></div>
                <Cpu className="w-10 h-10 text-[#22D3EE]" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white">
                  Scanning Atmospheric Biosignatures...
                </h3>
                <p className="text-xs text-[#94A3B8] max-w-md mx-auto">
                  Analyzing atmospheric gas balances, UV radiance, surface pressure, and potential metabolic pathways.
                </p>
              </div>
            </div>
          ) : errorMsg ? (
            <div className="p-6 rounded-2xl bg-red-950/30 border border-red-500/40 text-center space-y-4">
              <AlertCircle className="w-10 h-10 text-red-400 mx-auto" />
              <p className="text-sm text-red-200">{errorMsg}</p>
              <button
                onClick={fetchAstrobiologyReport}
                className="px-6 py-2.5 rounded-xl bg-red-500/20 border border-red-500/50 text-white font-bold text-xs hover:bg-red-500/30 transition-all cursor-pointer"
              >
                Retry Scanner
              </button>
            </div>
          ) : report ? (
            <div className="space-y-6">
              {/* Primary Assessment Banner */}
              <div
                className={`p-5 rounded-2xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                  report.hasLife
                    ? 'bg-[#34D399]/10 border-[#34D399]/40 text-[#34D399]'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                }`}
              >
                <div className="flex items-center gap-3">
                  {report.hasLife ? (
                    <CheckCircle2 className="w-8 h-8 shrink-0 text-[#34D399]" />
                  ) : (
                    <AlertCircle className="w-8 h-8 shrink-0 text-amber-400" />
                  )}
                  <div>
                    <span className="text-xs font-bold opacity-80">
                      Biosignature Verdict
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                      {report.lifeType}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end md:self-auto">
                  <div className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs text-white flex items-center gap-1.5">
                    <Radio className="w-4 h-4 text-[#22D3EE]" />
                    <span>SETI: {report.setiSignalPotential}</span>
                  </div>
                </div>
              </div>

              {/* Ecosystem Overview */}
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <h4 className="text-xs font-bold text-[#94A3B8] flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#2563EB]" />
                  Ecosystem & Survival Mechanics
                </h4>
                <p className="text-sm text-[#E2E8F0] leading-relaxed">
                  {report.ecosystemDescription}
                </p>
              </div>

              {/* Biosignature Gas Fingerprints */}
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                <h4 className="text-xs font-bold text-[#94A3B8] flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#22D3EE]" />
                  Detected Biogenic Atmospheric Fingerprints
                </h4>
                <div className="flex flex-wrap gap-2">
                  {report.biosignatureGases.map((gas, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 rounded-xl bg-[#22D3EE]/15 border border-[#22D3EE]/30 text-[#22D3EE] text-xs font-bold"
                    >
                      {gas}
                    </span>
                  ))}
                </div>
              </div>

              {/* Speculative Alien Taxonomy Cards */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-[#94A3B8] flex items-center gap-2">
                  <Bug className="w-4 h-4 text-[#FBBF24]" />
                  Speculative Extraterrestrial Taxonomy ({report.alienTaxonomy.length} Species)
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {report.alienTaxonomy.map((spec, idx) => (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-[#2563EB]/50 transition-all space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <h5 className="text-base font-bold text-white flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-[#34D399]" />
                          {spec.speciesName}
                        </h5>
                        <span className="text-[10px] px-2 py-0.5 rounded-lg bg-[#2563EB]/20 border border-[#2563EB]/40 text-[#2563EB]">
                          Class {idx + 1}
                        </span>
                      </div>

                      <div className="space-y-1.5 text-xs text-[#94A3B8]">
                        <div>
                          <strong className="text-white font-sans">Habitat:</strong> {spec.habitat}
                        </div>
                        <div>
                          <strong className="text-white font-sans">Metabolism:</strong> {spec.metabolism}
                        </div>
                        <div>
                          <strong className="text-white font-sans">Adaptation:</strong> {spec.adaptation}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4 shrink-0">
          <button
            onClick={fetchAstrobiologyReport}
            disabled={loading}
            className="px-5 py-3 rounded-2xl bg-white/5 border border-white/15 text-white font-bold text-xs hover:bg-white/10 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Rescan Planetary Spectrum</span>
          </button>

          <button
            onClick={() => setAppMode('ACTIVE')}
            className="px-6 py-3 rounded-2xl bg-[#34D399] text-black font-bold text-xs hover:scale-[0.98] transition-transform cursor-pointer shadow-[0_0_20px_rgba(52,211,153,0.3)]"
          >
            Return to Deck
          </button>
        </div>
      </div>
    </div>
  );
};
