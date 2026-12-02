import cors from 'cors';
import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './server/config/db.ts';
import { NGO } from './server/models/NGO.ts';
import { ensureChandigarhNGOsSeeded } from './server/services/seedChandigarhNGOs.ts';
import adminRoutes from './server/routes/adminRoutes.ts';
import authRoutes from './server/routes/authRoutes.ts';
import chatbotRoutes from './server/routes/chatbotRoutes.ts';
import donationRoutes from './server/routes/donationRoutes.ts';
import ngoRoutes from './server/routes/ngoRoutes.ts';
import requestRoutes from './server/routes/requestRoutes.ts';
import volunteerRoutes from './server/routes/volunteerRoutes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  await connectDB();

  const existingNgoCount = await NGO.countDocuments();
  if (existingNgoCount === 0) {
    const seeded = await ensureChandigarhNGOsSeeded();
    console.log(`Seeded ${seeded} initial Chandigarh NGO records.`);
  }

  const app = express();

// CORS configuration for Android and web
app.use(cors({
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '4mb' }));

  // REST API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/donations', donationRoutes);
  app.use('/api/ngos', ngoRoutes);
  app.use('/api/requests', requestRoutes);
  app.use('/api/volunteer', volunteerRoutes);
  app.use('/api/chatbot', chatbotRoutes);
  app.use('/api/admin', adminRoutes);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Unknown API route handler
  app.use('/api', (_req, res) => {
    res.status(404).json({ message: 'API endpoint not found.' });
  });

  const isProduction = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, 'dist');

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`AI-Based Food Donation System server running on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
