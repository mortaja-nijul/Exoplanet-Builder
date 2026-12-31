/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Tilt
 * Tips a panel a few degrees toward the mouse for a sense of depth.
 * Off for touch screens and when the visitor prefers less motion.
 */

import React, { useRef } from 'react';
import { useExhibitStore } from '../../store/useExhibitStore';

const MAX_DEG = 3;

const prefersLessMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const Tilt: React.FC<React.HTMLAttributes<HTMLDivElement> & { strength?: number }> = ({
  children,
  className = '',
  style,
  strength = 1,
  ...rest
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useExhibitStore((s) => s.reducedMotion);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || reducedMotion || prefersLessMotion()) return;
    const el = ref.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    const deg = MAX_DEG * strength;
    el.style.transform = `perspective(1100px) rotateX(${(-y * deg).toFixed(2)}deg) rotateY(${(x * deg).toFixed(2)}deg) translateZ(0)`;
    el.style.setProperty('--glare-x', `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty('--glare-y', `${((y + 0.5) * 100).toFixed(1)}%`);
  };

  const onPointerLeave = () => {
    if (ref.current) ref.current.style.transform = '';
  };

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`tilt ${className}`}
      style={style}
      {...rest}
    >
      {children}
    </div>
  );
};
