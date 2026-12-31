/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Bio-Probe request
 * Used as a Vercel function at /api/astrobiology and by server.ts when the
 * app runs on its own Express server. The API key stays on the server.
 */

import { GoogleGenAI, Type } from '@google/genai';

let client: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is required');
  }
  if (!client) client = new GoogleGenAI({ apiKey });
  return client;
}

export class ProbeInputError extends Error {}

export async function runAstrobiologyProbe(body: any) {
  const { params, habitability } = body || {};
  if (!params || !habitability) {
    throw new ProbeInputError('Missing planet parameters');
  }

  const gemini = getClient();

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

  const response = await gemini.models.generateContent({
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

  return JSON.parse(response.text.trim());
}

// Vercel serverless function
export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }
  try {
    const data = await runAstrobiologyProbe(req.body);
    return res.status(200).json({ success: true, data });
  } catch (err: any) {
    const status = err instanceof ProbeInputError ? 400 : 500;
    if (status === 500) console.error('Astrobiology API error:', err);
    return res.status(status).json({
      success: false,
      // Keep server details in the logs; show visitors a plain message.
      error:
        status === 400
          ? err.message
          : 'The Bio-Probe is not available right now. Please try again later.',
    });
  }
}
