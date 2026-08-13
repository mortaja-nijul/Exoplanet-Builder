/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Top Kiosk Header Bar
 * Museum Rule: Unmissable persistent Reset button, ADA accessibility toolbar, Language selector.
 */

import React from 'react';
import { useExhibitStore } from '../../store/useExhibitStore';
import { getTranslation } from '../../lib/i18n';
import { Language } from '../../types';
import { RotateCcw, Volume2, VolumeX, Eye, Type, Globe, Sparkles, Sun, Moon } from 'lucide-react';

export const TopHeader: React.FC = () => {
  const {
    resetExhibit,
    themeMode,
    toggleThemeMode,
    highContrast,
    toggleHighContrast,
    largeTextMode,
    toggleLargeText,
    language,
    setLanguage,
    ttsEnabled,
    toggleTTS,
    setAppMode,
  } = useExhibitStore();

  const t = getTranslation(language);

  return (
    <header className="w-full h-20 px-4 sm:px-8 flex items-center justify-between border-b border-white/10 bg-white/5 backdrop-blur-md z-50 shrink-0 select-none">
      {/* Brand Title */}
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="w-10 h-10 bg-[#5B3CFF] rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(91,60,255,0.4)] text-white">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tighter uppercase font-display text-white">
            {t.appTitle}
          </h1>
          <div className="text-[10px] font-mono text-[#9BA3B4] uppercase tracking-widest hidden sm:block">
            {t.wingSubtitle}
          </div>
        </div>
      </div>

      {/* Center Accessibility, Theme & Language Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Day / Night Theme Mode Switch Button */}
        <button
          onClick={toggleThemeMode}
          className={`h-11 px-3.5 sm:px-4 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-2 border transition-all cursor-pointer shadow-md ${
            themeMode === 'DAY'
              ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-[0_0_15px_rgba(251,191,36,0.4)]'
              : 'bg-[#1E1B4B] text-amber-300 border-[#4338CA]/60 shadow-[0_0_15px_rgba(99,102,241,0.3)]'
          }`}
          title={themeMode === 'DAY' ? t.nightMode : t.dayMode}
          aria-label={themeMode === 'DAY' ? t.nightMode : t.dayMode}
        >
          {themeMode === 'DAY' ? (
            <>
              <Sun className="w-4.5 h-4.5 text-amber-950 animate-spin-slow" />
              <span className="font-display font-extrabold">{t.dayMode}</span>
            </>
          ) : (
            <>
              <Moon className="w-4.5 h-4.5 text-amber-300" />
              <span className="font-display font-extrabold">{t.nightMode}</span>
            </>
          )}
        </button>

        {/* Language Selector (EN, ES, ZH) */}
        <div className="flex bg-white/5 rounded-full p-1 border border-white/10">
          {(['EN', 'ES', 'ZH'] as Language[]).map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              className={`px-3 sm:px-4 py-1 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                language === lang
                  ? 'bg-white/10 text-white shadow-[0_0_10px_rgba(255,255,255,0.2)]'
                  : 'text-[#9BA3B4] opacity-50 hover:opacity-100 hover:text-white'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        {/* High Contrast Mode Toggle */}
        <button
          onClick={toggleHighContrast}
          className={`h-10 px-3 sm:px-4 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 border transition-all cursor-pointer ${
            highContrast
              ? 'bg-[#00E5C7] text-black border-[#00E5C7]'
              : 'bg-white/5 border-white/10 text-[#9BA3B4] hover:text-white hover:bg-white/10'
          }`}
          title={t.highContrast}
          aria-label={t.highContrast}
        >
          <Eye className="w-4 h-4" />
          <span className="hidden lg:inline">{t.highContrast}</span>
        </button>

        {/* Large Text Mode Toggle */}
        <button
          onClick={toggleLargeText}
          className={`h-10 px-3 sm:px-4 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 border transition-all cursor-pointer ${
            largeTextMode
              ? 'bg-[#5B3CFF] text-white border-[#5B3CFF]'
              : 'bg-white/5 border-white/10 text-[#9BA3B4] hover:text-white hover:bg-white/10'
          }`}
          title={t.largeText}
          aria-label={t.largeText}
        >
          <Type className="w-4 h-4" />
          <span className="hidden lg:inline">{t.largeText}</span>
        </button>

        {/* Read Aloud / TTS Toggle */}
        <button
          onClick={toggleTTS}
          className={`h-10 px-3 sm:px-4 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 border transition-all cursor-pointer ${
            ttsEnabled
              ? 'bg-[#37F2A0] text-black border-[#37F2A0]'
              : 'bg-white/5 border-white/10 text-[#9BA3B4] hover:text-white hover:bg-white/10'
          }`}
          title={t.readAloud}
          aria-label={t.readAloud}
        >
          {ttsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          <span className="hidden lg:inline">{t.readAloud}</span>
        </button>

        {/* Discovery Gallery Button */}
        <button
          onClick={() => setAppMode('GALLERY')}
          className="h-10 px-3 sm:px-4 rounded-full bg-white/5 border border-white/10 text-[#9BA3B4] hover:text-white hover:bg-white/10 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
          title={t.viewGallery}
        >
          <Globe className="w-4 h-4 text-[#00E5C7]" />
          <span className="hidden xl:inline">{t.viewGallery}</span>
        </button>
      </div>

      {/* Persistent UNMISSABLE Instant Reset Button */}
      <button
        onClick={resetExhibit}
        className="h-12 px-4 sm:px-6 flex items-center gap-2 bg-[#FF4D4D]/20 border border-[#FF4D4D]/40 rounded-full text-[#FF4D4D] font-bold uppercase text-xs sm:text-sm hover:bg-[#FF4D4D]/30 transition-colors shadow-[0_0_15px_rgba(255,77,77,0.2)] cursor-pointer shrink-0"
        title={t.reset}
      >
        <RotateCcw className="w-4.5 h-4.5" />
        <span className="hidden sm:inline">{t.reset}</span>
      </button>
    </header>
  );
};

