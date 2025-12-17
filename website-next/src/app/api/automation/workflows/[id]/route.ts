import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { convertWorkflowToPlan } from '@/modules/automation/utils/workflowConverter';

// GET /api/automation/workflows/[id] - Get single workflow
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const payload = await getPayloadClient();

    const workflow = await payload.findByID({
      collection: 'workflows',
      id,
    });

    if (!workflow) {
      return NextResponse.json(
        { error: 'Workflow not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(workflow);
  } catch (error) {
    console.error('Error fetching workflow:', error);
    return NextResponse.json(
      { error: 'Failed to fetch workflow' },
      { status: 500 }
    );
  }
}

// PUT /api/automation/workflows/[id] - Update workflow
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const payload = await getPayloadClient();
    const body = await request.json();

    const {
      name,
      description,
      triggerType,
      triggerConfig,
      uiState,
      active
    } = body;

    // Check if workflow exists
    const existingWorkflow = await payload.findByID({
      collection: 'workflows',
      id,
    });

    if (!existingWorkflow) {
      return NextResponse.json(
        { error: 'Workflow not found' },
        { status: 404 }
      );
    }

    // Prepare update data
    const updateData: any = {};

    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (triggerType !== undefined) updateData.triggerType = triggerType;
    if (triggerConfig !== undefined) updateData.triggerConfig = triggerConfig;
    if (active !== undefined) updateData.active = active;

    // If UI state is provided, convert to execution plan
    if (uiState) {
      try {
        updateData.uiState = uiState;
        updateData.steps = convertWorkflowToPlan(uiState);
      } catch (error) {
        console.error('Error converting workflow UI state:', error);
        return NextResponse.json(
          { error: 'Invalid workflow structure' },
          { status: 400 }
        );
      }
    }

    // Update workflow
    const workflow = await payload.update({
      collection: 'workflows',
      id,
      data: updateData
    });

    return NextResponse.json(workflow);
  } catch (error) {
    console.error('Error updating workflow:', error);
    return NextResponse.json(
      { error: 'Failed to update workflow' },
      { status: 500 }
    );
  }
}

// DELETE /api/automation/workflows/[id] - Delete workflow
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const payload = await getPayloadClient();

    // Check if workflow exists
    const workflow = await payload.findByID({
      collection: 'workflows',
      id,
    });

    if (!workflow) {
      return NextResponse.json(
        { error: 'Workflow not found' },
        { status: 404 }
      );
    }

    // Delete workflow
    await payload.delete({
      collection: 'workflows',
      id,
    });

    return NextResponse.json({
      success: true,
      message: 'Workflow deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting workflow:', error);
    return NextResponse.json(
      { error: 'Failed to delete workflow' },
      { status: 500 }
    );
  }
}