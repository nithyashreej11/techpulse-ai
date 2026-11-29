import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { standardRateLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';

// Route Imports
import authRoutes from './routes/authRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import newsRoutes from './routes/newsRoutes';
import modelsRoutes from './routes/modelsRoutes';
import learningRoutes from './routes/learningRoutes';
import discoveryRoutes from './routes/discoveryRoutes';
import chatRoutes from './routes/chatRoutes';
import companyRoutes from './routes/companyRoutes';
import careerRoutes from './routes/careerRoutes';
import searchRoutes from './routes/searchRoutes';
import pkmRoutes from './routes/pkmRoutes';

export const createApp = (): Application => {
  const app: Application = express();

  // Security Middleware
  app.use(helmet({
    contentSecurityPolicy: false, // Allow PWA assets and cross-origin resource embedding
    crossOriginEmbedderPolicy: false
  }));

  // CORS Middleware
  app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-cron-secret']
  }));

  // Body Parsing Middleware
  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Global Rate Limiting
  app.use(standardRateLimiter);

  // Health Check Endpoint
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({
      status: 'healthy',
      app: 'TechPulse AI API',
      version: '1.0.0',
      timestamp: new Date().toISOString()
    });
  });

  // API Route Mounting
  app.use('/api/auth', authRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/news', newsRoutes);
  app.use('/api/models', modelsRoutes);
  app.use('/api/learning', learningRoutes);
  app.use('/api/discovery', discoveryRoutes);
  app.use('/api/chat', chatRoutes);
  app.use('/api/companies', companyRoutes);
  app.use('/api/careers', careerRoutes);
  app.use('/api/search', searchRoutes);
  app.use('/api/pkm', pkmRoutes);

  // 404 Route Handler
  app.use((req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: `Route not found: ${req.method} ${req.originalUrl}`
    });
  });

  // Centralized Error Handling
  app.use(errorHandler);

  return app;
};
