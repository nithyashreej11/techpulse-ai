import { connectDB } from '../config/db';
import { newsIngestionService } from '../services/ingestion/newsIngestionService';
import mongoose from 'mongoose';

async function run() {
  console.log('[Script] Connecting to MongoDB...');
  await connectDB();
  console.log('[Script] Executing news ingestion...');
  const stats = await newsIngestionService.ingestAll(10);
  console.log('[Script] Ingestion completed:', stats);
  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error('[Script] Ingestion script error:', err);
  process.exit(1);
});
