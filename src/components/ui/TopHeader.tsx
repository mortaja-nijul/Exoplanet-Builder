/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Top header bar
 * Keeps the two actions people need most (Gallery, Reset) in view and groups
 * theme, language and accessibility options in one Settings menu.
 */

import React, { useEffect, useRef, useState } from 'react';
import { useExhibitStore } from '../../store/useExhibitStore';
import { getTranslation } from '../../lib/i18n';
import { Language } from '../../types';
import {
  RotateCcw,
  Volume2,
  Eye,
  Type,
  Images,
  Sun,
  Moon,
  Settings2,
  Check,
  Orbit,
} from 'lucide-react';

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'EN', label: 'English' },
  { code: 'ES', label: 'Español' },
  { code: 'ZH', label: '中文' },
];

const ToggleRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}> = ({ icon, label, active, onClick }) => (
  <button
    role="menuitemcheckbox"
    aria-checked={active}
    onClick={onClick}
    className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm text-[#E2E8F0] hover:bg-white/5 transition-colors cursor-pointer"
  >
    <span className="flex items-center gap-2.5">
      <span className="text-[#94A3B8]">{icon}</span>
      {label}
    </span>
    <span
      className={`relative w-9 h-5 rounded-full transition-colors ${
        active ? 'bg-[#22D3EE]' : 'bg-white/15'
      }`}
    >
      <span
        className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${
          active ? 'left-[18px]' : 'left-0.5'
        }`}
      />
    </span>
  </button>
);

const SectionLabel: React.FC<{ children: React.ReactNode; divider?: boolean }> = ({ children, divider }) => (
  <div
    className={`px-3 pt-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] ${
      divider ? 'border-t border-white/[0.08] mt-1' : ''
    }`}
  >
    {children}
  </div>
);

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
    savedGallery,
  } = useExhibitStore();

  const t = getTranslation(language);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the settings menu on outside click or Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('pointerdown', onPointer);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <header className="w-full h-16 px-4 sm:px-6 flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#060B18]/70 backdrop-blur-md z-50 shrink-0">
      {/* Brand */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#22D3EE] flex items-center justify-center text-white shadow-[0_0_18px_rgba(34,211,238,0.35)] shrink-0">
          <Orbit className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-bold font-display text-white leading-tight truncate">
            Exoplanet Builder
          </h1>
          <div className="text-[11px] text-[#94A3B8] hidden md:block truncate">{t.attractSub}</div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => setAppMode('GALLERY')}
          className="h-10 px-3 sm:px-4 rounded-xl bg-white/5 border border-white/10 text-[#E2E8F0] hover:bg-white/10 text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer"
          aria-label={t.viewGallery}
        >
          <Images className="w-4 h-4 text-[#22D3EE]" />
          <span className="hidden md:inline">{t.viewGallery}</span>
          {savedGallery.length > 0 && (
            <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#22D3EE]/15 text-[#22D3EE] text-[11px] font-semibold flex items-center justify-center tabular-nums">
              {savedGallery.length}
            </span>
          )}
        </button>

        {/* Settings menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label={t.settings}
            className={`h-10 px-3 sm:px-4 rounded-xl border text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer ${
              menuOpen
                ? 'bg-[#22D3EE]/10 border-[#22D3EE]/50 text-white'
                : 'bg-white/5 border-white/10 text-[#E2E8F0] hover:bg-white/10'
            }`}
          >
            <Settings2 className="w-4 h-4" />
            <span className="hidden md:inline">{t.settings}</span>
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-12 w-72 p-2 rounded-2xl bg-[#0F1930] border border-white/10 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.8)] animate-fade-up z-[60]"
            >
              <SectionLabel>{t.appearance}</SectionLabel>
              <div className="grid grid-cols-2 gap-1.5 px-1 pb-2">
                {(['NIGHT', 'DAY'] as const).map((mode) => {
                  const active = themeMode === mode;
                  return (
                    <button
                      key={mode}
                      role="menuitemradio"
                      aria-checked={active}
                      onClick={() => !active && toggleThemeMode()}
                      className={`h-10 rounded-lg text-sm flex items-center justify-center gap-2 border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#22D3EE]/10 border-[#22D3EE]/50 text-white'
                          : 'border-white/10 text-[#94A3B8] hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {mode === 'NIGHT' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                      {mode === 'NIGHT' ? t.nightMode : t.dayMode}
                    </button>
                  );
                })}
              </div>

              <SectionLabel>{t.language}</SectionLabel>
              <div className="px-1 pb-2 flex flex-col">
                {LANGUAGES.map(({ code, label }) => (
                  <button
                    key={code}
                    role="menuitemradio"
                    aria-checked={language === code}
                    onClick={() => setLanguage(code)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-[#E2E8F0] hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    {label}
                    {language === code && <Check className="w-4 h-4 text-[#22D3EE]" />}
                  </button>
                ))}
              </div>

              <SectionLabel divider>{t.accessibility}</SectionLabel>
              <div className="px-1 pb-1">
                <ToggleRow icon={<Eye className="w-4 h-4" />} label={t.highContrast} active={highContrast} onClick={toggleHighContrast} />
                <ToggleRow icon={<Type className="w-4 h-4" />} label={t.largeText} active={largeTextMode} onClick={toggleLargeText} />
                <ToggleRow icon={<Volume2 className="w-4 h-4" />} label={t.readAloud} active={ttsEnabled} onClick={toggleTTS} />
              </div>
            </div>
          )}
        </div>

        <button
          onClick={resetExhibit}
          className="h-10 px-3 sm:px-4 flex items-center gap-2 rounded-xl border border-[#F87171]/35 bg-[#F87171]/10 text-[#FCA5A5] text-sm font-medium hover:bg-[#F87171]/20 transition-colors cursor-pointer"
          aria-label={t.reset}
        >
          <RotateCcw className="w-4 h-4" />
          <span className="hidden sm:inline">{t.reset}</span>
        </button>
      </div>
    </header>
  );
};
