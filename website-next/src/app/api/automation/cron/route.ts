import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { getCronService } from '@/modules/automation/cron/CronService';

export async function GET() {
  try {
    const payload = await getPayloadClient();
    const cronService = getCronService(payload);
    const status = cronService.getStatus();

    return NextResponse.json({
      success: true,
      status
    });
  } catch (error) {
    console.error('Error getting cron status:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get cron status' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { action } = await request.json();

    if (!action || !['start', 'stop', 'execute'].includes(action)) {
      return NextResponse.json(
        { success: false, error: 'Invalid action. Must be start, stop, or execute' },
        { status: 400 }
      );
    }

    const payload = await getPayloadClient();
    const cronService = getCronService(payload);

    switch (action) {
      case 'start':
        cronService.start(5); // 5 minute intervals
        return NextResponse.json({
          success: true,
          message: 'Cron service started',
          status: cronService.getStatus()
        });

      case 'stop':
        cronService.stop();
        return NextResponse.json({
          success: true,
          message: 'Cron service stopped',
          status: cronService.getStatus()
        });

      case 'execute':
        await cronService.executeScheduledWorkflows();
        return NextResponse.json({
          success: true,
          message: 'Manual execution completed',
          status: cronService.getStatus()
        });

      default:
        return NextResponse.json(
          { success: false, error: 'Unknown action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Error managing cron service:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to manage cron service' },
      { status: 500 }
    );
  }
}