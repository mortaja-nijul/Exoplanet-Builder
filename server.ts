/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Express + Vite Server with Gemini AI Astrobiology Engine
 */

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini AI Client lazily/safely on server-side
  let aiClient: GoogleGenAI | null = null;
  function getGeminiClient(): GoogleGenAI {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('GEMINI_API_KEY environment variable is required');
      }
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
    return aiClient;
  }

  // ==========================================
  // API ENDPOINT: AI Speculative Astrobiology & Alien Life Probe
  // ==========================================
  app.post('/api/astrobiology', async (req, res) => {
    try {
      const { params, habitability } = req.body;
      if (!params || !habitability) {
        return res.status(400).json({ error: 'Missing planet parameters' });
      }

      const ai = getGeminiClient();

      const prompt = `Analyze this simulated exoplanet for speculative alien evolution and biosignatures:
Planet Name: ${params.planetName || 'Uncharted World'}
Star Type: ${params.starType}
Distance from Star: ${params.distanceAu} AU
Gravity: ${params.massEarth / Math.pow(params.radiusEarth, 2)} Gs
Surface Temperature: ${habitability.surfaceTempCelsius}°C
Atmospheric Pressure: ${params.atmospherePressureAtm} atm
Atmosphere Composition: Nitrogen=${params.atmosphereComposition.n2}%, Oxygen=${params.atmosphereComposition.o2}%, CO2=${params.atmosphereComposition.co2}%, Methane=${params.atmosphereComposition.ch4}%, H2O Vapor=${params.atmosphereComposition.h2o}%
Habitability Index Score: ${habitability.totalScore}/100
Classification: ${habitability.classification}

Based strictly on planetary physics and biochemistry, evaluate if alien life or biogenic activity could exist here. Provide structured scientific findings and speculative species taxonomy.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          systemInstruction:
            'You are an expert Exoplanet Astrobiologist and SETI Research Director for a Science Museum Exhibit. Provide creative yet scientifically plausible analyses of alien ecology and atmospheric biosignatures.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              hasLife: { type: Type.BOOLEAN },
              lifeType: { type: Type.STRING },
              ecosystemDescription: { type: Type.STRING },
              biosignatureGases: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              setiSignalPotential: { type: Type.STRING },
              alienTaxonomy: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    speciesName: { type: Type.STRING },
                    habitat: { type: Type.STRING },
                    metabolism: { type: Type.STRING },
                    adaptation: { type: Type.STRING },
                  },
                  required: ['speciesName', 'habitat', 'metabolism', 'adaptation'],
                },
              },
            },
            required: [
              'hasLife',
              'lifeType',
              'ecosystemDescription',
              'biosignatureGases',
              'setiSignalPotential',
              'alienTaxonomy',
            ],
          },
        },
      });

      if (!response.text) {
        throw new Error('No response text received from Gemini');
      }

      const parsedData = JSON.parse(response.text.trim());
      return res.json({ success: true, data: parsedData });
    } catch (err: any) {
      console.error('Astrobiology API error:', err);
      return res.status(500).json({
        success: false,
        error: err.message || 'Failed to generate astrobiology probe report',
      });
    }
  });

  // Vite middleware for development vs static build serving for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Exoplanet Builder Server running on http://localhost:${PORT}`);
  });
}

startServer();
