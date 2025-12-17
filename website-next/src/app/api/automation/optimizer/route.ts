/**
 * Workflow Optimization API
 *
 * Created: December 2025
 *
 * @module automation/api/optimizer
 */

import { NextRequest, NextResponse } from 'next/server';
import { WorkflowOptimizer } from '@/modules/automation/services/WorkflowOptimizer';
import { getPayloadClient } from '@/lib/payload';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    const workflowId = searchParams.get('workflowId');

    const payload = await getPayloadClient();

    switch (action) {
      case 'optimization_plan': {
        if (!workflowId) {
          return NextResponse.json(
            { error: 'workflowId is required' },
            { status: 400 }
          );
        }

        // Get workflow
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

        // Get workflow executions
        const executions = await payload.find({
          collection: 'workflow-executions',
          where: {
            workflow: {
              equals: workflowId,
            },
          },
          limit: 1000,
        });

        // Extract execution results
        const executionResults = executions.docs.map(doc => {
          const context = doc.context as any;
          return context?.stepResults || [];
        }).filter(results => results.length > 0);

        const optimizationPlan = await WorkflowOptimizer.getInstance().generateOptimizationPlan(
          workflowId,
          workflow,
          executionResults
        );

        return NextResponse.json({ optimizationPlan });
      }

      case 'quick_wins': {
        // Get all workflows and find optimization opportunities
        const workflows = await payload.find({
          collection: 'workflows',
          limit: 50,
        });

        const quickWins: any[] = [];

        for (const workflow of workflows.docs) {
          const executions = await payload.find({
            collection: 'workflow-executions',
            where: {
              workflow: {
                equals: workflow.id,
              },
            },
            limit: 500,
          });

          const executionResults = executions.docs.map(doc => {
            const context = doc.context as any;
            return context?.stepResults || [];
          }).filter(results => results.length > 0);

          if (executionResults.length > 0) {
            const plan = await WorkflowOptimizer.getInstance().generateOptimizationPlan(
              workflow.id,
              workflow,
              executionResults
            );

            quickWins.push(...plan.quickWins.map(rec => ({
              ...rec,
              workflowId: workflow.id,
              workflowName: workflow.name,
            })));
          }
        }

        // Sort by priority and limit to top 10
        quickWins.sort((a, b) => {
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          const aPriority = priorityOrder[a.priority as keyof typeof priorityOrder] || 0;
          const bPriority = priorityOrder[b.priority as keyof typeof priorityOrder] || 0;
          return bPriority - aPriority;
        });

        return NextResponse.json({ quickWins: quickWins.slice(0, 10) });
      }

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Optimizer API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { action, workflowId, recommendationId } = await request.json();

    switch (action) {
      case 'auto_optimize': {
        if (!workflowId || !recommendationId) {
          return NextResponse.json(
            { error: 'workflowId and recommendationId are required' },
            { status: 400 }
          );
        }

        const result = await WorkflowOptimizer.getInstance().autoOptimize(workflowId, recommendationId);

        return NextResponse.json({ result });
      }

      case 'validate_optimization': {
        const { beforeMetrics, afterMetrics } = await request.json();

        if (!workflowId || !recommendationId || !beforeMetrics || !afterMetrics) {
          return NextResponse.json(
            { error: 'workflowId, recommendationId, beforeMetrics, and afterMetrics are required' },
            { status: 400 }
          );
        }

        const validation = await WorkflowOptimizer.getInstance().validateOptimization(
          workflowId,
          recommendationId,
          beforeMetrics,
          afterMetrics
        );

        return NextResponse.json({ validation });
      }

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Optimizer API POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}