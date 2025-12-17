import { Payload } from 'payload';
import { getAction } from '../registry/ActionRegistry';
import { WorkflowExecutionPlan, WorkflowStep } from '../types';
import { EnhancedErrorHandler } from '../services/EnhancedErrorHandler';

interface WorkflowExecutionResult {
  stepId: string;
  stepType: string;
  success: boolean;
  error?: string;
  executionTime?: number;
  output?: any;
  timestamp: string;
}

interface ExecutionMetrics {
  workflowId: string;
  startTime: Date;
  endTime?: Date;
  totalSteps: number;
  completedSteps: number;
  failedSteps: number;
  totalExecutionTime: number;
  stepMetrics: Array<{
    stepId: string;
    actionId: string;
    executionTime: number;
    success: boolean;
    retryCount: number;
    error?: string;
  }>;
}

export class WorkflowEngine {
  private payload: Payload;
  private executionResults: WorkflowExecutionResult[] = [];
  private retryResults = new Map<string, any>();
  private metrics: ExecutionMetrics | null = null;

  constructor(payload: Payload) {
    this.payload = payload;
  }

  async execute(plan: WorkflowExecutionPlan, triggerData: any, workflowId?: string): Promise<{
    variables: Record<string, any>;
    results: WorkflowExecutionResult[];
    retryResults: Map<string, any>;
    metrics?: ExecutionMetrics;
  }> {
    const startTime = new Date();

    // Initialize metrics tracking
    this.metrics = {
      workflowId: workflowId || 'unknown',
      startTime,
      totalSteps: Object.keys(plan.steps).length,
      completedSteps: 0,
      failedSteps: 0,
      totalExecutionTime: 0,
      stepMetrics: [],
    };

    let currentStepId: string | null | undefined = plan.startStepId;
    const variables: Record<string, any> = {
      trigger: triggerData,
      steps: {}, // Store output of each step
    };

    // Reset execution state
    this.executionResults = [];
    this.retryResults.clear();

    console.log(`[WorkflowEngine] Starting execution. Trigger:`, triggerData);

    while (currentStepId) {
      const step: WorkflowStep = plan.steps[currentStepId];
      if (!step) {
        console.error(`[WorkflowEngine] Step ${currentStepId} not found.`);
        break;
      }

      console.log(`[WorkflowEngine] Executing step: ${step.id} (${step.actionId})`);

      const actionHandler = getAction(step.actionId);
      if (!actionHandler) {
        console.error(`[WorkflowEngine] Action handler for ${step.actionId} not found.`);
        break;
      }

      // Interpolate params
      const resolvedParams = this.resolveParams(step.params, variables);

      // Execute step with retry logic
      const stepResult = await this.executeStepWithRetry(step, resolvedParams, variables, triggerData);

      // Store result in execution results
      this.executionResults.push(stepResult);

      if (stepResult.success) {
        // Store successful result in variables
        variables.steps[step.id] = stepResult.output;
        console.log(`[WorkflowEngine] Step ${step.id} completed. Result:`, stepResult.output);

        // Move to next step
        currentStepId = step.nextStepId;
      } else {
        // Handle step failure based on error strategy
        console.error(`[WorkflowEngine] Step ${step.id} failed:`, stepResult.error);

        // For now, stop execution on failure
        // TODO: Implement different error strategies (continue, retry different path, etc.)
        break;
      }
    }

    // Complete metrics tracking
    const endTime = new Date();
    this.metrics.endTime = endTime;
    this.metrics.totalExecutionTime = endTime.getTime() - startTime.getTime();
    this.metrics.completedSteps = this.executionResults.filter(r => r.success).length;
    this.metrics.failedSteps = this.executionResults.filter(r => !r.success).length;

    console.log(`[WorkflowEngine] Execution finished. Metrics:`, this.metrics);
    return {
      variables,
      results: this.executionResults,
      retryResults: this.retryResults,
      metrics: this.metrics,
    };
  }

  private async executeStepWithRetry(
    step: WorkflowStep,
    resolvedParams: Record<string, any>,
    variables: Record<string, any>,
    triggerData: any
  ): Promise<WorkflowExecutionResult> {
    const startTime = Date.now();

    const retryResult = await EnhancedErrorHandler.executeWithRetry(
      step,
      async () => {
        const actionHandler = getAction(step.actionId);
        if (!actionHandler) {
          throw new Error(`Action handler for ${step.actionId} not found`);
        }

        return await actionHandler({
          payload: this.payload,
          trigger: triggerData,
          input: resolvedParams,
          variables: variables,
        });
      },
      'workflow-execution', // Could be made dynamic based on workflow ID
      undefined // Use default retry config
    );

    // Store retry result
    this.retryResults.set(step.id, retryResult);

    // Track step metrics
    if (this.metrics) {
      this.metrics.stepMetrics.push({
        stepId: step.id,
        actionId: step.actionId,
        executionTime: retryResult.executionTime,
        success: retryResult.success,
        retryCount: retryResult.attempts - 1, // attempts includes the initial try
        error: retryResult.finalError?.message,
      });
    }

    return {
      stepId: step.id,
      stepType: step.actionId,
      success: retryResult.success,
      error: retryResult.finalError?.message,
      executionTime: retryResult.executionTime,
      output: retryResult.result || null,
      timestamp: new Date().toISOString(),
    };
  }

  private resolveParams(params: Record<string, any>, variables: Record<string, any>): Record<string, any> {
    const resolved: Record<string, any> = {};

    for (const [key, value] of Object.entries(params)) {
      if (typeof value === 'string') {
        resolved[key] = this.interpolateString(value, variables);
      } else if (typeof value === 'object' && value !== null) {
        resolved[key] = this.resolveParams(value, variables); // Recursive
      } else {
        resolved[key] = value;
      }
    }

    return resolved;
  }

  private interpolateString(str: string, variables: Record<string, any>): any {
    // Simple regex for {{ variable.path }}
    // If the string is EXACTLY {{ variable.path }}, return the value directly (preserving type)
    // If it's part of a string "Hello {{ name }}", return interpolated string.

    const exactMatch = str.match(/^\{\{\s*([\w\.]+)\s*\}\}$/);
    if (exactMatch) {
      const path = exactMatch[1];
      return this.getValueByPath(variables, path);
    }

    return str.replace(/\{\{\s*([\w\.]+)\s*\}\}/g, (_, path) => {
      const val = this.getValueByPath(variables, path);
      return val !== undefined ? String(val) : '';
    });
  }

  private getValueByPath(obj: any, path: string): any {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
  }
}
