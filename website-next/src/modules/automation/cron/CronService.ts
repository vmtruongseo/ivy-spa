import { Payload } from 'payload';
import { executeScheduledWorkflowsCron } from './executeScheduledWorkflowsCron';

export class CronService {
  private payload: Payload;
  private intervalId: NodeJS.Timeout | null = null;
  private isRunning = false;

  constructor(payload: Payload) {
    this.payload = payload;
  }

  /**
   * Start the cron service with specified interval
   * @param intervalMinutes - How often to check for scheduled workflows (default: 5 minutes)
   */
  start(intervalMinutes: number = 5): void {
    if (this.isRunning) {
      this.payload.logger.warn('Cron service is already running');
      return;
    }

    this.isRunning = true;
    const intervalMs = intervalMinutes * 60 * 1000;

    this.payload.logger.info(`Starting cron service with ${intervalMinutes} minute intervals`);

    // Execute immediately on start
    this.executeScheduledWorkflows();

    // Then set up recurring execution
    this.intervalId = setInterval(() => {
      this.executeScheduledWorkflows();
    }, intervalMs);
  }

  /**
   * Stop the cron service
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    this.payload.logger.info('Cron service stopped');
  }

  /**
   * Execute scheduled workflows manually (for testing or immediate execution)
   */
  async executeScheduledWorkflows(): Promise<void> {
    try {
      await executeScheduledWorkflowsCron(this.payload);
    } catch (error) {
      this.payload.logger.error(`Error in cron execution: ${(error as Error).message}`);
    }
  }

  /**
   * Get the current status of the cron service
   */
  getStatus(): { isRunning: boolean; nextExecution?: Date } {
    return {
      isRunning: this.isRunning,
      nextExecution: this.intervalId ? new Date(Date.now() + 5 * 60 * 1000) : undefined, // Approximate next execution
    };
  }
}

// Singleton instance
let cronServiceInstance: CronService | null = null;

/**
 * Get or create the cron service instance
 */
export function getCronService(payload: Payload): CronService {
  if (!cronServiceInstance) {
    cronServiceInstance = new CronService(payload);
  }
  return cronServiceInstance;
}

/**
 * Initialize cron service for the application
 * This should be called during application startup
 */
export function initializeCronService(payload: Payload): void {
  const cronService = getCronService(payload);

  // Start cron service with 5-minute intervals
  cronService.start(5);

  // Graceful shutdown
  process.on('SIGINT', () => {
    cronService.stop();
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    cronService.stop();
    process.exit(0);
  });
}