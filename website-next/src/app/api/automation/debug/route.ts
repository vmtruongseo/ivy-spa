/**
 * Workflow Debugging API
 *
 * Created: December 2025
 *
 * @module automation/api/debug
 */

import { NextRequest, NextResponse } from 'next/server';
import { WorkflowDebugger } from '@/modules/automation/services/WorkflowDebugger';
import type { WorkflowStep } from '@/modules/automation/types';
import { WorkflowEngine } from '@/modules/automation/engine/WorkflowEngine';
import { getPayloadClient } from '@/lib/payload';

export async function POST(request: NextRequest) {
  try {
    const { action, workflowId, stepId, sessionId } = await request.json();

    switch (action) {
      case 'start_session': {
        if (!workflowId) {
          return NextResponse.json(
            { error: 'workflowId is required' },
            { status: 400 }
          );
        }

        const payload = await getPayloadClient();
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

        const session = WorkflowDebugger.startDebugSession(workflow);
        return NextResponse.json({ session });
      }

      case 'execute_step': {
        if (!sessionId || !stepId) {
          return NextResponse.json(
            { error: 'sessionId and stepId are required' },
            { status: 400 }
          );
        }

        const session = WorkflowDebugger.getDebugSession(sessionId);
        if (!session) {
          return NextResponse.json(
            { error: 'Debug session not found' },
            { status: 404 }
          );
        }

        const payload = await getPayloadClient();
        const workflow = await payload.findByID({
          collection: 'workflows',
          id: session.workflowId,
        });

        if (!workflow) {
          return NextResponse.json(
            { error: 'Workflow not found' },
            { status: 404 }
          );
        }

        // Find the step in workflow
        const steps = Array.isArray(workflow.steps) ? workflow.steps : [];
        const stepData = steps.find((s: any) => s.id === stepId);
        if (!stepData) {
          return NextResponse.json(
            { error: 'Step not found in workflow' },
            { status: 404 }
          );
        }

        // Create a proper WorkflowStep object for debugging
        const step: WorkflowStep = {
          id: (stepData as any).id || stepId,
          actionId: (stepData as any).actionId || (stepData as any).type || 'unknown',
          params: (stepData as any).params || (stepData as any).config || {},
        };

        const engine = new WorkflowEngine(payload);

        // Create execution context
        const context = {
          step,
          previousResults: session.stepResults,
          variables: session.variables,
          debugSession: session,
        };

        const result = await WorkflowDebugger.executeStepDebug(context, async (step, context) => {
          // Execute step logic here
          // This would need to be implemented based on your step execution logic
          return { success: true, output: 'Step executed' };
        });

        return NextResponse.json({ result });
      }

      case 'add_breakpoint': {
        if (!sessionId || !stepId) {
          return NextResponse.json(
            { error: 'sessionId and stepId are required' },
            { status: 400 }
          );
        }

        const success = WorkflowDebugger.addBreakpoint(sessionId, stepId);
        return NextResponse.json({ success });
      }

      case 'remove_breakpoint': {
        if (!sessionId || !stepId) {
          return NextResponse.json(
            { error: 'sessionId and stepId are required' },
            { status: 400 }
          );
        }

        const success = WorkflowDebugger.removeBreakpoint(sessionId, stepId);
        return NextResponse.json({ success });
      }

      case 'resume_session': {
        if (!sessionId) {
          return NextResponse.json(
            { error: 'sessionId is required' },
            { status: 400 }
          );
        }

        const success = WorkflowDebugger.resumeDebugSession(sessionId);
        return NextResponse.json({ success });
      }

      case 'end_session': {
        if (!sessionId) {
          return NextResponse.json(
            { error: 'sessionId is required' },
            { status: 400 }
          );
        }

        const session = WorkflowDebugger.endDebugSession(sessionId);
        if (!session) {
          return NextResponse.json(
            { error: 'Session not found' },
            { status: 404 }
          );
        }

        const report = WorkflowDebugger.generateExecutionReport(session);
        return NextResponse.json({ session, report });
      }

      case 'get_session': {
        if (!sessionId) {
          return NextResponse.json(
            { error: 'sessionId is required' },
            { status: 400 }
          );
        }

        const session = WorkflowDebugger.getDebugSession(sessionId);
        if (!session) {
          return NextResponse.json(
            { error: 'Session not found' },
            { status: 404 }
          );
        }

        return NextResponse.json({ session });
      }

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Debug API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    const sessionId = searchParams.get('sessionId');

    if (action === 'test_scenarios') {
      const scenarios = WorkflowDebugger.getTestScenarios();
      return NextResponse.json({ scenarios });
    }

    if (action === 'session_progress' && sessionId) {
      // This should be for debug sessions, not wizard sessions
      const session = WorkflowDebugger.getDebugSession(sessionId);
      if (!session) {
        return NextResponse.json({ error: 'Session not found' }, { status: 404 });
      }

      const progress = {
        currentStep: 0, // Debug sessions don't have steps like wizards
        totalSteps: session.stepResults.length,
        completedSteps: session.stepResults.filter(r => r.success).length,
        hasErrors: session.stepResults.some(r => !r.success),
      };

      return NextResponse.json({ progress });
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Debug API GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}