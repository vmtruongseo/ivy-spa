import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { WorkflowEngine } from '@/modules/automation/engine/WorkflowEngine';
import { convertWorkflowToPlan } from '@/modules/automation/utils/workflowConverter';
import type { WorkflowUIState } from '@/modules/automation/utils/workflowConverter';
import type { WorkflowExecutionPlan } from '@/modules/automation/types';

export async function POST(
  request: NextRequest,
  { params }: { params: { workflowId: string } }
) {
  try {
    const { workflowId } = params;
    const payload = await getPayloadClient();

    // 1. Validate workflow exists and is active
    const workflow = await payload.findByID({
      collection: 'workflows',
      id: workflowId,
    });

    if (!workflow) {
      return NextResponse.json(
        { error: 'Workflow not found' },
        { status: 404 }
      );
    }

    if (!workflow.active) {
      return NextResponse.json(
        { error: 'Workflow is not active' },
        { status: 400 }
      );
    }

    // 2. Parse request body for input data
    const body = await request.json().catch(() => ({}));
    const { inputData = {}, testMode = false } = body;

    // 3. Create execution record
    const execution = await payload.create({
      collection: 'workflow-executions',
      data: {
        workflow: workflowId,
        status: 'running',
        triggerData: {
          type: 'manual',
          inputData,
          testMode,
          timestamp: new Date().toISOString(),
        },
        startedAt: new Date().toISOString(),
        logs: [{
          timestamp: new Date().toISOString(),
          message: 'Manual execution started',
          level: 'info',
          details: { inputData, testMode }
        }]
      },
    });

    // 4. Convert workflow UI state to execution plan
    let executionPlan;
    try {
      if (workflow.uiState) {
        executionPlan = convertWorkflowToPlan(workflow.uiState as unknown as WorkflowUIState);
      } else if (workflow.steps) {
        // Fallback to stored steps if UI state not available
        executionPlan = workflow.steps;
      } else {
        throw new Error('No workflow steps found');
      }
    } catch (error) {
      console.error('Error converting workflow to execution plan:', error);

      // Update execution status to failed
      await payload.update({
        collection: 'workflow-executions',
        id: execution.id,
        data: {
          status: 'failed',
          completedAt: new Date().toISOString(),
          error: {
            message: 'Failed to convert workflow to execution plan',
            details: (error as Error).message
          },
          logs: [{
            timestamp: new Date().toISOString(),
            message: 'Failed to convert workflow to execution plan',
            level: 'error',
            details: { error: (error as Error).message }
          }]
        }
      });

      return NextResponse.json(
        { error: 'Invalid workflow structure' },
        { status: 400 }
      );
    }

    // 5. Execute workflow
    const engine = new WorkflowEngine(payload);
    let executionResult;

    try {
      executionResult = await engine.execute(executionPlan as WorkflowExecutionPlan, {
        type: 'manual',
        inputData,
        testMode,
        executionId: execution.id,
        workflowId,
        timestamp: new Date().toISOString(),
      });

      // 6. Update execution record with success
      await payload.update({
        collection: 'workflow-executions',
        id: execution.id,
        data: {
          status: 'completed',
          completedAt: new Date().toISOString(),
          context: executionResult,
          logs: [{
            timestamp: new Date().toISOString(),
            message: 'Workflow execution completed successfully',
            level: 'info',
            details: { result: executionResult }
          }]
        }
      });

      return NextResponse.json({
        success: true,
        executionId: execution.id,
        status: 'completed',
        result: executionResult,
        message: 'Workflow executed successfully'
      });

    } catch (executionError) {
      console.error('Workflow execution error:', executionError);

      // Update execution record with failure
      await payload.update({
        collection: 'workflow-executions',
        id: execution.id,
        data: {
          status: 'failed',
          completedAt: new Date().toISOString(),
          error: {
            message: (executionError as Error).message,
            stack: (executionError as Error).stack
          },
          logs: [{
            timestamp: new Date().toISOString(),
            message: `Workflow execution failed: ${(executionError as Error).message}`,
            level: 'error',
            details: { error: (executionError as Error).message, stack: (executionError as Error).stack }
          }]
        }
      });

      return NextResponse.json(
        {
          error: 'Workflow execution failed',
          executionId: execution.id,
          details: (executionError as Error).message
        },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Manual workflow execution error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET endpoint to check execution status
export async function GET(
  request: NextRequest,
  { params }: { params: { workflowId: string } }
) {
  try {
    const { workflowId } = params;
    const payload = await getPayloadClient();

    // Get the latest execution for this workflow
    const executions = await payload.find({
      collection: 'workflow-executions',
      where: {
        workflow: {
          equals: workflowId
        }
      },
      sort: '-createdAt',
      limit: 1,
    });

    if (!executions.docs.length) {
      return NextResponse.json(
        { error: 'No executions found for this workflow' },
        { status: 404 }
      );
    }

    const execution = executions.docs[0];

    return NextResponse.json({
      executionId: execution.id,
      status: execution.status,
      startedAt: execution.startedAt,
      completedAt: execution.completedAt,
      result: execution.context,
      error: execution.error,
      logs: execution.logs
    });

  } catch (error) {
    console.error('Error fetching execution status:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}