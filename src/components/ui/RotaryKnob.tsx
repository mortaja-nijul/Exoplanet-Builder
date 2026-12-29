/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Kiosk Rotary Knob Control Component
 * Kiosk ADA Compliant: Touch target >= 64x64px, visible focus ring, tick audio feedback.
 */

import React, { useRef, useState, useCallback } from 'react';
import { soundFx } from '../../lib/soundFx';

interface RotaryKnobProps {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (val: number) => void;
  icon?: React.ReactNode;
  subtitle?: string;
  valueFormatter?: (val: number) => string;
}

export const RotaryKnob: React.FC<RotaryKnobProps> = ({
  label,
  unit,
  value,
  min,
  max,
  step = 0.1,
  onChange,
  icon,
  subtitle,
  valueFormatter,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const dragStartY = useRef(0);
  const dragStartValue = useRef(value);

  // Normalize angle between -135deg and +135deg
  const fraction = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const angleDeg = -135 + fraction * 270;

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartY.current = e.clientY;
    dragStartValue.current = value;
    soundFx.playButtonClick();
  };

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging) return;
    const deltaY = dragStartY.current - e.clientY; // Up increases, down decreases
    const range = max - min;
    const change = (deltaY / 150) * range; // 150px vertical drag for full sweep
    let rawNewVal = dragStartValue.current + change;

    // Apply step snapping
    if (step > 0) {
      rawNewVal = Math.round(rawNewVal / step) * step;
    }

    const clampedVal = Math.max(min, Math.min(max, Math.round(rawNewVal * 100) / 100));
    if (clampedVal !== value) {
      onChange(clampedVal);
    }
  }, [isDragging, max, min, step, value, onChange]);

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isDragging) {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      setIsDragging(false);
    }
  };

  // Keyboard navigation support for ADA switch/joystick controllers
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault();
      const nextVal = Math.min(max, Math.round((value + step) * 100) / 100);
      onChange(nextVal);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const nextVal = Math.max(min, Math.round((value - step) * 100) / 100);
      onChange(nextVal);
    }
  };

  const formattedDisplay = valueFormatter ? valueFormatter(value) : `${value} ${unit}`;

  return (
    <div className="glass-panel-interactive rounded-2xl p-4 flex flex-col items-center justify-between min-h-[170px] select-none relative group">
      {/* Label Header */}
      <div className="w-full flex items-center justify-between text-xs text-[#94A3B8] font-medium mb-1">
        <span className="flex items-center gap-1.5 text-[#E2E8F0] font-semibold text-sm">
          {icon && <span className="text-[#22D3EE]">{icon}</span>}
          {label}
        </span>
        <span className="tabular-nums font-mono text-[#22D3EE] bg-[#22D3EE]/10 px-2 py-0.5 rounded-full border border-[#22D3EE]/20">
          {formattedDisplay}
        </span>
      </div>

      {subtitle && (
        <p className="w-full text-left text-[11px] text-[#94A3B8] mb-2">{subtitle}</p>
      )}

      {/* Rotary Dial Center - Minimum Touch Target 64x64px */}
      <div
        tabIndex={0}
        role="slider"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={formattedDisplay}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onKeyDown={handleKeyDown}
        className={`relative w-20 h-20 min-w-[64px] min-h-[64px] my-2 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060B18] transition-all ${
          isDragging ? 'scale-105 shadow-[0_0_25px_rgba(34,211,238,0.4)]' : ''
        }`}
      >
        {/* Outer Circular SVG Arc Track */}
        <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="6"
            strokeDasharray="200"
            strokeDashoffset="50"
            strokeLinecap="round"
          />
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="#22D3EE"
            strokeWidth="6"
            strokeDasharray="200"
            strokeDashoffset={200 - fraction * 150}
            strokeLinecap="round"
            className="transition-all duration-75"
          />
        </svg>

        {/* Physical Metallic Inner Dial Body */}
        <div
          className="w-14 h-14 rounded-full bg-gradient-to-br from-[#1E2638] to-[#0C1426] border border-white/20 shadow-inner flex items-center justify-center relative transition-transform duration-75"
          style={{ transform: `rotate(${angleDeg}deg)` }}
        >
          {/* Dial Pointer Line */}
          <div className="absolute top-1.5 w-1 h-4 bg-[#22D3EE] rounded-full shadow-[0_0_8px_#22D3EE]" />
          <div className="w-3 h-3 rounded-full bg-white/10 border border-white/20" />
        </div>
      </div>

      {/* Min / Max Range Markers */}
      <div className="w-full flex justify-between text-[10px] text-[#94A3B8] font-mono px-1">
        <span>{min} {unit}</span>
        <span>{max} {unit}</span>
      </div>
    </div>
  );
};
