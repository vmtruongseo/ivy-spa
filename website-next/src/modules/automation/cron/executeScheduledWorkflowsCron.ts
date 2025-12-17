import { Payload } from 'payload';
import { WorkflowEngine } from '../engine/WorkflowEngine';
import { convertWorkflowToPlan } from '../utils/workflowConverter';
import { EnhancedErrorHandler } from '../services/EnhancedErrorHandler';

export const executeScheduledWorkflowsCron = async (payload: Payload) => {
  payload.logger.info('Starting executeScheduledWorkflowsCron...');

  try {
    const now = new Date();

    // Find all active scheduled workflows that are due to run
    const scheduledWorkflows = await payload.find({
      collection: 'workflows',
      where: {
        active: {
          equals: true,
        },
        triggerType: {
          equals: 'schedule',
        },
        'schedule.enabled': {
          equals: true,
        },
        'schedule.nextRun': {
          less_than_equal: now,
        },
      },
    });

    payload.logger.info(`Found ${scheduledWorkflows.docs.length} scheduled workflows to execute`);

    let executedCount = 0;
    let failedCount = 0;

    for (const workflow of scheduledWorkflows.docs) {
      try {
        payload.logger.info(`Executing scheduled workflow: ${workflow.name} (${workflow.id})`);

        // Convert workflow to execution plan
        let executionPlan;
        if (workflow.uiState) {
          executionPlan = convertWorkflowToPlan(workflow.uiState as any);
        } else if (workflow.steps) {
          executionPlan = workflow.steps;
        } else {
          throw new Error('No workflow steps found');
        }

        // Create execution record
        const execution = await payload.create({
          collection: 'workflow-executions',
          data: {
            workflow: workflow.id,
            status: 'running',
            triggerData: {
              type: 'schedule',
              scheduledTime: (workflow as any).schedule?.nextRun,
              cronExpression: (workflow as any).schedule?.cronExpression,
              timezone: (workflow as any).schedule?.timezone,
            },
            startedAt: new Date().toISOString(),
            logs: [{
              timestamp: new Date().toISOString(),
              message: 'Scheduled execution started',
              level: 'info',
              details: {
                scheduledTime: (workflow as any).schedule?.nextRun,
                cronExpression: (workflow as any).schedule?.cronExpression
              }
            }]
          },
        });

        // Execute workflow with enhanced error handling
        const engine = new WorkflowEngine(payload);
        const executionResult = await engine.execute(executionPlan as any, {
          type: 'schedule',
          scheduledTime: (workflow as any).schedule?.nextRun,
          cronExpression: (workflow as any).schedule?.cronExpression,
          timezone: (workflow as any).schedule?.timezone,
          executionId: execution.id,
          workflowId: workflow.id,
          timestamp: new Date().toISOString(),
        });

        // Generate error report if there were any issues
        const errorReport = EnhancedErrorHandler.createErrorReport(
          workflow.id,
          executionResult.results,
          executionResult.retryResults
        );

        // Update execution record with enhanced results
        const updateData: any = {
          status: 'completed',
          completedAt: new Date().toISOString(),
          context: executionResult.variables,
          logs: [
            {
              timestamp: new Date().toISOString(),
              message: 'Scheduled workflow execution completed',
              level: 'info',
              details: {
                totalSteps: errorReport.summary.totalSteps,
                successfulSteps: errorReport.summary.successfulSteps,
                failedSteps: errorReport.summary.failedSteps,
                retriedSteps: errorReport.summary.retriedSteps,
                executionTime: errorReport.summary.totalExecutionTime,
              }
            }
          ]
        };

        // Add error report if there were failures
        if (errorReport.summary.failedSteps > 0) {
          updateData.context = {
            ...executionResult.variables,
            errorReport,
          };
          updateData.logs.push({
            timestamp: new Date().toISOString(),
            message: `Execution completed with ${errorReport.summary.failedSteps} failed steps`,
            level: 'warn',
            details: { errorReport: errorReport.summary }
          });
        } else {
          updateData.context = executionResult.variables;
        }

        await payload.update({
          collection: 'workflow-executions',
          id: execution.id,
          data: updateData,
        });

        // Calculate and update next run time
        await updateNextRunTime(payload, workflow.id);

        executedCount++;
        payload.logger.info(`Successfully executed scheduled workflow: ${workflow.name} (${errorReport.summary.successfulSteps}/${errorReport.summary.totalSteps} steps successful)`);

      } catch (executionError) {
        payload.logger.error(`Error executing scheduled workflow ${workflow.name}: ${(executionError as Error).message}`);

        // Create comprehensive error report
        const errorReport = {
          summary: {
            totalSteps: 0,
            successfulSteps: 0,
            failedSteps: 1,
            retriedSteps: 0,
            totalExecutionTime: 0,
          },
          failures: [{
            stepId: 'workflow-execution',
            stepType: 'scheduled-execution',
            error: (executionError as Error).message,
            attempts: 1,
            retryHistory: [{
              workflowId: workflow.id,
              stepId: 'workflow-execution',
              stepType: 'scheduled-execution',
              attempt: 1,
              timestamp: new Date(),
              error: executionError as Error,
              context: {
                workflowName: workflow.name,
                scheduledTime: (workflow as any).schedule?.nextRun,
              },
            }],
          }],
          recommendations: [
            'Check workflow configuration for syntax errors',
            'Verify all required connections and credentials',
            'Review recent changes to workflow steps',
            'Check system resources and connectivity',
          ],
        };

        // Create failed execution record with enhanced error details
        await payload.create({
          collection: 'workflow-executions',
          data: {
            workflow: workflow.id,
            status: 'failed',
            triggerData: {
              type: 'schedule',
              scheduledTime: (workflow as any).schedule?.nextRun,
              error: 'Failed during scheduled execution'
            },
            startedAt: new Date().toISOString(),
            completedAt: new Date().toISOString(),
            error: {
              message: (executionError as Error).message,
              stack: (executionError as Error).stack
            },
            context: {
              errorReport,
            },
            logs: [
              {
                timestamp: new Date().toISOString(),
                message: `Scheduled execution failed: ${(executionError as Error).message}`,
                level: 'error',
                details: {
                  error: (executionError as Error).message,
                  stack: (executionError as Error).stack,
                  recommendations: errorReport.recommendations,
                }
              }
            ]
          },
        });

        // Still update next run time even if execution failed
        await updateNextRunTime(payload, workflow.id);

        failedCount++;
      }
    }

    payload.logger.info(`executeScheduledWorkflowsCron completed. Executed: ${executedCount}, Failed: ${failedCount}`);

  } catch (error) {
    payload.logger.error(`Error in executeScheduledWorkflowsCron: ${(error as Error).message}`);
    throw error;
  }
};

