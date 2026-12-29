/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Onboarding Tutorial Modal
 * Museum Constraint: Max ~15 words per card, large touch targets, skippable.
 */

import React, { useState } from 'react';
import { useExhibitStore } from '../../store/useExhibitStore';
import { getTranslation } from '../../lib/i18n';
import { Sun, Wind, Trophy, ArrowRight, Check } from 'lucide-react';

export const OnboardingTutorial: React.FC = () => {
  const { setAppMode, language } = useExhibitStore();
  const t = getTranslation(language);
  const [step, setStep] = useState(0);

  const steps = [
    {
      icon: <Sun className="w-12 h-12 text-[#FBBF24]" />,
      title: t.tutorialSteps[0].title,
      desc: t.tutorialSteps[0].desc,
    },
    {
      icon: <Wind className="w-12 h-12 text-[#22D3EE]" />,
      title: t.tutorialSteps[1].title,
      desc: t.tutorialSteps[1].desc,
    },
    {
      icon: <Trophy className="w-12 h-12 text-[#34D399]" />,
      title: t.tutorialSteps[2].title,
      desc: t.tutorialSteps[2].desc,
    },
  ];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      setAppMode('ACTIVE');
    }
  };

  const handleSkip = () => {
    setAppMode('ACTIVE');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="glass-panel w-full max-w-lg rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center gap-6 border border-[#22D3EE]/30 shadow-[0_0_50px_rgba(34,211,238,0.2)] relative">
        {/* Step Indicator Dots */}
        <div className="flex items-center gap-2">
          {steps.map((_, idx) => (
            <div
              key={idx}
              className={`h-2.5 rounded-full transition-all ${
                idx === step ? 'w-8 bg-[#22D3EE]' : 'w-2.5 bg-white/20'
              }`}
            />
          ))}
        </div>

        {/* Step Content */}
        <div className="my-2 p-4 rounded-2xl bg-[#22D3EE]/10 border border-[#22D3EE]/20 flex items-center justify-center">
          {steps[step].icon}
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-heading font-bold text-white">
            {steps[step].title}
          </h2>
          <p className="text-base text-[#94A3B8] font-medium leading-relaxed max-w-sm">
            {steps[step].desc}
          </p>
        </div>

        {/* Action Buttons with Minimum 64px Touch Height */}
        <div className="w-full grid grid-cols-2 gap-3 pt-2">
          <button
            onClick={handleSkip}
            className="min-h-[64px] rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-[#94A3B8] font-semibold text-base transition-colors cursor-pointer"
          >
            {t.skipTutorial}
          </button>

          <button
            onClick={handleNext}
            className="min-h-[64px] rounded-2xl bg-[#22D3EE] text-black font-bold text-base flex items-center justify-center gap-2 hover:bg-[#22D3EE]/90 transition-colors shadow-[0_0_20px_rgba(34,211,238,0.4)] cursor-pointer"
          >
            {step === steps.length - 1 ? (
              <>
                {t.startBuilding} <Check className="w-5 h-5" />
              </>
            ) : (
              <>
                Next <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
