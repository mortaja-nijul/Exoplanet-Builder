/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * EXOPLANET BUILDER - Express + Vite server
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { runAstrobiologyProbe, ProbeInputError } from './api/astrobiology';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // ==========================================
  // API ENDPOINT: Bio-Probe report (same code as the Vercel function)
  // ==========================================
  app.post('/api/astrobiology', async (req, res) => {
    try {
      const data = await runAstrobiologyProbe(req.body);
      return res.json({ success: true, data });
    } catch (err: any) {
      const status = err instanceof ProbeInputError ? 400 : 500;
      if (status === 500) console.error('Astrobiology API error:', err);
      return res.status(status).json({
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