// Helper function to calculate and update next run time
async function updateNextRunTime(payload: Payload, workflowId: string) {
  try {
    const workflow = await payload.findByID({
      collection: 'workflows',
      id: workflowId,
    });

    if (!(workflow as any)?.schedule?.cronExpression) {
      return;
    }

    // Calculate next run time based on cron expression
    const nextRun = calculateNextRunTime((workflow as any).schedule.cronExpression, (workflow as any).schedule.timezone || 'Asia/Ho_Chi_Minh');

    if (nextRun) {
      await payload.update({
        collection: 'workflows',
        id: workflowId,
        data: {
          schedule: {
            ...(workflow as any).schedule,
            nextRun: nextRun.toISOString(),
          }
        } as any
      });
    }
  } catch (error) {
    console.error(`Error updating next run time for workflow ${workflowId}:`, error);
  }
}

// Simple cron expression parser (basic implementation)
// This is a simplified version - for production, consider using a proper cron library
function calculateNextRunTime(cronExpression: string, timezone: string): Date | null {
  try {
    // Parse cron expression: "MINUTE HOUR DAY MONTH DAYOFWEEK"
    const parts = cronExpression.trim().split(/\s+/);
    if (parts.length !== 5) {
      throw new Error('Invalid cron expression');
    }

    const [minute, hour, day, month, dayOfWeek] = parts;
    const now = new Date();

    // For now, implement basic patterns
    // This is a simplified implementation - production should use a proper cron library

    let nextRun = new Date(now);

    // Handle different cron patterns
    if (minute === '*' && hour === '*' && day === '*' && month === '*' && dayOfWeek !== '*') {
      // Daily at specific time - for now, assume hour:minute format
      // This is a very basic implementation
      const [targetHour, targetMinute] = hour.split(':').map(Number);
      nextRun.setHours(targetHour || 0, targetMinute || 0, 0, 0);

      if (nextRun <= now) {
        nextRun.setDate(nextRun.getDate() + 1);
      }
    } else {
      // For other patterns, add 1 hour as fallback
      // Production should implement proper cron parsing
      nextRun.setHours(now.getHours() + 1);
    }

    return nextRun;
  } catch (error) {
    console.error('Error calculating next run time:', error);
    return null;
  }
}