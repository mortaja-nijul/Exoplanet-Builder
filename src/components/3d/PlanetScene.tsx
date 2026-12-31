/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Real-Time WebGL 3D Planet Scene (Three.js / React Three Fiber)
 */

import React, { useRef, useMemo, useState, useEffect, Component, ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { Globe2, Orbit as OrbitIcon } from 'lucide-react';
import * as THREE from 'three';
import { useExhibitStore } from '../../store/useExhibitStore';
import { FallbackPlanetCanvas } from './FallbackPlanetCanvas';
import { generatePhotorealisticTextures } from '../../lib/planetTextureGenerator';
import { getTranslation } from '../../lib/i18n';
import { STAR_COLORS, auToSceneRadius, habitableZoneAu } from '../../lib/starSystem';
import type { ExoplanetParams } from '../../types';

// Error Boundary for WebGL fallback
interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('WebGL Rendering Error, falling back to 2D Canvas:', error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// Atmospheric Rayleigh Limb Scattering Shader
const AtmosphereLimbMaterial = ({ color }: { color: string }) => {
  const shader = useMemo(() => ({
    uniforms: {
      color: { value: new THREE.Color(color) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPosition;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 color;
      varying vec3 vNormal;
      varying vec3 vPosition;
      void main() {
        vec3 viewDir = normalize(-vPosition);
        // Soft fresnel halo: clear in the middle, glowing at the edge
        float rim = 1.0 - max(0.0, dot(vNormal, viewDir));
        float intensity = pow(rim, 2.6);
        gl_FragColor = vec4(color, intensity * 0.75);
      }
    `,
  }), [color]);

  return (
    <shaderMaterial
      attach="material"
      args={[shader]}
      transparent={true}
      blending={THREE.AdditiveBlending}
      side={THREE.FrontSide}
      depthWrite={false}
    />
  );
};

// Show city lights only on the side of the planet facing away from the star
const showLightsOnNightSide = (shader: { fragmentShader: string }) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <emissivemap_fragment>',
    `#include <emissivemap_fragment>
    #if NUM_DIR_LIGHTS > 0
      float sunFacing = dot(normal, directionalLights[0].direction);
      totalEmissiveRadiance *= smoothstep(0.12, -0.28, sunFacing);
    #endif`
  );
};

// Soft round glow used for the star
function makeGlowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.18, 'rgba(255,255,255,0.75)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.18)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

// Thin bands of ice and dust for the rings
function makeRingTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;
  const inner = c * (1.3 / 1.95);
  for (let r = inner; r < c; r += 1) {
    const t = (r - inner) / (c - inner);
    const band = 0.55 + 0.45 * Math.sin(t * 38) * Math.sin(t * 9 + 1.3);
    const gap = t > 0.62 && t < 0.67 ? 0.08 : 1;
    const edge = Math.min(1, t * 6, (1 - t) * 8);
    const a = Math.max(0, band * gap * edge * 0.85);
    ctx.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  return new THREE.CanvasTexture(canvas);
}

// 3D Planet Mesh Sub-component
const PlanetMesh: React.FC = () => {
  const { params, habitability, reducedMotion, appMode } = useExhibitStore();
  const planetGroupRef = useRef<THREE.Group>(null);
  const cloudMeshRef = useRef<THREE.Mesh>(null);
  const ringMeshRef = useRef<THREE.Mesh>(null);

  // Generate photorealistic planet surface textures
  const textures = useMemo(() => {
    return generatePhotorealisticTextures(params, habitability);
  }, [params, habitability]);

  // Dynamic Atmosphere Rim Glow Color, Scale and Opacity based on mode & habitability score
  const { atmosphereColor, rimScale, cloudOpacity } = useMemo(() => {
    const mode = params.atmosphereLayerMode || 'dense';
    const score = habitability.totalScore;
    const co2 = params.atmosphereComposition.co2;
    const ch4 = params.atmosphereComposition.ch4;

    let color = '#38BDF8'; // Earth Rayleigh Cyan default
    let scaleMult = 1.04;
    let opacity = Math.min(0.9, params.atmospherePressureAtm * 0.35);

    if (mode === 'toxic') {
      scaleMult = 1.08 + Math.min(0.06, params.atmospherePressureAtm * 0.02);
      opacity = Math.min(0.98, opacity * 1.5 + 0.3);

      if (ch4 > 10) {
        color = '#00FFC2'; // Toxic Emerald Methane
      } else if (co2 > 30) {
        color = '#FF7A28'; // Acid CO2 Orange/Amber
      } else if (score < 30) {
        color = '#A3E635'; // Sulfuric Lime
      } else {
        color = '#F59E0B'; // Noxious Toxic Gold
      }
    } else if (mode === 'thin') {
      scaleMult = 1.025;
      opacity = Math.min(0.5, opacity * 0.5);

      if (score >= 70) {
        color = '#60A5FA'; // Delicate Soft Sky Blue
      } else if (habitability.surfaceTempCelsius < -20) {
        color = '#A78BFA'; // Cryo Violet
      } else {
        color = '#F43F5E'; // Rarefied Sunset Crimson/Rose
      }
    } else {
      // Dense mode
      scaleMult = 1.05 + Math.min(0.05, params.atmospherePressureAtm * 0.03);

      if (score >= 75) {
        color = '#38BDF8'; // Pristine Terran Cyan/Blue
      } else if (score >= 50) {
        color = '#818CF8'; // Lush Indigo/Violet
      } else if (co2 > 30) {
        color = '#FBBF24'; // Heavy CO2 Orange
      } else {
        color = '#E11D48'; // Dense Murky Carmine
      }
    }

    return { atmosphereColor: color, rimScale: scaleMult, cloudOpacity: opacity };
  }, [params, habitability]);

  // Continuous rotation frame loop
  useFrame((_, delta) => {
    if (reducedMotion) return;

    // Slow ambient rotation during IDLE mode, steady during ACTIVE
    const rotSpeed = appMode === 'IDLE' ? 0.08 : 0.15;

    if (planetGroupRef.current) {
      planetGroupRef.current.rotation.y += delta * rotSpeed;
    }
    if (cloudMeshRef.current) {
      cloudMeshRef.current.rotation.y += delta * rotSpeed * 1.35;
    }
    if (ringMeshRef.current) {
      ringMeshRef.current.rotation.z += delta * 0.03;
    }
  });

  // Calculate mesh scale based on radiusEarth (clamped for display)
  // 0.4 R⊕ -> 0.95, 1 R⊕ -> 1.25, 2.5 R⊕ -> 1.6 so the planet and its rings always stay inside the view
  const planetRadiusScale = Math.min(1.6, Math.max(0.95, 0.95 + (params.radiusEarth - 0.4) * 0.5));
  const ringTexture = useMemo(() => makeRingTexture(), []);
  const tiltRad = (params.axialTiltDeg * Math.PI) / 180;

  return (
    <group ref={planetGroupRef} rotation={[0, 0, tiltRad]}>
      {/* 1. Core Photorealistic Planet Globe */}
      <mesh castShadow receiveShadow scale={[planetRadiusScale, planetRadiusScale, planetRadiusScale]}>
        <sphereGeometry args={[1, 128, 128]} />
        <meshStandardMaterial
          map={textures.colorMap}
          bumpMap={textures.bumpMap}
          bumpScale={0.06}
          roughness={0.5}
          metalness={0.1}
          emissiveMap={textures.nightMap}
          emissive={new THREE.Color('#FFB03A')}
          emissiveIntensity={1.8}
          onBeforeCompile={showLightsOnNightSide}
        />
      </mesh>

      {/* 2. Realistic Swirling Atmospheric Cloud Layer */}
      {params.atmospherePressureAtm > 0.02 && (
        <mesh
          ref={cloudMeshRef}
          scale={[
            planetRadiusScale * (params.atmosphereLayerMode === 'dense' ? 1.022 : params.atmosphereLayerMode === 'toxic' ? 1.03 : 1.012),
            planetRadiusScale * (params.atmosphereLayerMode === 'dense' ? 1.022 : params.atmosphereLayerMode === 'toxic' ? 1.03 : 1.012),
            planetRadiusScale * (params.atmosphereLayerMode === 'dense' ? 1.022 : params.atmosphereLayerMode === 'toxic' ? 1.03 : 1.012),
          ]}
        >
          <sphereGeometry args={[1, 96, 96]} />
          <meshStandardMaterial
            map={textures.cloudMap}
            transparent={true}
            opacity={cloudOpacity}
            depthWrite={false}
            roughness={0.9}
          />
        </mesh>
      )}

      {/* 3. Photorealistic Atmosphere Rayleigh Rim Glow Shell */}
      {params.atmospherePressureAtm > 0.005 && (
        <mesh
          scale={[
            planetRadiusScale * rimScale,
            planetRadiusScale * rimScale,
            planetRadiusScale * rimScale,
          ]}
        >
          <sphereGeometry args={[1, 64, 64]} />
          <AtmosphereLimbMaterial color={atmosphereColor} />
        </mesh>
      )}

      {/* 4. Planetary Rings (if enabled), banded and able to take the planet's shadow */}
      {params.hasRings && (
        <mesh ref={ringMeshRef} rotation={[Math.PI / 2.5, 0, 0]} receiveShadow castShadow>
          <ringGeometry args={[planetRadiusScale * 1.3, planetRadiusScale * 1.95, 160]} />
          <meshStandardMaterial
            map={ringTexture}
            color={atmosphereColor}
            transparent={true}
            side={THREE.DoubleSide}
            roughness={0.6}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
};

// Star system view: the star, the habitable zone and the planet on its orbit
const SystemView: React.FC = () => {
  const { params, habitability, reducedMotion } = useExhibitStore();
  const planetRef = useRef<THREE.Group>(null);
  const angle = useRef(0.6);
  const glow = useMemo(() => makeGlowTexture(), []);
  const textures = useMemo(() => generatePhotorealisticTextures(params, habitability), [params, habitability]);

  const star = STAR_COLORS[params.starType];
  const zone = habitableZoneAu(params.starType);
  const orbitR = auToSceneRadius(params.distanceAu);
  const zoneInner = auToSceneRadius(zone.inner);
  const zoneOuter = auToSceneRadius(zone.outer);
  const inZone = params.distanceAu >= zone.inner && params.distanceAu <= zone.outer;
  const starSize = params.starType === 'M-dwarf' ? 0.38 : params.starType === 'K-dwarf' ? 0.48 : params.starType === 'F-type' ? 0.66 : 0.56;

  useFrame((_, delta) => {
    if (!reducedMotion) angle.current += delta * (0.5 / Math.sqrt(Math.max(0.2, params.distanceAu)));
    if (planetRef.current) {
      planetRef.current.position.set(Math.cos(angle.current) * orbitR, 0, Math.sin(angle.current) * orbitR);
      planetRef.current.rotation.y += delta * 0.6;
    }
  });

  return (
    <group rotation={[0.08, 0, 0]}>
      {/* Star */}
      <pointLight position={[0, 0, 0]} intensity={60} distance={40} decay={1.6} color={star.light} />
      <mesh>
        <sphereGeometry args={[starSize, 64, 64]} />
        <meshBasicMaterial color={star.core} toneMapped={false} />
      </mesh>
      <sprite scale={[starSize * 7, starSize * 7, 1]}>
        <spriteMaterial map={glow} color={star.core} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>

      {/* Habitable zone */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[zoneInner, zoneOuter, 160]} />
        <meshBasicMaterial color="#34D399" transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[zoneInner - 0.01, zoneInner + 0.01, 160]} />
        <meshBasicMaterial color="#34D399" transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[zoneOuter - 0.01, zoneOuter + 0.01, 160]} />
        <meshBasicMaterial color="#34D399" transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>

      {/* Orbit */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[orbitR - 0.012, orbitR + 0.012, 200]} />
        <meshBasicMaterial color={inZone ? '#A7F3D0' : '#94A3B8'} transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>

      {/* Planet */}
      <group ref={planetRef}>
        <mesh>
          <sphereGeometry args={[0.24, 48, 48]} />
          <meshStandardMaterial map={textures.colorMap} roughness={0.6} />
        </mesh>
        {params.hasRings && (
          <mesh rotation={[Math.PI / 2.5, 0, 0]}>
            <ringGeometry args={[0.32, 0.46, 64]} />
            <meshBasicMaterial color="#CBD5E1" transparent opacity={0.55} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    </group>
  );
};

const VIEW_TARGETS: Record<'planet' | 'system', [number, number, number]> = {
  planet: [0, 0, 7.3],
  system: [0, 6.4, 9.6],
};

// Moves the camera smoothly: a fly-in when building starts, and a glide on every view or world change
const CameraRig: React.FC<{ view: 'planet' | 'system'; planetName: string; started: boolean }> = ({ view, planetName, started }) => {
  const { camera, controls } = useThree() as unknown as { camera: THREE.PerspectiveCamera; controls: { target: THREE.Vector3; update: () => void } | null };
  const reducedMotion = useExhibitStore((s) => s.reducedMotion);
  const from = useRef(new THREE.Vector3());
  const to = useRef(new THREE.Vector3(...VIEW_TARGETS.planet));
  const t = useRef(1);
  const first = useRef(true);

  const startMove = (start: THREE.Vector3, end: [number, number, number]) => {
    to.current.set(...end);
    if (reducedMotion) {
      camera.position.copy(to.current);
      t.current = 1;
      return;
    }
    from.current.copy(start);
    t.current = 0;
  };

  // Fly in from deep space when building starts
  useEffect(() => {
    if (!started) return;
    startMove(new THREE.Vector3(2.5, 3, 34), VIEW_TARGETS[view]);
    first.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started]);

  // Glide between the planet view and the star system view
  useEffect(() => {
    if (first.current) return;
    startMove(camera.position.clone(), VIEW_TARGETS[view]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  // Pull back a little and come in again when a new world loads
  useEffect(() => {
    if (first.current) return;
    const out = new THREE.Vector3(...VIEW_TARGETS[view]).multiplyScalar(1.45);
    startMove(out, VIEW_TARGETS[view]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planetName]);

  useFrame((_, delta) => {
    if (t.current >= 1) return;
    t.current = Math.min(1, t.current + delta / 1.6);
    const e = 1 - Math.pow(1 - t.current, 3);
    camera.position.lerpVectors(from.current, to.current, e);
    camera.lookAt(0, 0, 0);
    if (controls) {
      controls.target.set(0, 0, 0);
      controls.update();
    }
  });

  return null;
};

// Main 3D Scene Wrapper
export const PlanetScene: React.FC = () => {
  const { params, habitability, reducedMotion, themeMode, appMode, language } = useExhibitStore();
  const t = getTranslation(language);
  const [view, setView] = useState<'planet' | 'system'>('planet');
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (appMode === 'ACTIVE' && !started) setStarted(true);
    if (appMode === 'IDLE') setStarted(false);
  }, [appMode, started]);

  const isDayMode = themeMode === 'DAY';
  const star = STAR_COLORS[params.starType];
  const sunIntensity = Math.min(3.6, Math.max(1.1, (isDayMode ? 2.8 : 2.4) / Math.sqrt(params.distanceAu)));

  return (
    <WebGLErrorBoundary
      fallback={<FallbackPlanetCanvas params={params} habitability={habitability} reducedMotion={reducedMotion} />}
    >
      <div className="w-full h-full relative cursor-grab active:cursor-grabbing">
        <Canvas
          shadows
          camera={{ position: VIEW_TARGETS.planet, fov: 40 }}
          gl={{ antialias: true, alpha: true }}
          className="w-full h-full"
        >
          <ambientLight intensity={view === 'system' ? 0.18 : isDayMode ? 0.55 : 0.22} />

          {view === 'planet' && (
            <>
              {/* Light from the chosen star; it casts the planet's shadow on the rings */}
              <directionalLight
                position={[6, 2.5, 5]}
                intensity={sunIntensity}
                color={star.light}
                castShadow
                shadow-mapSize-width={2048}
                shadow-mapSize-height={2048}
                shadow-camera-left={-5}
                shadow-camera-right={5}
                shadow-camera-top={5}
                shadow-camera-bottom={-5}
                shadow-camera-near={0.5}
                shadow-camera-far={30}
                shadow-bias={-0.0004}
              />
              <directionalLight position={[-6, -3, -6]} intensity={isDayMode ? 0.3 : 0.1} color="#3B82F6" />
              <PlanetMesh />
            </>
          )}

          {view === 'system' && <SystemView />}

          <Stars radius={100} depth={60} count={isDayMode ? 1200 : 5000} factor={isDayMode ? 2 : 4} saturation={0} fade speed={0.6} />

          <OrbitControls makeDefault enableZoom minDistance={4} maxDistance={16} enablePan={false} rotateSpeed={0.8} />
          <CameraRig view={view} planetName={params.planetName} started={started} />
        </Canvas>

        {/* Planet or star system */}
        <div
          role="tablist"
          aria-label={t.viewLabel}
          className="absolute top-3 left-1/2 -translate-x-1/2 flex gap-1 p-1 rounded-xl bg-[#060B18]/70 border border-white/10 backdrop-blur"
        >
          {(['planet', 'system'] as const).map((v) => (
            <button
              key={v}
              role="tab"
              aria-selected={view === v}
              onClick={() => setView(v)}
              className={`h-9 px-3 rounded-lg text-sm font-medium whitespace-nowrap flex items-center gap-2 transition-colors cursor-pointer ${
                view === v ? 'bg-[#22D3EE]/15 text-white' : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              {v === 'planet' ? <Globe2 className="w-4 h-4" /> : <OrbitIcon className="w-4 h-4" />}
              {v === 'planet' ? t.viewPlanet : t.viewSystem}
            </button>
          ))}
        </div>

        {view === 'system' && <SystemLegend params={params} />}
      </div>
    </WebGLErrorBoundary>
  );
};

const SystemLegend: React.FC<{ params: ExoplanetParams }> = ({ params }) => {
  const language = useExhibitStore((s) => s.language);
  const t = getTranslation(language);
  const zone = habitableZoneAu(params.starType);
  const inZone = params.distanceAu >= zone.inner && params.distanceAu <= zone.outer;
  return (
    <div className="pointer-events-none absolute bottom-14 left-1/2 -translate-x-1/2 w-[min(92%,26rem)] text-center text-xs text-[#CBD5E1] bg-[#060B18]/70 border border-white/10 backdrop-blur rounded-xl px-3 py-2">
      <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#34D399] mr-1.5 align-middle" />
      {t.zoneLegend
        .replace('{inner}', zone.inner.toFixed(2))
        .replace('{outer}', zone.outer.toFixed(2))}{' '}
      <strong className={inZone ? 'text-[#34D399]' : 'text-[#FBBF24]'}>{inZone ? t.zoneInside : t.zoneOutside}</strong>
    </div>
  );
};
