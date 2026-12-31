/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Photorealistic 3D Planet Texture Generator
 */

import * as THREE from 'three';
import { ExoplanetParams, HabitabilityBreakdown } from '../types';
import { fbm3D } from './proceduralNoise';

// Turns a noise value (roughly -0.2 to 0.2) into 0..1
const n01 = (v: number) => Math.min(1, Math.max(0, 0.5 + v * 2.3));

export interface GeneratedPlanetTextures {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  specularMap: THREE.CanvasTexture;
  nightMap: THREE.CanvasTexture;
  cloudMap: THREE.CanvasTexture;
}

export function generatePhotorealisticTextures(
  params: ExoplanetParams,
  habitability: HabitabilityBreakdown
): GeneratedPlanetTextures {
  const width = 1024;
  const height = 512;

  // 1. Color (Albedo) Canvas
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const colorCtx = colorCanvas.getContext('2d')!;

  // 2. Bump (Topography Elevation) Canvas
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext('2d')!;

  // 3. Specular (Ocean reflectivity) Canvas
  const specCanvas = document.createElement('canvas');
  specCanvas.width = width;
  specCanvas.height = height;
  const specCtx = specCanvas.getContext('2d')!;

  // 4. Night-Side City / Bioluminescence Lights Canvas
  const nightCanvas = document.createElement('canvas');
  nightCanvas.width = width;
  nightCanvas.height = height;
  const nightCtx = nightCanvas.getContext('2d')!;

  // 5. Cloud Canvas
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = width;
  cloudCanvas.height = height;
  const cloudCtx = cloudCanvas.getContext('2d')!;

  const colorImg = colorCtx.createImageData(width, height);
  const bumpImg = bumpCtx.createImageData(width, height);
  const specImg = specCtx.createImageData(width, height);
  const nightImg = nightCtx.createImageData(width, height);
  const cloudImg = cloudCtx.createImageData(width, height);

  const colorData = colorImg.data;
  const bumpData = bumpImg.data;
  const specData = specImg.data;
  const nightData = nightImg.data;
  const cloudData = cloudImg.data;

  const tempC = habitability.surfaceTempCelsius;
  const co2 = params.atmosphereComposition.co2;
  const ch4 = params.atmosphereComposition.ch4;
  const h2o = params.atmosphereComposition.h2o;
  const o2 = params.atmosphereComposition.o2;

  // Pass 1: terrain height for every pixel, spread out to fill 0..1
  const elevations = new Float32Array(width * height);
  for (let py = 0; py < height; py++) {
    const lat = (1.0 - py / height) * Math.PI - Math.PI / 2;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    for (let px = 0; px < width; px++) {
      const lon = (px / width) * 2 * Math.PI - Math.PI;
      const x = cosLat * Math.cos(lon);
      const y = sinLat;
      const z = cosLat * Math.sin(lon);
      const raw = fbm3D(x * 1.8, y * 1.8, z * 1.8, 6, 2.0, 0.5) * 0.75 + fbm3D(x * 6.0, y * 6.0, z * 6.0, 4, 2.2, 0.5) * 0.25;
      elevations[py * width + px] = Math.min(1, Math.max(0, 0.5 + raw * 1.6));
    }
  }

  // How much of the surface is covered by oceans (or lakes of lava or methane)
  const pressure = params.atmospherePressureAtm;
  let seaFraction: number;
  if (pressure < 0.006) seaFraction = 0.0; // no air, no open water
  else if (tempC > 90 || co2 > 50) seaFraction = 0.22; // lava lowlands
  else if (ch4 > 15) seaFraction = 0.3; // methane lakes
  else seaFraction = Math.min(0.75, Math.max(0.2, 0.42 + h2o * 0.22));

  // Pick the height below which a pixel is sea, so the planet really has that share of sea
  const sample: number[] = [];
  for (let i = 0; i < elevations.length; i += 97) sample.push(elevations[i]);
  sample.sort((a, b) => a - b);
  const waterLevel = seaFraction <= 0 ? -1 : sample[Math.min(sample.length - 1, Math.floor(seaFraction * sample.length))];

  // Ice caps grow as the planet cools and disappear on hot worlds
  const iceCapLatThreshold = Math.min(1.08, Math.max(0.05, 0.8 + (tempC - 15) * 0.012));

  // Atmospheric Layer Parameters based on atmosphereLayerMode & habitability score
  const layerMode = params.atmosphereLayerMode || 'dense';
  const habScore = habitability.totalScore;

  let cloudR = 255, cloudG = 255, cloudB = 255;
  let cloudDensityMult = 1.0;
  let cloudAlphaCap = 240;

  if (layerMode === 'thin') {
    cloudDensityMult = 0.45;
    cloudAlphaCap = 140;
    if (habScore > 60) {
      cloudR = 240; cloudG = 250; cloudB = 255; // Wispy pristine white
    } else {
      cloudR = 230; cloudG = 220; cloudB = 210; // Pale dust haze
    }
  } else if (layerMode === 'toxic') {
    cloudDensityMult = 1.65;
    cloudAlphaCap = 255;
    if (ch4 > 10) {
      cloudR = 80; cloudG = 255; cloudB = 180; // Toxic Methane Teal
    } else if (co2 > 40) {
      cloudR = 255; cloudG = 150; cloudB = 40; // Acid CO2 Amber
    } else {
      cloudR = 190; cloudG = 240; cloudB = 60; // Acid Sulfuric Yellow-Green
    }
  } else {
    // Dense mode
    cloudDensityMult = 1.15;
    cloudAlphaCap = 245;
    if (habScore >= 75) {
      cloudR = 255; cloudG = 255; cloudB = 255; // Pure Terran White
    } else if (habScore >= 45) {
      cloudR = 220; cloudG = 230; cloudB = 250; // Soft Blue-Lavender tint
    } else {
      cloudR = 210; cloudG = 185; cloudB = 170; // Smoggy Overcast
    }
  }

  for (let py = 0; py < height; py++) {
    const v = py / height;
    const lat = (1.0 - v) * Math.PI - Math.PI / 2; // -PI/2 to PI/2
    const absLat = Math.abs(lat) / (Math.PI / 2); // 0 at equator, 1 at pole

    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);

    for (let px = 0; px < width; px++) {
      const u = px / width;
      const lon = u * 2 * Math.PI - Math.PI; // -PI to PI

      const x = cosLat * Math.cos(lon);
      const y = sinLat;
      const z = cosLat * Math.sin(lon);

      const idx = (py * width + px) * 4;

      const elevation = elevations[py * width + px];

      // Ice cap modifier
      const isPolarIce = absLat > iceCapLatThreshold + (fbm3D(x * 3, y * 3, z * 3) - 0.5) * 0.15;

      let r = 0, g = 0, b = 0;
      let bumpVal = 0;
      let specVal = 0;
      let nightVal = 0;

      if (tempC < -40) {
        // Cryogenic Glacial World
        if (elevation < waterLevel) {
          r = 10; g = 50; b = 100; // Frozen deep ocean ice
          specVal = 200;
        } else {
          r = 230; g = 245; b = 255; // Crisp glacier ice
          specVal = 100;
        }
        bumpVal = Math.floor(elevation * 255);
      } else if (tempC > 90 || co2 > 50) {
        // Scorching Volcanic / Venusian
        if (elevation < waterLevel) {
          r = 180; g = 40; b = 10; // Lava rivers
          bumpVal = 30;
          specVal = 255;
        } else {
          r = 80; g = 40; b = 30; // Basalt crags
          bumpVal = Math.floor(elevation * 255);
          specVal = 20;
        }
      } else if (ch4 > 15) {
        // Methane Titan World
        if (elevation < waterLevel) {
          r = 5; g = 80; b = 60; // Liquid methane lake
          specVal = 240;
        } else {
          r = 20; g = 120; b = 80; // Organic hydrocarbon soil
          bumpVal = Math.floor(elevation * 255);
          specVal = 30;
        }
      } else if (params.atmospherePressureAtm < 0.006) {
        // Airless rock: dusty plains, darker basins and bright crater rims
        const crater = fbm3D(x * 14, y * 14, z * 14, 3, 2.0, 0.5);
        const shade = 0.7 + elevation * 0.45 + crater * 0.6;
        r = Math.min(255, Math.round(150 * shade));
        g = Math.min(255, Math.round(96 * shade));
        b = Math.min(255, Math.round(72 * shade));
        bumpVal = Math.floor(Math.min(1, elevation + Math.abs(crater) * 0.8) * 255);
        specVal = 10;
      } else {
        // Terran / Earth-Like / Desert Planet
        if (elevation < waterLevel) {
          // Ocean / Water Body
          const depth = Math.min(1, (waterLevel - elevation) / Math.max(0.05, waterLevel));
          // Shallow turquoise near the coast fading to deep navy
          const k = Math.pow(depth, 0.55);
          r = Math.round(28 * (1 - k) + 6 * k);
          g = Math.round(150 * (1 - k) + 38 * k);
          b = Math.round(190 * (1 - k) + 92 * k);
          if (tempC < 2 && absLat > iceCapLatThreshold - 0.12) {
            // Sea ice
            r = 215; g = 232; b = 245;
            specVal = 140;
          } else {
            specVal = 255;
          }
          bumpVal = 0;
        } else {
          // Landmass
          const landHeight = (elevation - waterLevel) / (1.0 - waterLevel);
          specVal = 15; // Low specular on dry land

          if (isPolarIce) {
            // Snow / Glaciers
            r = 250; g = 250; b = 255;
            bumpVal = 180;
            specVal = 120;
          } else if (landHeight < 0.04) {
            // Beaches
            r = 206; g = 186; b = 140;
            bumpVal = 30;
          } else if (landHeight < 0.55) {
            // Forests near the equator and mid-latitudes, deserts around 25°, tundra near the poles
            const vegNoise = n01(fbm3D(x * 12, y * 12, z * 12));
            const desertBelt = Math.exp(-Math.pow((absLat - 0.28) / 0.1, 2));
            const wet = h2o > 0.3 && o2 > 10 && tempC > -5;
            const dryness = wet ? Math.min(1, desertBelt * 0.9 + Math.max(0, (tempC - 32) / 30)) : 1;
            const tundra = Math.max(0, Math.min(1, (absLat - (iceCapLatThreshold - 0.22)) / 0.2));
            // green
            let gr = 38 + vegNoise * 26, gg = 92 + vegNoise * 46, gb = 44 + vegNoise * 16;
            // desert / dry rock
            const dr = 196 + vegNoise * 20, dg = 160 + vegNoise * 16, db = 108 + vegNoise * 10;
            gr = gr * (1 - dryness) + dr * dryness;
            gg = gg * (1 - dryness) + dg * dryness;
            gb = gb * (1 - dryness) + db * dryness;
            // tundra
            r = Math.round(gr * (1 - tundra) + 150 * tundra);
            g = Math.round(gg * (1 - tundra) + 146 * tundra);
            b = Math.round(gb * (1 - tundra) + 128 * tundra);
            bumpVal = Math.floor(landHeight * 180);
          } else if (landHeight < 0.94 || tempC > 30) {
            // Highlands: from green foothills to brown rock
            const k = Math.min(1, (landHeight - 0.55) / 0.35);
            r = Math.round(70 * (1 - k) + 112 * k);
            g = Math.round(96 * (1 - k) + 88 * k);
            b = Math.round(56 * (1 - k) + 64 * k);
            bumpVal = Math.floor(landHeight * 220);
          } else {
            // Alpine Mountain Peaks / Snow Caps
            r = 240; g = 240; b = 245;
            bumpVal = 255;
          }

          // Generate night-side glowing city lights for habitable worlds!
          if (habitability.totalScore > 60 && landHeight > 0.08 && landHeight < 0.6 && !isPolarIce) {
            const cityNoise = n01(fbm3D(x * 25, y * 25, z * 25));
            if (cityNoise > 0.8) {
              nightVal = Math.min(255, Math.floor((cityNoise - 0.8) * 1600));
            }
          }
        }
      }

      // Fill Color
      colorData[idx] = r;
      colorData[idx + 1] = g;
      colorData[idx + 2] = b;
      colorData[idx + 3] = 255;

      // Fill Bump
      bumpData[idx] = bumpVal;
      bumpData[idx + 1] = bumpVal;
      bumpData[idx + 2] = bumpVal;
      bumpData[idx + 3] = 255;

      // Fill Specular
      specData[idx] = specVal;
      specData[idx + 1] = specVal;
      specData[idx + 2] = specVal;
      specData[idx + 3] = 255;

      // Fill Night Lights (Warm Amber/Golden City Lights)
      nightData[idx] = Math.min(255, nightVal * 1.0);
      nightData[idx + 1] = Math.min(255, nightVal * 0.75);
      nightData[idx + 2] = Math.min(255, nightVal * 0.3);
      nightData[idx + 3] = 255;

      // Fill Clouds (Multi-layered swirl cyclones)
      if (params.atmospherePressureAtm > 0.01) {
        const cloudSwirl = n01(fbm3D(x * 3.5 + y * 0.8, y * 3.5, z * 3.5 + x * 0.8, 5, 2.1, 0.55));
        const cloudDetail = n01(fbm3D(x * 10, y * 10, z * 10, 3, 2.0, 0.5));
        const cloudDensity = Math.min(1, (cloudSwirl * 0.7 + cloudDetail * 0.3) * (0.75 + cloudDensityMult * 0.25));

        const baseThreshold = layerMode === 'thin' ? 0.64 : layerMode === 'toxic' ? 0.36 : 0.5;
        const atmThreshold = Math.max(0.3, baseThreshold - Math.min(0.12, params.atmospherePressureAtm * 0.04));

        if (cloudDensity > atmThreshold) {
          // Soft edges so clouds read as clouds, not flat white patches
          const rawAlpha = Math.pow((cloudDensity - atmThreshold) / (1 - atmThreshold), 0.75) * cloudAlphaCap * 0.85;
          const alpha = Math.min(255, Math.max(0, Math.floor(rawAlpha)));
          cloudData[idx] = cloudR;
          cloudData[idx + 1] = cloudG;
          cloudData[idx + 2] = cloudB;
          cloudData[idx + 3] = alpha;
        } else {
          cloudData[idx + 3] = 0;
        }
      } else {
        cloudData[idx + 3] = 0;
      }
    }
  }

  colorCtx.putImageData(colorImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);
  specCtx.putImageData(specImg, 0, 0);
  nightCtx.putImageData(nightImg, 0, 0);
  cloudCtx.putImageData(cloudImg, 0, 0);

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.ClampToEdgeWrapping;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.ClampToEdgeWrapping;

  const specTex = new THREE.CanvasTexture(specCanvas);
  specTex.wrapS = THREE.RepeatWrapping;
  specTex.wrapT = THREE.ClampToEdgeWrapping;

  const nightTex = new THREE.CanvasTexture(nightCanvas);
  nightTex.wrapS = THREE.RepeatWrapping;
  nightTex.wrapT = THREE.ClampToEdgeWrapping;

  const cloudTex = new THREE.CanvasTexture(cloudCanvas);
  cloudTex.wrapS = THREE.RepeatWrapping;
  cloudTex.wrapT = THREE.ClampToEdgeWrapping;

  return {
    colorMap: colorTex,
    bumpMap: bumpTex,
    specularMap: specTex,
    nightMap: nightTex,
    cloudMap: cloudTex,
  };
}
