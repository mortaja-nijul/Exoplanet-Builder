/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Real-Time WebGL 3D Planet Scene (Three.js / React Three Fiber)
 */

import React, { useRef, useMemo, Component, ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { useExhibitStore } from '../../store/useExhibitStore';
import { FallbackPlanetCanvas } from './FallbackPlanetCanvas';
import { generatePhotorealisticTextures } from '../../lib/planetTextureGenerator';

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
  const tiltRad = (params.axialTiltDeg * Math.PI) / 180;

  return (
    <group ref={planetGroupRef} rotation={[0, 0, tiltRad]}>
      {/* 1. Core Photorealistic Planet Globe */}
      <mesh scale={[planetRadiusScale, planetRadiusScale, planetRadiusScale]}>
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

      {/* 4. Planetary Rings (if enabled) */}
      {params.hasRings && (
        <mesh ref={ringMeshRef} rotation={[Math.PI / 2.5, 0, 0]}>
          <ringGeometry args={[planetRadiusScale * 1.3, planetRadiusScale * 1.95, 128]} />
          <meshStandardMaterial
            color={atmosphereColor}
            transparent={true}
            opacity={0.7}
            side={THREE.DoubleSide}
            roughness={0.4}
          />
        </mesh>
      )}
    </group>
  );
};

// Main 3D Scene Wrapper
export const PlanetScene: React.FC = () => {
  const { params, habitability, reducedMotion, themeMode } = useExhibitStore();

  const isDayMode = themeMode === 'DAY';

  return (
    <WebGLErrorBoundary
      fallback={<FallbackPlanetCanvas params={params} habitability={habitability} reducedMotion={reducedMotion} />}
    >
      <div className="w-full h-full relative cursor-grab active:cursor-grabbing">
        <Canvas
          camera={{ position: [0, 0, 7.3], fov: 40 }}
          gl={{ antialias: true, alpha: true }}
          className="w-full h-full"
        >
          {/* Main Stellar Light Source (Sun) */}
          <ambientLight intensity={isDayMode ? 0.7 : 0.42} />
          <directionalLight
            position={[6, 3, 6]}
            intensity={Math.min(3.5, Math.max(1.0, (isDayMode ? 2.8 : 2.2) / params.distanceAu))}
            color={isDayMode ? '#FFFBF0' : '#FFFFFF'}
          />
          {/* Subtle Deep Space or Sky Ambient Bounce */}
          <directionalLight
            position={[-6, -3, -6]}
            intensity={isDayMode ? 0.35 : 0.12}
            color={isDayMode ? '#93C5FD' : '#3B82F6'}
          />

          {/* Starfield background (denser in night mode, subtle in day mode) */}
          <Stars
            radius={100}
            depth={50}
            count={isDayMode ? 1000 : 4000}
            factor={isDayMode ? 2 : 4}
            saturation={0}
            fade
            speed={0.8}
          />

          {/* Planet 3D Object */}
          <PlanetMesh />

          {/* Interactive Touch/Mouse Orbit Controls */}
          <OrbitControls
            enableZoom={true}
            minDistance={4.5}
            maxDistance={12}
            enablePan={false}
            autoRotate={false}
            rotateSpeed={0.8}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
};
