import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { isUsingMemoryDB } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/auth.js';
import studentRoutes from './routes/students.js';
import opportunityRoutes from './routes/opportunities.js';
import talentRoutes from './routes/talent.js';
import connectionRoutes from './routes/connections.js';
import projectRoutes from './routes/projects.js';
import portfolioRoutes from './routes/portfolio.js';
import notificationRoutes from './routes/notifications.js';
import organizerRoutes from './routes/organizer.js';
import adminRoutes from './routes/admin.js';
import reportRoutes from './routes/reports.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (env.corsOrigin.includes('*') || env.corsOrigin.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`Origin ${origin} not allowed by CORS`));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const state = mongoose.connection.readyState;
    res.status(state === 1 ? 200 : 503).json({
      status: state === 1 ? 'ok' : 'degraded',
      database: state === 1 ? 'connected' : 'disconnected',
      mode: isUsingMemoryDB() ? 'memory' : 'atlas',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/students', studentRoutes);
  app.use('/api/opportunities', opportunityRoutes);
  app.use('/api/talent', talentRoutes);
  app.use('/api/connections', connectionRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/portfolio', portfolioRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/organizer', organizerRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/reports', reportRoutes);

  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use(errorHandler);
  return app;
}
