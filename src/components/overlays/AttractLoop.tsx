/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Start screen
 * The live 3D planet stays visible on the left; the right side explains the
 * project in one line and offers two clear ways in.
 */

import React from 'react';
import { useExhibitStore } from '../../store/useExhibitStore';
import { getTranslation } from '../../lib/i18n';
import { Language } from '../../types';
import { ArrowRight, PlayCircle, Globe2, Activity, Trophy, Orbit } from 'lucide-react';

const LANGS: { code: Language; label: string }[] = [
  { code: 'EN', label: 'English' },
  { code: 'ES', label: 'Español' },
  { code: 'ZH', label: '中文' },
];

export const AttractLoop: React.FC = () => {
  const { setAppMode, language, setLanguage } = useExhibitStore();
  const t = getTranslation(language);

  const features = [
    { icon: <Globe2 className="w-5 h-5" />, title: t.feat1, sub: t.feat1Sub, color: '#22D3EE' },
    { icon: <Activity className="w-5 h-5" />, title: t.feat2, sub: t.feat2Sub, color: '#34D399' },
    { icon: <Trophy className="w-5 h-5" />, title: t.feat3, sub: t.feat3Sub, color: '#FBBF24' },
  ];

  return (
    <div className="absolute inset-0 z-[70] flex flex-col lg:flex-row select-none">
      {/* Left: let the live planet show through, softly framed */}
      <div className="hidden lg:block lg:w-[46%] h-full bg-gradient-to-r from-[#060B18]/30 via-transparent to-[#060B18]/70 pointer-events-none" />

      {/* Right: the introduction */}
      <section
        aria-labelledby="hero-title"
        className="flex-1 h-full overflow-y-auto bg-[#060B18]/95 lg:bg-gradient-to-r lg:from-[#060B18]/80 lg:to-[#060B18] backdrop-blur-sm flex flex-col"
      >
        <div className="flex items-center gap-3 px-6 sm:px-10 pt-6 lg:hidden">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#22D3EE] flex items-center justify-center text-white">
            <Orbit className="w-5 h-5" />
          </div>
          <span className="text-lg font-bold font-display text-white">Exoplanet Builder</span>
        </div>

        <div className="flex-1 flex flex-col justify-center gap-8 px-6 sm:px-10 xl:px-16 py-10 max-w-3xl animate-fade-up lg:pt-24">
          <div className="flex flex-col gap-4">
            <span className="inline-flex w-fit items-center gap-2 text-sm font-medium text-[#22D3EE] bg-[#22D3EE]/10 border border-[#22D3EE]/25 px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22D3EE]" />
              {t.heroEyebrow}
            </span>
            <h2
              id="hero-title"
              className="text-4xl sm:text-5xl xl:text-6xl font-bold font-display text-white leading-[1.05]"
            >
              {t.heroTitle}
            </h2>
            <p className="text-base sm:text-lg text-[#94A3B8] leading-relaxed max-w-xl">{t.heroSub}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setAppMode('ACTIVE')}
              className="h-14 px-7 rounded-2xl bg-[#22D3EE] text-[#04202A] font-semibold text-base flex items-center justify-center gap-2 hover:bg-[#67E8F9] transition-colors shadow-[0_10px_30px_-8px_rgba(34,211,238,0.6)] cursor-pointer"
            >
              {t.startBuilding}
              <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={() => setAppMode('ONBOARDING')}
              className="h-14 px-6 rounded-2xl border border-white/15 bg-white/[0.04] text-white font-medium text-base flex items-center justify-center gap-2 hover:bg-white/[0.08] transition-colors cursor-pointer"
            >
              <PlayCircle className="w-5 h-5 text-[#22D3EE]" />
              {t.takeTour}
            </button>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {features.map((f) => (
              <li key={f.title} className="glass-panel rounded-2xl p-4 flex flex-col gap-2">
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: `${f.color}1A`, color: f.color }}
                >
                  {f.icon}
                </span>
                <span className="text-sm font-semibold text-white">{f.title}</span>
                <span className="text-xs text-[#94A3B8] leading-relaxed">{f.sub}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="px-6 sm:px-10 pb-6 flex flex-wrap items-center justify-between gap-3 text-sm text-[#94A3B8]">
          <div role="group" aria-label={t.language} className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/10">
            {LANGS.map(({ code, label }) => (
              <button
                key={code}
                onClick={() => setLanguage(code)}
                aria-pressed={language === code}
                className={`px-3 h-8 rounded-lg transition-colors cursor-pointer ${
                  language === code ? 'bg-white/10 text-white' : 'hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="lg:hidden">{t.footerNote}</span>
        </div>
      </section>
    </div>
  );
};
