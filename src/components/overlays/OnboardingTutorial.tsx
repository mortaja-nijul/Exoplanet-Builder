/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Quick tour
 * Three short steps with Back, Next and Skip. Arrow keys and Escape work too.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { useExhibitStore } from '../../store/useExhibitStore';
import { getTranslation } from '../../lib/i18n';
import { Sun, Wind, Trophy, ArrowRight, ArrowLeft, Check, X } from 'lucide-react';

export const OnboardingTutorial: React.FC = () => {
  const { setAppMode, language } = useExhibitStore();
  const t = getTranslation(language);
  const [step, setStep] = useState(0);

  const steps = [
    { icon: <Sun className="w-7 h-7" />, color: '#FBBF24' },
    { icon: <Wind className="w-7 h-7" />, color: '#22D3EE' },
    { icon: <Trophy className="w-7 h-7" />, color: '#34D399' },
  ].map((s, i) => ({ ...s, title: t.tutorialSteps[i].title, desc: t.tutorialSteps[i].desc }));

  const last = step === steps.length - 1;
  const finish = useCallback(() => setAppMode('ACTIVE'), [setAppMode]);
  const next = useCallback(() => (last ? finish() : setStep((s) => s + 1)), [last, finish]);
  const back = useCallback(() => setStep((s) => Math.max(0, s - 1)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') back();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finish, next, back]);

  const current = steps[step];

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#060B18]/75 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        className="w-full max-w-md rounded-3xl bg-[#0F1930] border border-white/10 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] overflow-hidden animate-fade-up"
      >
        {/* Progress bar */}
        <div className="h-1 bg-white/10">
          <div
            className="h-full bg-[#22D3EE] transition-all duration-300"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          />
        </div>

        <div className="p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#94A3B8]">
              {t.stepOf.replace('{n}', String(step + 1)).replace('{total}', String(steps.length))}
            </span>
            <button
              onClick={finish}
              aria-label={t.skipTutorial}
              className="w-9 h-9 -mr-2 rounded-full flex items-center justify-center text-[#94A3B8] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div key={step} className="flex flex-col gap-4 animate-fade-up">
            <span
              className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ background: `${current.color}1A`, color: current.color, border: `1px solid ${current.color}40` }}
            >
              {current.icon}
            </span>
            <h2 id="tour-title" className="text-2xl font-bold font-display text-white leading-tight">
              {current.title}
            </h2>
            <p className="text-base text-[#94A3B8] leading-relaxed">{current.desc}</p>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            {step > 0 ? (
              <button
                onClick={back}
                className="h-12 px-4 rounded-xl text-[#E2E8F0] hover:bg-white/5 font-medium flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                {t.back}
              </button>
            ) : (
              <button
                onClick={finish}
                className="h-12 px-4 rounded-xl text-[#94A3B8] hover:text-white hover:bg-white/5 font-medium transition-colors cursor-pointer"
              >
                {t.skipTutorial}
              </button>
            )}

            <button
              onClick={next}
              autoFocus
              className="h-12 px-6 rounded-xl bg-[#22D3EE] text-[#04202A] font-semibold flex items-center gap-2 hover:bg-[#67E8F9] transition-colors cursor-pointer"
            >
              {last ? t.startBuilding : t.next}
              {last ? <Check className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
