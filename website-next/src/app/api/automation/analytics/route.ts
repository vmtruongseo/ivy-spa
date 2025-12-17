/**
 * Workflow Analytics API
 *
 * Created: December 2025
 *
 * @module automation/api/analytics
 */

import { NextRequest, NextResponse } from 'next/server';
import { WorkflowAnalytics } from '@/modules/automation/services/WorkflowAnalytics';
import { getPayloadClient } from '@/lib/payload';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    const workflowId = searchParams.get('workflowId');
    const days = parseInt(searchParams.get('days') || '30');

    const payload = await getPayloadClient();

    switch (action) {
      case 'performance_report': {
        if (!workflowId) {
          return NextResponse.json(
            { error: 'workflowId is required' },
            { status: 400 }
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

        // Extract execution results from stored data
        const executionResults = executions.docs.map(doc => {
          const context = doc.context as any;
          return context?.stepResults || [];
        }).filter(results => results.length > 0);

        const report = await WorkflowAnalytics.getInstance().generatePerformanceReport(
          workflowId,
          executionResults
        );

        return NextResponse.json({ report });
      }

      case 'execution_trends': {
        // Get all workflow executions
        const executions = await payload.find({
          collection: 'workflow-executions',
          limit: 1000,
          sort: '-createdAt',
        });

        // Extract execution results
        const executionResults = executions.docs.map(doc => {
          const context = doc.context as any;
          return context?.stepResults || [];
        }).filter(results => results.length > 0);

        const trends = await WorkflowAnalytics.getInstance().calculateExecutionTrends(
          executionResults,
          days
        );

        return NextResponse.json({ trends });
      }

      case 'bottlenecks': {
        // Get all workflow executions
        const executions = await payload.find({
          collection: 'workflow-executions',
          limit: 1000,
        });

        // Extract execution results
        const executionResults = executions.docs.map(doc => {
          const context = doc.context as any;
          return context?.stepResults || [];
        }).filter(results => results.length > 0);

        const bottlenecks = await WorkflowAnalytics.getInstance().identifyBottlenecks(
          executionResults
        );

        return NextResponse.json({ bottlenecks });
      }

      case 'predictions': {
        const predictionDays = parseInt(searchParams.get('predictionDays') || '7');

        // Get historical executions
        const executions = await payload.find({
          collection: 'workflow-executions',
          limit: 1000,
          sort: '-createdAt',
        });

        // Extract execution results
        const executionResults = executions.docs.map(doc => {
          const context = doc.context as any;
          return context?.stepResults || [];
        }).filter(results => results.length > 0);

        const prediction = await WorkflowAnalytics.getInstance().predictPerformance(
          executionResults,
          predictionDays
        );

        return NextResponse.json({ prediction });
      }

      case 'dashboard_metrics': {
        // Get comprehensive dashboard metrics
        const executions = await payload.find({
          collection: 'workflow-executions',
          limit: 1000,
        });

        const workflows = await payload.find({
          collection: 'workflows',
          limit: 100,
        });

        // Extract execution results
        const executionResults = executions.docs.map(doc => {
          const context = doc.context as any;
          return context?.stepResults || [];
        }).filter(results => results.length > 0);

        const flattenedResults = executionResults.flat();

        // Calculate overall metrics
        const totalExecutions = flattenedResults.length;
        const successfulExecutions = flattenedResults.filter(r => r.success).length;
        const failedExecutions = totalExecutions - successfulExecutions;
        const successRate = totalExecutions > 0 ? (successfulExecutions / totalExecutions) * 100 : 0;

        // Calculate trends (last 7 days)
        const trends = await WorkflowAnalytics.getInstance().calculateExecutionTrends(
          executionResults,
          7
        );

        const recentTrend = trends[trends.length - 1];
        const previousTrend = trends[trends.length - 2];

        const executionChange = previousTrend
          ? ((recentTrend.executions - previousTrend.executions) / Math.max(previousTrend.executions, 1)) * 100
          : 0;

        const successRateChange = previousTrend && previousTrend.executions > 0 && recentTrend.executions > 0
          ? (((recentTrend.successes / recentTrend.executions) - (previousTrend.successes / previousTrend.executions)) * 100)
          : 0;

        // Get active workflows
        const activeWorkflows = workflows.docs.filter(w => w.active).length;

        // Calculate average execution time
        const executionTimes = flattenedResults
          .filter(r => r.executionTime !== undefined)
          .map(r => r.executionTime!);

        const averageExecutionTime = executionTimes.length > 0
          ? executionTimes.reduce((sum, time) => sum + time, 0) / executionTimes.length
          : 0;

        const dashboardMetrics = {
          overview: {
            totalExecutions,
            successfulExecutions,
            failedExecutions,
            successRate,
            activeWorkflows,
            averageExecutionTime,
          },
          trends: {
            executionChange,
            successRateChange,
            recentActivity: trends.slice(-7),
          },
          health: {
            status: successRate > 95 ? 'excellent' : successRate > 85 ? 'good' : successRate > 70 ? 'fair' : 'poor',
            issues: failedExecutions > 0 ? [`${failedExecutions} failed executions`] : [],
          },
        };

        return NextResponse.json({ dashboardMetrics });
      }

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Analytics API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { action, workflowId, startDate, endDate } = await request.json();

    const payload = await getPayloadClient();

    switch (action) {
      case 'custom_report': {
        if (!workflowId) {
          return NextResponse.json(
            { error: 'workflowId is required' },
            { status: 400 }
          );
        }

        // Get workflow executions within date range
        const whereClause: any = {
          workflow: {
            equals: workflowId,
          },
        };

        if (startDate || endDate) {
          whereClause.createdAt = {};
          if (startDate) whereClause.createdAt.greater_than_equal = startDate;
          if (endDate) whereClause.createdAt.less_than_equal = endDate;
        }

        const executions = await payload.find({
          collection: 'workflow-executions',
          where: whereClause,
          limit: 1000,
        });

        // Extract execution results
        const executionResults = executions.docs.map(doc => {
          const context = doc.context as any;
          return context?.stepResults || [];
        }).filter(results => results.length > 0);

        const report = await WorkflowAnalytics.getInstance().generatePerformanceReport(
          workflowId,
          executionResults,
          startDate ? new Date(startDate) : undefined,
          endDate ? new Date(endDate) : undefined
        );

        return NextResponse.json({ report });
      }

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Analytics API POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}