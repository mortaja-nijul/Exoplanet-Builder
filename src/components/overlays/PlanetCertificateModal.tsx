/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Official Discovery Certificate & Share Moment Modal
 */

import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { useExhibitStore } from '../../store/useExhibitStore';
import { getTranslation } from '../../lib/i18n';
import { Trophy, QrCode, BookmarkPlus, X, Edit2, Check, Sparkles } from 'lucide-react';

export const PlanetCertificateModal: React.FC = () => {
  const { params, habitability, updateParam, setAppMode, saveCurrentPlanetToGallery, language } = useExhibitStore();
  const t = getTranslation(language);
  const [isEditingName, setIsEditingName] = useState(false);
  const [planetName, setPlanetName] = useState(params.planetName);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Trigger Confetti Celebration on mount
  useEffect(() => {
    confetti({
      particleCount: 80,
      spread: 100,
      origin: { y: 0.6 },
      colors: ['#00E5C7', '#37F2A0', '#8C6BFF', '#FFFFFF'],
    });
  }, []);

  // Render QR Code Canvas Placeholder
  useEffect(() => {
    const canvas = qrCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 120, 120);

    ctx.fillStyle = '#05060A';
    // Draw stylized QR code pattern
    for (let r = 0; r < 12; r++) {
      for (let c = 0; c < 12; c++) {
        if ((r + c * 3) % 2 === 0 || (r === 0 || r === 11 || c === 0 || c === 11)) {
          ctx.fillRect(r * 10, c * 10, 8, 8);
        }
      }
    }
  }, []);

  const handleSaveName = () => {
    updateParam('planetName', planetName);
    setIsEditingName(false);
  };

  const handleSaveToGallery = () => {
    saveCurrentPlanetToGallery();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-lg overflow-y-auto">
      <div className="glass-panel w-full max-w-2xl rounded-3xl p-6 sm:p-8 flex flex-col gap-6 border-2 border-[#37F2A0] shadow-[0_0_60px_rgba(55,242,160,0.25)] relative my-auto">
        {/* Close Modal Button */}
        <button
          onClick={() => setAppMode('ACTIVE')}
          className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Certificate Header Banner */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="inline-flex items-center gap-2 bg-[#37F2A0]/15 text-[#37F2A0] border border-[#37F2A0]/30 px-3.5 py-1 rounded-full text-xs font-mono font-bold tracking-wider uppercase">
            <Trophy className="w-4 h-4" />
            {t.congratulations}
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-black text-white">
            {t.certificateTitle}
          </h2>
          <p className="text-xs text-[#9BA3B4] font-mono">
            Issued by the Science Museum AR/VR Universe Exhibit
          </p>
        </div>

        {/* Certificate Inner Frame */}
        <div className="bg-[#0B0E17]/90 rounded-2xl p-6 border border-white/10 flex flex-col gap-5 relative">
          {/* Planet Name Designation Section */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div>
              <div className="text-[11px] font-mono text-[#9BA3B4] uppercase">{t.planetName}</div>
              {isEditingName ? (
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="text"
                    value={planetName}
                    onChange={(e) => setPlanetName(e.target.value)}
                    className="bg-black/60 border border-[#00E5C7] rounded-lg px-3 py-1.5 text-lg font-bold text-white focus:outline-none"
                    autoFocus
                  />
                  <button
                    onClick={handleSaveName}
                    className="p-2 rounded-lg bg-[#00E5C7] text-black font-bold text-xs"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-2xl font-heading font-extrabold text-[#37F2A0]">
                    {params.planetName}
                  </span>
                  <button
                    onClick={() => setIsEditingName(true)}
                    className="text-[#9BA3B4] hover:text-white p-1"
                    title="Edit Name"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="text-right">
              <div className="text-[11px] font-mono text-[#9BA3B4] uppercase">{t.habitabilityScore}</div>
              <div className="text-3xl font-display font-black text-[#37F2A0]">
                {habitability.totalScore} / 100
              </div>
            </div>
          </div>

          {/* Key Physics Telemetry Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="bg-white/5 p-2.5 rounded-xl border border-white/5">
              <div className="text-[#9BA3B4] text-[10px]">Classification</div>
              <div className="text-white font-bold truncate">{habitability.classification}</div>
            </div>
            <div className="bg-white/5 p-2.5 rounded-xl border border-white/5">
              <div className="text-[#9BA3B4] text-[10px]">Star Distance</div>
              <div className="text-white font-bold">{params.distanceAu.toFixed(2)} AU</div>
            </div>
            <div className="bg-white/5 p-2.5 rounded-xl border border-white/5">
              <div className="text-[#9BA3B4] text-[10px]">Surface Temp</div>
              <div className="text-white font-bold">{habitability.surfaceTempCelsius}°C</div>
            </div>
            <div className="bg-white/5 p-2.5 rounded-xl border border-white/5">
              <div className="text-[#9BA3B4] text-[10px]">Surface Gravity</div>
              <div className="text-white font-bold">{habitability.derivedGravityG} g</div>
            </div>
          </div>

          {/* Bottom QR Code & Museum Verification */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-white/10">
            <div className="flex items-center gap-3">
              <canvas ref={qrCanvasRef} width={64} height={64} className="rounded-lg border border-white/20 shrink-0" />
              <div className="text-left text-xs">
                <div className="font-bold text-white flex items-center gap-1">
                  <QrCode className="w-3.5 h-3.5 text-[#00E5C7]" />
                  {t.shareQr}
                </div>
                <div className="text-[11px] text-[#9BA3B4]">
                  Scan at exhibit exit or share to save digital card
                </div>
              </div>
            </div>

            <div className="text-right text-[10px] text-[#9BA3B4] font-mono">
              <div>VERIFIED BY SCIENCE MUSEUM</div>
              <div>STATION ID: KIOSK-04-EXO</div>
            </div>
          </div>
        </div>

        {/* Modal Action Buttons (Min Touch Height 64px) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handleSaveToGallery}
            disabled={savedSuccess}
            className="min-h-[64px] rounded-2xl bg-[#8C6BFF] text-white font-bold text-base flex items-center justify-center gap-2 hover:bg-[#8C6BFF]/90 transition-colors shadow-[0_0_20px_rgba(140,107,255,0.3)] cursor-pointer disabled:opacity-80"
          >
            {savedSuccess ? (
              <>
                <Check className="w-5 h-5 text-[#37F2A0]" /> Saved to Museum Wall!
              </>
            ) : (
              <>
                <BookmarkPlus className="w-5 h-5" /> {t.saveToGallery}
              </>
            )}
          </button>

          <button
            onClick={() => setAppMode('ACTIVE')}
            className="min-h-[64px] rounded-2xl bg-[#00E5C7] text-black font-bold text-base flex items-center justify-center gap-2 hover:bg-[#00E5C7]/90 transition-colors shadow-[0_0_20px_rgba(0,229,199,0.3)] cursor-pointer"
          >
            <Sparkles className="w-5 h-5" /> Keep Sculpting Planet
          </button>
        </div>
      </div>
    </div>
  );
};
