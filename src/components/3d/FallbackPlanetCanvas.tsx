/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - 2D Canvas Fallback Planet Renderer for Museum Kiosks
 * Used if WebGL is unavailable or GPU drops context.
 */

import React, { useEffect, useRef } from 'react';
import { HabitabilityBreakdown, ExoplanetParams } from '../../types';

interface FallbackPlanetProps {
  params: ExoplanetParams;
  habitability: HabitabilityBreakdown;
  reducedMotion?: boolean;
}

export const FallbackPlanetCanvas: React.FC<FallbackPlanetProps> = ({
  params,
  habitability,
  reducedMotion = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let rotation = 0;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;
      const radius = Math.min(width, height) * 0.35 * Math.min(1.4, Math.max(0.6, params.radiusEarth));

      ctx.clearRect(0, 0, width, height);

      // 1. Starfield background
      ctx.fillStyle = '#060B18';
      ctx.fillRect(0, 0, width, height);

      // 2. Atmospheric Glow
      const mode = params.atmosphereLayerMode || 'dense';
      const score = habitability.totalScore;
      const glowScale = mode === 'thin' ? 0.08 : mode === 'toxic' ? 0.35 : 0.2;
      const atmGlowRadius = radius * (1 + glowScale);
      const glowGrad = ctx.createRadialGradient(centerX, centerY, radius * 0.9, centerX, centerY, atmGlowRadius);
      
      let glowColor = 'rgba(56, 189, 248, 0.5)'; // Cyan blue
      if (mode === 'toxic') {
        if (params.atmosphereComposition.ch4 > 10) glowColor = 'rgba(0, 255, 194, 0.7)';
        else if (params.atmosphereComposition.co2 > 30) glowColor = 'rgba(255, 122, 40, 0.7)';
        else glowColor = 'rgba(163, 230, 53, 0.7)';
      } else if (mode === 'thin') {
        glowColor = score >= 70 ? 'rgba(96, 165, 250, 0.35)' : 'rgba(244, 63, 94, 0.35)';
      } else {
        glowColor = score >= 75 ? 'rgba(56, 189, 248, 0.55)' : score >= 50 ? 'rgba(129, 140, 248, 0.5)' : 'rgba(255, 156, 62, 0.5)';
      }

      glowGrad.addColorStop(0, glowColor);
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.beginPath();
      ctx.arc(centerX, centerY, atmGlowRadius, 0, Math.PI * 2);
      ctx.fillStyle = glowGrad;
      ctx.fill();

      // 3. Planet Base Sphere
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate((params.axialTiltDeg * Math.PI) / 180);

      const planetGrad = ctx.createRadialGradient(-radius * 0.3, -radius * 0.3, radius * 0.1, 0, 0, radius);
      
      if (habitability.surfaceTempCelsius < 0) {
        // Frozen
        planetGrad.addColorStop(0, '#E0F7FA');
        planetGrad.addColorStop(0.6, '#4DD0E1');
        planetGrad.addColorStop(1, '#006064');
      } else if (habitability.surfaceTempCelsius > 100 || params.atmosphereComposition.co2 > 50) {
        // Scorching
        planetGrad.addColorStop(0, '#FFE0B2');
        planetGrad.addColorStop(0.6, '#FF6D00');
        planetGrad.addColorStop(1, '#3E2723');
      } else if (params.atmosphereComposition.ch4 > 15) {
        // Titan toxic
        planetGrad.addColorStop(0, '#A7F3D0');
        planetGrad.addColorStop(0.6, '#059669');
        planetGrad.addColorStop(1, '#064E3B');
      } else {
        // Terran / Ocean
        planetGrad.addColorStop(0, '#81D4FA');
        planetGrad.addColorStop(0.5, '#0288D1');
        planetGrad.addColorStop(1, '#01579B');
      }

      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fillStyle = planetGrad;
      ctx.fill();

      // 4. Photorealistic Rotating Landmass Pattern & Atmosphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.clip(); // Clip land and clouds to planet circle

      // Continental Land Patches with realistic Earth hues
      let landStyle = 'rgba(56, 176, 0, 0.85)'; // Earth green
      if (habitability.surfaceTempCelsius < -10) landStyle = 'rgba(0, 168, 232, 0.85)';
      else if (habitability.surfaceTempCelsius > 80) landStyle = 'rgba(220, 47, 2, 0.85)';
      else if (params.atmosphereComposition.ch4 > 15) landStyle = 'rgba(5, 150, 105, 0.85)';

      ctx.fillStyle = landStyle;
      for (let i = 0; i < 18; i++) {
        const angle = rotation + (i * Math.PI) / 9;
        const xOffset = Math.sin(angle * 1.5) * (radius * 0.6);
        const yOffset = Math.cos(i * 2.3) * (radius * 0.5);
        const rx = radius * (0.2 + (i % 3) * 0.12);
        const ry = radius * (0.15 + ((i + 1) % 3) * 0.08);

        ctx.beginPath();
        ctx.ellipse(xOffset, yOffset, rx, ry, i * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Polar Ice Caps
      if (habitability.surfaceTempCelsius < 35) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        const capSize = Math.max(0.15, 0.45 - habitability.surfaceTempCelsius * 0.008);
        // North Cap
        ctx.beginPath();
        ctx.ellipse(0, -radius * (1 - capSize * 0.5), radius * 0.8, radius * capSize, 0, 0, Math.PI * 2);
        ctx.fill();
        // South Cap
        ctx.beginPath();
        ctx.ellipse(0, radius * (1 - capSize * 0.5), radius * 0.8, radius * capSize, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Atmospheric Swirling Clouds Layer
      if (params.atmospherePressureAtm > 0.05) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        for (let j = 0; j < 8; j++) {
          const cloudAngle = rotation * 1.4 + j * 0.8;
          const cx = Math.cos(cloudAngle) * (radius * 0.7);
          const cy = Math.sin(j * 1.7) * (radius * 0.6);
          ctx.beginPath();
          ctx.ellipse(cx, cy, radius * 0.35, radius * 0.1, j * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 7. Day / Night Limb Shadow Overlay
      const shadowGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
      shadowGrad.addColorStop(0, 'rgba(255, 255, 255, 0.15)');
      shadowGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
      shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0.82)');
      ctx.fillStyle = shadowGrad;
      ctx.fillRect(-radius, -radius, radius * 2, radius * 2);

      ctx.restore();

      if (!reducedMotion) {
        rotation += 0.005;
        animId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [params, habitability, reducedMotion]);

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={800}
        height={800}
        className="w-full h-full max-w-[700px] max-h-[700px] object-contain drop-shadow-[0_0_30px_rgba(34,211,238,0.2)]"
      />
    </div>
  );
};
