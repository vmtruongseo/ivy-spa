import { NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { handleEventTrigger } from '@/modules/automation/triggers/eventListener';

export async function POST(
  req: Request,
  { params }: { params: { workflowId: string } }
) {
  try {
    const { workflowId } = params;
    const body = await req.json();
    const payload = await getPayloadClient();

    // 1. Verify Workflow exists and is active
    const workflow = await payload.findByID({
      collection: 'workflows',
      id: workflowId,
    });

    if (!workflow || !workflow.active) {
      return NextResponse.json({ error: 'Workflow not found or inactive' }, { status: 404 });
    }

    // 2. Verify Trigger Type
    if ((workflow.triggerType as string) !== 'webhook') {
      return NextResponse.json({ error: 'Workflow is not configured for webhook trigger' }, { status: 400 });
    }

    // 3. Trigger Execution
    // We reuse the event listener logic, treating this as a special event
    // Or we can call the engine directly. 
    // Let's use a specific event name convention for webhooks: "webhook.<workflowId>"
    
    await handleEventTrigger(payload, `webhook.${workflowId}`, body);

    return NextResponse.json({ success: true, message: 'Workflow triggered' });
  } catch (error) {
    console.error('Webhook Trigger Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(
  req: Request,
  { params }: { params: { workflowId: string } }
) {
    // Support GET for simple pings or query param triggers
    const { workflowId } = params;
    const url = new URL(req.url);
    const queryParams = Object.fromEntries(url.searchParams.entries());
    
    const payload = await getPayloadClient();
    
    try {
        const workflow = await payload.findByID({
            collection: 'workflows',
            id: workflowId,
        });

        if (!workflow || !workflow.active) {
            return NextResponse.json({ error: 'Workflow not found or inactive' }, { status: 404 });
        }

        if ((workflow.triggerType as string) !== 'webhook') {
            return NextResponse.json({ error: 'Workflow is not configured for webhook trigger' }, { status: 400 });
        }

        await handleEventTrigger(payload, `webhook.${workflowId}`, queryParams);

        return NextResponse.json({ success: true, message: 'Workflow triggered via GET' });
    } catch (error) {
        console.error('Webhook GET Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
