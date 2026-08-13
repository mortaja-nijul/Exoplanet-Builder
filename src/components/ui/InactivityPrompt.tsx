/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Auto-Reset Inactivity Nudge & Timer (30s / 45s)
 */

import React, { useEffect, useState } from 'react';
import { useExhibitStore } from '../../store/useExhibitStore';
import { getTranslation } from '../../lib/i18n';
import { HelpCircle, Sparkles } from 'lucide-react';

export const InactivityPrompt: React.FC = () => {
  const { lastInteractionTime, resetExhibit, touchActivity, appMode, language } = useExhibitStore();
  const t = getTranslation(language);
  const [secondsRemaining, setSecondsRemaining] = useState<number | null>(null);

  useEffect(() => {
    // Only monitor inactivity in active or result state
    if (appMode !== 'ACTIVE' && appMode !== 'RESULT') {
      setSecondsRemaining(null);
      return;
    }

    const interval = setInterval(() => {
      const elapsed = (Date.now() - lastInteractionTime) / 1000;
      if (elapsed >= 45) {
        // Auto-reset back to attract loop
        resetExhibit();
      } else if (elapsed >= 30) {
        // Show gentle nudge countdown (15s remaining)
        setSecondsRemaining(Math.ceil(45 - elapsed));
      } else {
        setSecondsRemaining(null);
      }
    }, 500);

    return () => clearInterval(interval);
  }, [lastInteractionTime, appMode, resetExhibit]);

  if (secondsRemaining === null) return null;

  return (
    <div
      onClick={touchActivity}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 glass-panel rounded-2xl p-4 sm:p-5 flex items-center gap-4 border-2 border-[#FF9C3E] shadow-[0_0_30px_rgba(255,156,62,0.4)] animate-bounce cursor-pointer max-w-md"
    >
      <div className="p-3 rounded-xl bg-[#FF9C3E]/20 text-[#FF9C3E]">
        <HelpCircle className="w-6 h-6" />
      </div>

      <div className="flex flex-col text-left">
        <h4 className="text-sm font-bold text-white flex items-center gap-2">
          {t.stillThere} ({secondsRemaining}s)
        </h4>
        <p className="text-xs text-[#9BA3B4]">{t.inactivityNotice}</p>
      </div>

      <button className="px-3 py-1.5 rounded-lg bg-[#FF9C3E] text-black font-bold text-xs shrink-0">
        Keep Building
      </button>
    </div>
  );
};
