import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { WorkflowValidator } from '@/modules/automation/services/WorkflowValidator';

export async function POST(request: NextRequest) {
  try {
    const workflowData = await request.json();

    if (!workflowData) {
      return NextResponse.json(
        { success: false, error: 'Workflow data is required' },
        { status: 400 }
      );
    }

    const payload = await getPayloadClient();
    const validator = new WorkflowValidator(payload);

    const validationResult = await validator.validateWorkflow(workflowData);

    return NextResponse.json({
      success: true,
      validation: validationResult
    });
  } catch (error) {
    console.error('Error validating workflow:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to validate workflow' },
      { status: 500 }
    );
  }
}