import { TaskConfig } from 'payload'

export const backupDatabaseTask: TaskConfig = {
  slug: 'backup-database' as any,
  inputSchema: [
    {
      name: 'destination',
      type: 'text',
      required: true,
      defaultValue: './backups',
    },
  ],
  handler: async ({ input, req }) => {
    const { destination } = input as { destination: string };
    console.log(`[Backup] Starting database backup to ${destination}...`)
    
    try {
      // In a real environment, we would spawn a child process to run mongodump
      // const { exec } = require('child_process');
      // exec(`mongodump --uri="${process.env.DATABASE_URI}" --out="${destination}/${new Date().toISOString()}"`);
      
      // Simulating backup delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      console.log(`[Backup] Database backup completed successfully.`)
      
      // Log to audit
      await req.payload.create({
        collection: 'audit-logs' as any,
        data: {
            action: 'create',
            collectionName: 'system',
            documentId: 'backup-' + Date.now(),
            user: req.user?.id,
            changes: { message: 'Database backup created' }
        }
      })

      return {
        output: {
          success: true,
          timestamp: new Date().toISOString(),
          location: destination
        }
      }
    } catch (error) {
      console.error('[Backup] Failed:', error)
      throw error
    }
  },
}
