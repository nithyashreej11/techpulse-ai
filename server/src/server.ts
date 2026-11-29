import { createApp } from './app';
import { connectDB } from './config/db';
import { ENV } from './config/env';
import { seedInitialData } from './services/seed/seedData';
import { cronService } from './services/scheduler/cronService';

const startServer = async (): Promise<void> => {
  console.log('==================================================');
  console.log('      TechPulse AI – Server Initializing');
  console.log('==================================================');

  // 1. Connect to MongoDB Atlas
  await connectDB();

  // 2. Verify and Seed Initial Datasets
  try {
    await seedInitialData();
  } catch (seedErr: any) {
    console.error('[Seed Error] Non-fatal seeding warning:', seedErr.message);
  }

  // 3. Initialize 7:00 AM IST Cron Scheduler
  cronService.initScheduler();

  // 4. Start Express Server
  const app = createApp();
  const server = app.listen(ENV.PORT, () => {
    console.log(`[TechPulse AI Server] Running on http://localhost:${ENV.PORT}`);
    console.log(`[TechPulse AI Server] Environment: ${ENV.NODE_ENV}`);
    console.log(`[TechPulse AI Server] AI Provider: Groq (${ENV.GROQ_MODEL})`);
  });

  const shutdown = async () => {
    console.log('[TechPulse AI Server] Shutting down gracefully...');
    server.close(() => {
      console.log('[TechPulse AI Server] HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
};

startServer().catch((err) => {
  console.error('[TechPulse AI Server] Fatal startup error:', err);
  process.exit(1);
});
