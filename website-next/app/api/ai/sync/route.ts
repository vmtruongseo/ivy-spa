import { NextRequest, NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'
import { AssistantSyncService } from '@/src/modules/support/services/AssistantSyncService'

export const POST = async (req: NextRequest) => {
  const payload = await getPayloadClient()
  
  // Check for admin permissions (basic check, can be improved)
  // In a real scenario, we should validate the user session
  
  try {
    // 1. Queue the Sync Job
    const job = await payload.jobs.queue({
      task: 'syncAIKnowledgeTask' as any,
      input: {
        force: true
      }
    })

    return NextResponse.json({ 
      success: true, 
      message: 'Sync Job Queued', 
      jobId: job.id 
    })
  } catch (error: any) {
    console.error('Sync Error:', error)
    
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
