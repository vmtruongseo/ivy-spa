import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { convertWorkflowToPlan } from '@/modules/automation/utils/workflowConverter';
import { WorkflowValidator } from '@/modules/automation/services/WorkflowValidator';

// GET /api/automation/workflows - List workflows
export async function GET(request: NextRequest) {
  try {
    const payload = await getPayloadClient();
    const { searchParams } = new URL(request.url);

    const limit = parseInt(searchParams.get('limit') || '50');
    const page = parseInt(searchParams.get('page') || '1');
    const active = searchParams.get('active');
    const triggerType = searchParams.get('triggerType');

    const where: any = {};

    if (active !== null) {
      where.active = {
        equals: active === 'true'
      };
    }

    if (triggerType) {
      where.triggerType = {
        equals: triggerType
      };
    }

    const workflows = await payload.find({
      collection: 'workflows',
      where,
      limit,
      page,
      sort: '-updatedAt',
    });

    return NextResponse.json(workflows);
  } catch (error) {
    console.error('Error fetching workflows:', error);
    return NextResponse.json(
      { error: 'Failed to fetch workflows' },
      { status: 500 }
    );
  }
}

// POST /api/automation/workflows - Create new workflow
export async function POST(request: NextRequest) {
  try {
    const payload = await getPayloadClient();
    const body = await request.json();

    const {
      name,
      description,
      triggerType,
      triggerConfig,
      uiState,
      active = false,
      schedule
    } = body;

    // Validate required fields
    if (!name || !triggerType || !uiState) {
      return NextResponse.json(
        { error: 'Missing required fields: name, triggerType, uiState' },
        { status: 400 }
      );
    }

    // Convert UI state to execution plan
    let steps;
    try {
      steps = convertWorkflowToPlan(uiState);
    } catch (error) {
      console.error('Error converting workflow UI state:', error);
      return NextResponse.json(
        { error: 'Invalid workflow structure' },
        { status: 400 }
      );
    }

    // Prepare workflow data for validation
    const workflowData = {
      name,
      description,
      triggerType,
      triggerConfig,
      uiState,
      steps,
      active,
      schedule
    };

    // Validate workflow
    const validator = new WorkflowValidator(payload);
    const validationResult = await validator.validateWorkflow(workflowData);

    if (!validationResult.isValid) {
      return NextResponse.json(
        {
          error: 'Workflow validation failed',
          validation: validationResult
        },
        { status: 400 }
      );
    }

    // Log warnings if any
    if (validationResult.warnings.length > 0) {
      console.warn('Workflow validation warnings:', validationResult.warnings);
    }

    // Create workflow
    const workflow = await payload.create({
      collection: 'workflows',
      data: {
        ...workflowData,
        steps: steps as any // Cast to any to match PayloadCMS schema
      }
    });

    return NextResponse.json({
      ...workflow,
      validation: validationResult
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating workflow:', error);
    return NextResponse.json(
      { error: 'Failed to create workflow' },
      { status: 500 }
    );
  }
}