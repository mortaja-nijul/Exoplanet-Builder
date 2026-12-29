/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - SETI Interstellar Radio Tuner & Spectral Oscilloscope
 */

import React, { useState, useEffect, useRef } from 'react';
import { useExhibitStore } from '../../store/useExhibitStore';
import { soundFx } from '../../lib/soundFx';
import { Radio, Volume2, VolumeX, X, Disc, Wifi, Sparkles, Activity } from 'lucide-react';

export const SetiRadioModal: React.FC = () => {
  const { params, habitability, setAppMode } = useExhibitStore();
  const [frequencyMhz, setFrequencyMhz] = useState<number>(1420.4); // 1.420 GHz Water Hole
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Signal strength peaks near 1420.4 MHz (Hydrogen Line) or 1666 MHz (OH Line)
  const isTargetFreq = Math.abs(frequencyMhz - 1420.4) < 15 || Math.abs(frequencyMhz - 1666.0) < 15;
  const signalPotential = habitability.totalScore / 100;
  const currentSignalStrength = isTargetFreq ? Math.min(1.0, 0.3 + signalPotential * 0.7) : 0.08;

  // Oscilloscope Animation Frame
  useEffect(() => {
    let animationFrameId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let phase = 0;

    const renderOscilloscope = () => {
      ctx.fillStyle = 'rgba(6, 11, 24, 0.25)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw grid lines
      ctx.strokeStyle = 'rgba(34,211,238, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Draw Waveform
      ctx.beginPath();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = currentSignalStrength > 0.6 ? '#34D399' : currentSignalStrength > 0.2 ? '#22D3EE' : '#2563EB';

      const sliceWidth = canvas.width / 100;
      let x = 0;

      for (let i = 0; i < 100; i++) {
        const freqMult = isTargetFreq ? 0.08 : 0.2;
        const noise = (Math.random() - 0.5) * (1 - currentSignalStrength) * 35;
        const wave = Math.sin(i * freqMult + phase) * (currentSignalStrength * 40);
        const y = canvas.height / 2 + wave + noise;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
        x += sliceWidth;
      }

      ctx.stroke();

      phase += 0.15;
      animationFrameId = requestAnimationFrame(renderOscilloscope);
    };

    renderOscilloscope();

    return () => cancelAnimationFrame(animationFrameId);
  }, [currentSignalStrength, isTargetFreq]);

  const handleTuneChange = (val: number) => {
    setFrequencyMhz(val);
    if (isPlaying) {
      soundFx.playSetiTone(val, currentSignalStrength);
    }
  };

  const toggleRadioAudio = () => {
    const nextState = !isPlaying;
    setIsPlaying(nextState);
    if (nextState) {
      soundFx.playSetiTone(frequencyMhz, currentSignalStrength);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-fade-in select-none">
      <div className="relative w-full max-w-3xl bg-[#0C1426]/95 border-2 border-[#22D3EE]/50 rounded-3xl p-6 sm:p-8 flex flex-col shadow-[0_0_60px_rgba(34,211,238,0.3)] overflow-hidden">
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-[#22D3EE]/20 border border-[#22D3EE]/40 text-[#22D3EE]">
              <Radio className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-display uppercase tracking-tight text-white flex items-center gap-2">
                SETI Interstellar Radio Receiver
              </h2>
              <p className="text-xs text-[#94A3B8] font-mono">
                1.420 GHz Hydrogen & Water Hole Band Spectral Tuner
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

        {/* Content Body */}
        <div className="py-6 space-y-6 flex-1 overflow-y-auto">
          {/* Spectral Oscilloscope Canvas */}
          <div className="relative w-full h-48 bg-[#060B18] rounded-2xl border border-white/15 overflow-hidden flex items-center justify-center">
            <canvas ref={canvasRef} width={600} height={192} className="w-full h-full object-cover" />

            <div className="absolute top-3 left-3 px-3 py-1 rounded-lg bg-black/60 border border-white/10 text-[10px] font-mono text-[#22D3EE] flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 animate-pulse" />
              <span>RF FREQ: {frequencyMhz.toFixed(1)} MHz</span>
            </div>

            <div className="absolute top-3 right-3 px-3 py-1 rounded-lg bg-black/60 border border-white/10 text-[10px] font-mono text-white flex items-center gap-2">
              <span className={currentSignalStrength > 0.5 ? 'text-[#34D399]' : 'text-[#94A3B8]'}>
                SIG: {(currentSignalStrength * 100).toFixed(0)}%
              </span>
            </div>
          </div>

          {/* Tuner Slider Control */}
          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-2">
                <Disc className="w-4 h-4 text-[#22D3EE]" />
                Frequency Tuner Dial (MHz)
              </label>
              <span className="text-[#22D3EE] font-mono text-lg font-bold">
                {frequencyMhz.toFixed(1)} MHz
              </span>
            </div>

            <input
              type="range"
              min={1000}
              max={2500}
              step={0.5}
              value={frequencyMhz}
              onChange={(e) => handleTuneChange(parseFloat(e.target.value))}
              className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#22D3EE]"
            />

            <div className="flex justify-between text-[10px] font-mono text-[#94A3B8]">
              <span>1000 MHz</span>
              <button
                onClick={() => handleTuneChange(1420.4)}
                className="px-2 py-0.5 rounded bg-[#22D3EE]/20 border border-[#22D3EE]/40 text-[#22D3EE] font-bold hover:bg-[#22D3EE]/30 transition-all cursor-pointer"
              >
                1420.4 MHz (Water Hole)
              </button>
              <span>2500 MHz</span>
            </div>
          </div>

          {/* Signal Interpretation Report */}
          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#94A3B8] flex items-center gap-2">
              <Wifi className="w-4 h-4 text-[#2563EB]" />
              Telemetry Signal Analysis
            </h4>

            {isTargetFreq ? (
              <div className="space-y-2 text-sm text-[#E2E8F0]">
                <div className="flex items-center gap-2 text-[#34D399] font-bold">
                  <Sparkles className="w-4 h-4" />
                  <span>Narrow-band Coherent Carrier Spike Detected at {frequencyMhz} MHz!</span>
                </div>
                <p className="text-xs text-[#94A3B8] leading-relaxed">
                  Atmospheric transparency at {params.atmospherePressureAtm} atm enables low-loss electromagnetic transmission. Candidate radio telemetry pulses exhibit non-random mathematical harmonic modulation.
                </p>
              </div>
            ) : (
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                Background cosmic microwave noise detected. Tune the frequency dial near 1420.4 MHz (the neutral hydrogen frequency) to lock onto coherent interstellar broadcasts.
              </p>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4 shrink-0">
          <button
            onClick={toggleRadioAudio}
            className={`px-5 py-3 rounded-2xl border font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
              isPlaying
                ? 'bg-[#22D3EE] text-black border-[#22D3EE] shadow-[0_0_15px_rgba(34,211,238,0.4)]'
                : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
            }`}
          >
            {isPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{isPlaying ? 'Mute Radio Receiver' : 'Listen to Transmission'}</span>
          </button>

          <button
            onClick={() => setAppMode('ACTIVE')}
            className="px-6 py-3 rounded-2xl bg-[#2563EB] text-white font-bold text-xs uppercase tracking-widest hover:scale-[0.98] transition-transform cursor-pointer shadow-[0_0_20px_rgba(37,99,235,0.3)]"
          >
            Return to Deck
          </button>
        </div>
      </div>
    </div>
  );
};
