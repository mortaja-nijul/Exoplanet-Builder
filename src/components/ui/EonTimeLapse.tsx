/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Geological Eon Time-Lapse Evolution Simulator
 */

import React, { useState } from 'react';
import { useExhibitStore } from '../../store/useExhibitStore';
import { GeologicalEon } from '../../types';
import { soundFx } from '../../lib/soundFx';
import { Clock, Flame, Orbit, Sparkles, ShieldCheck } from 'lucide-react';

export const EonTimeLapse: React.FC = () => {
  const { updateParam, updateCompositionGas } = useExhibitStore();
  const [activeEon, setActiveEon] = useState<GeologicalEon>('PHANEROZOIC');

  const eons: {
    id: GeologicalEon;
    title: string;
    ageGyr: string;
    description: string;
    icon: React.ReactNode;
    applyState: () => void;
  }[] = [
    {
      id: 'HADEAN',
      title: 'Hadean Eon',
      ageGyr: '4.5 – 4.0 Ga',
      description: 'Impact accretion phase. Surface is molten magma lakes with heavy CO2 outgassing.',
      icon: <Flame className="w-4 h-4 text-orange-400" />,
      applyState: () => {
        soundFx.playKnobTick(200);
        updateParam('atmospherePressureAtm', 15.0);
        updateCompositionGas('co2', 75);
        updateCompositionGas('o2', 0);
        updateCompositionGas('ch4', 5);
      },
    },
    {
      id: 'ARCHEAN',
      title: 'Archean Eon',
      ageGyr: '4.0 – 2.5 Ga',
      description: 'First liquid oceans form under methane-dominated haze. Early methanogen archaea.',
      icon: <Orbit className="w-4 h-4 text-cyan-400" />,
      applyState: () => {
        soundFx.playKnobTick(400);
        updateParam('atmospherePressureAtm', 2.5);
        updateCompositionGas('ch4', 25);
        updateCompositionGas('co2', 20);
        updateCompositionGas('o2', 0.5);
      },
    },
    {
      id: 'PROTEROZOIC',
      title: 'Proterozoic',
      ageGyr: '2.5 – 0.54 Ga',
      description: 'Great Oxidation Event. Oxygen precipitates atmospheric methane, inducing Snowball Earth.',
      icon: <Sparkles className="w-4 h-4 text-blue-400" />,
      applyState: () => {
        soundFx.playKnobTick(600);
        updateParam('atmospherePressureAtm', 1.2);
        updateCompositionGas('o2', 12);
        updateCompositionGas('n2', 80);
        updateCompositionGas('co2', 2);
      },
    },
    {
      id: 'PHANEROZOIC',
      title: 'Phanerozoic',
      ageGyr: '0.54 Ga – Modern',
      description: 'Biosphere climax. Oxygen equilibrium supports complex multicellular life.',
      icon: <ShieldCheck className="w-4 h-4 text-[#34D399]" />,
      applyState: () => {
        soundFx.playKnobTick(800);
        updateParam('atmospherePressureAtm', 1.0);
        updateCompositionGas('o2', 21);
        updateCompositionGas('n2', 78);
        updateCompositionGas('co2', 0.04);
      },
    },
  ];

  const handleSelectEon = (eon: (typeof eons)[0]) => {
    setActiveEon(eon.id);
    eon.applyState();
  };

  return (
    <div className="p-4 rounded-2xl bg-black/40 border border-white/10 backdrop-blur-md space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-2 font-display">
          <Clock className="w-4 h-4 text-[#22D3EE]" />
          Geological Eon Time-Lapse (4.5 Billion Years)
        </label>
        <span className="text-[11px] font-mono text-[#22D3EE] font-bold">
          {eons.find((e) => e.id === activeEon)?.ageGyr}
        </span>
      </div>

      {/* Eon Scrubber Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {eons.map((eon) => {
          const isActive = activeEon === eon.id;
          return (
            <button
              key={eon.id}
              onClick={() => handleSelectEon(eon)}
              className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-1 cursor-pointer ${
                isActive
                  ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-white shadow-[0_0_12px_rgba(34,211,238,0.25)]'
                  : 'bg-white/5 border-white/10 text-[#94A3B8] hover:bg-white/10 hover:text-white'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-[10px] font-mono font-bold uppercase">
                  {eon.title}
                </span>
                {eon.icon}
              </div>
              <span className="text-[9px] font-mono opacity-70">
                {eon.ageGyr}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Eon Description */}
      <p className="text-[11px] text-[#94A3B8] leading-relaxed font-mono bg-white/5 p-2.5 rounded-xl border border-white/5">
        {eons.find((e) => e.id === activeEon)?.description}
      </p>
    </div>
  );
};
