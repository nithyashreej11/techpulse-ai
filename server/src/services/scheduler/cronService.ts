import cron from 'node-cron';
import { newsIngestionService } from '../ingestion/newsIngestionService';

export class CronService {
  private isRunning: boolean = false;

  initScheduler(): void {
    // 7:00 AM IST is 01:30 AM UTC (cron: 30 1 * * *)
    const cronSchedule = '30 1 * * *';
    console.log(`[CronService] Initializing automated daily news ingestion at 7:00 AM IST (${cronSchedule} UTC)`);

    cron.schedule(cronSchedule, async () => {
      console.log('[CronService] 7:00 AM IST trigger activated. Executing ingestion pipeline...');
      await this.runManualIngestion();
    });
  }

  async runManualIngestion(): Promise<{ processed: number; inserted: number; duplicatesSkipped: number }> {
    if (this.isRunning) {
      console.warn('[CronService] Ingestion already in progress, skipping overlapping run.');
      return { processed: 0, inserted: 0, duplicatesSkipped: 0 };
    }

    this.isRunning = true;
    try {
      const stats = await newsIngestionService.ingestAll(12);
      return stats;
    } finally {
      this.isRunning = false;
    }
  }
}

export const cronService = new CronService();
