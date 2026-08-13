/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Photorealistic 3D Planet Texture Generator
 */

import * as THREE from 'three';
import { ExoplanetParams, HabitabilityBreakdown } from '../types';
import { fbm3D } from './proceduralNoise';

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

  // Water level threshold based on H2O abundance
  const waterLevel = h2o > 0.05 ? 0.48 - Math.min(0.2, h2o * 0.15) : 1.0;

  // Ice Cap Extent based on temperature
  const iceCapLatThreshold = tempC < -30 ? 0.2 : tempC < 0 ? 0.45 : tempC < 30 ? 0.72 : 0.95;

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

      // Primary continent elevation noise (large scale)
      const nBase = fbm3D(x * 1.8, y * 1.8, z * 1.8, 6, 2.0, 0.5);
      // Secondary detail noise for mountain ranges & coastlines
      const nDetail = fbm3D(x * 6.0, y * 6.0, z * 6.0, 4, 2.2, 0.5);
      
      // Combined terrain height (0 to 1)
      let elevation = nBase * 0.75 + nDetail * 0.25;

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
        if (elevation < waterLevel * 0.8) {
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
      } else {
        // Terran / Earth-Like / Desert Planet
        if (elevation < waterLevel) {
          // Ocean / Water Body
          const depth = (waterLevel - elevation) / waterLevel;
          if (depth < 0.12) {
            // Shallow Reef / Coastal turquoise waters
            r = 0; g = 200; b = 210;
          } else if (depth < 0.35) {
            // Continental Shelf Aqua Blue
            r = 0; g = 119; b = 182;
          } else {
            // Abyssal Deep Navy Blue
            r = 2; g = 24; b = 60;
          }
          specVal = 255; // High mirror specular reflection on oceans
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
          } else if (landHeight < 0.08) {
            // Coastal Sandy Beach / Savannah
            r = 225; g = 190; b = 135;
            bumpVal = 40;
          } else if (landHeight < 0.55) {
            // Vegetation / Forests / Grasslands
            if (h2o > 0.3 && o2 > 10) {
              // Rich Lush Green Forests
              const vegNoise = fbm3D(x * 12, y * 12, z * 12);
              r = 30 + Math.floor(vegNoise * 20);
              g = 120 + Math.floor(vegNoise * 40);
              b = 50 + Math.floor(vegNoise * 20);
            } else {
              // Arid Savannah Ochre
              r = 180; g = 140; b = 90;
            }
            bumpVal = Math.floor(landHeight * 180);
          } else if (landHeight < 0.82) {
            // Highlands / Brown Mountain Slopes
            r = 110; g = 85; b = 60;
            bumpVal = Math.floor(landHeight * 220);
          } else {
            // Alpine Mountain Peaks / Snow Caps
            r = 240; g = 240; b = 245;
            bumpVal = 255;
          }

          // Generate night-side glowing city lights for habitable worlds!
          if (habitability.totalScore > 60 && landHeight > 0.08 && landHeight < 0.6 && !isPolarIce) {
            const cityNoise = fbm3D(x * 25, y * 25, z * 25);
            if (cityNoise > 0.68) {
              nightVal = Math.floor((cityNoise - 0.68) * 3000);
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
        const cloudSwirl = fbm3D(x * 3.5 + y * 0.8, y * 3.5, z * 3.5 + x * 0.8, 5, 2.1, 0.55);
        const cloudDetail = fbm3D(x * 10, y * 10, z * 10, 3, 2.0, 0.5);
        const cloudDensity = (cloudSwirl * 0.7 + cloudDetail * 0.3) * cloudDensityMult;

        const baseThreshold = layerMode === 'thin' ? 0.52 : layerMode === 'toxic' ? 0.22 : 0.35;
        const atmThreshold = Math.max(0.12, baseThreshold - params.atmospherePressureAtm * 0.1);

        if (cloudDensity > atmThreshold) {
          const rawAlpha = ((cloudDensity - atmThreshold) / (1 - atmThreshold)) * cloudAlphaCap;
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
