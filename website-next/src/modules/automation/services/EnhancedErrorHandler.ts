/**
 * Enhanced Error Handling & Retry Logic
 *
 * Created: December 2025
 *
 * @module automation/services
 */

import type { WorkflowStep } from '../types';

interface WorkflowExecutionResult {
  stepId: string;
  stepType: string;
  success: boolean;
  error?: string;
  executionTime?: number;
  output?: any;
  timestamp: string;
}

export interface RetryConfig {
  maxAttempts: number;
  backoffMultiplier: number;
  initialDelay: number;
  maxDelay: number;
  retryableErrors: string[];
}

export interface ErrorContext {
  workflowId: string;
  stepId: string;
  stepType: string;
  attempt: number;
  timestamp: Date;
  error: Error;
  context?: Record<string, any>;
}

export interface RetryResult {
  success: boolean;
  attempts: number;
  finalError?: Error;
  executionTime: number;
  retryHistory: ErrorContext[];
}

export class EnhancedErrorHandler {
  private static readonly DEFAULT_RETRY_CONFIG: RetryConfig = {
    maxAttempts: 3,
    backoffMultiplier: 2,
    initialDelay: 1000, // 1 second
    maxDelay: 30000, // 30 seconds
    retryableErrors: [
      'ECONNRESET',
      'ETIMEDOUT',
      'ECONNREFUSED',
      'ENOTFOUND',
      '429', // Rate limit
      '500', // Internal server error
      '502', // Bad gateway
      '503', // Service unavailable
      '504', // Gateway timeout
    ],
  };

  /**
   * Execute a step with retry logic
   */
  static async executeWithRetry<T>(
    step: WorkflowStep,
    executor: () => Promise<T>,
    workflowId: string,
    customConfig?: Partial<RetryConfig>
  ): Promise<RetryResult & { result?: T }> {
    const config = { ...this.DEFAULT_RETRY_CONFIG, ...customConfig };
    const retryHistory: ErrorContext[] = [];
    const startTime = Date.now();

    for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
      try {
        const result = await executor();
        return {
          success: true,
          attempts: attempt,
          executionTime: Date.now() - startTime,
          retryHistory,
          result,
        };
      } catch (error) {
        const errorContext: ErrorContext = {
          workflowId,
          stepId: step.id,
          stepType: step.actionId,
          attempt,
          timestamp: new Date(),
          error: error as Error,
          context: {
            stepConfig: step.params, // Use params instead of config
            attempt,
          },
        };

        retryHistory.push(errorContext);

        // Log the error attempt
        console.error(`Workflow ${workflowId} step ${step.id} attempt ${attempt} failed:`, {
          error: errorContext.error.message,
          stepType: step.actionId,
          timestamp: errorContext.timestamp,
        });

        // Check if error is retryable
        if (!this.isRetryableError(error as Error, config) || attempt === config.maxAttempts) {
          return {
            success: false,
            attempts: attempt,
            finalError: error as Error,
            executionTime: Date.now() - startTime,
            retryHistory,
          };
        }

        // Calculate delay for next attempt
        const delay = this.calculateDelay(attempt, config);
        await this.delay(delay);
      }
    }

    // This should never be reached, but TypeScript requires it
    return {
      success: false,
      attempts: config.maxAttempts,
      executionTime: Date.now() - startTime,
      retryHistory,
    };
  }

  /**
   * Check if an error is retryable based on configuration
   */
  private static isRetryableError(error: Error, config: RetryConfig): boolean {
    const errorMessage = error.message.toLowerCase();
    const errorName = error.name.toLowerCase();

    return config.retryableErrors.some(retryableError =>
      errorMessage.includes(retryableError.toLowerCase()) ||
      errorName.includes(retryableError.toLowerCase()) ||
      errorMessage.includes(retryableError) ||
      errorName.includes(retryableError)
    );
  }

  /**
   * Calculate delay for exponential backoff
   */
  private static calculateDelay(attempt: number, config: RetryConfig): number {
    const exponentialDelay = config.initialDelay * Math.pow(config.backoffMultiplier, attempt - 1);
    const jitteredDelay = exponentialDelay * (0.5 + Math.random() * 0.5); // Add jitter
    return Math.min(jitteredDelay, config.maxDelay);
  }

  /**
   * Utility method for delays
   */
  private static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Create detailed error report for workflow execution
   */
  static createErrorReport(
    workflowId: string,
    stepResults: WorkflowExecutionResult[],
    retryResults: Map<string, RetryResult>
  ): {
    summary: {
      totalSteps: number;
      successfulSteps: number;
      failedSteps: number;
      retriedSteps: number;
      totalExecutionTime: number;
    };
    failures: Array<{
      stepId: string;
      stepType: string;
      error: string;
      attempts: number;
      retryHistory: ErrorContext[];
    }>;
    recommendations: string[];
  } {
    const failures = stepResults
      .filter(result => !result.success)
      .map(result => {
        const retryResult = retryResults.get(result.stepId);
        return {
          stepId: result.stepId,
          stepType: result.stepType,
          error: result.error || 'Unknown error',
          attempts: retryResult?.attempts || 1,
          retryHistory: retryResult?.retryHistory || [],
        };
      });

    const retriedSteps = Array.from(retryResults.values()).filter(r => r.attempts > 1).length;
    const totalExecutionTime = stepResults.reduce((sum, result) => sum + (result.executionTime || 0), 0);

    const recommendations = this.generateRecommendations(failures, retryResults);

    return {
      summary: {
        totalSteps: stepResults.length,
        successfulSteps: stepResults.filter(r => r.success).length,
        failedSteps: failures.length,
        retriedSteps,
        totalExecutionTime,
      },
      failures,
      recommendations,
    };
  }

  /**
   * Generate recommendations based on error patterns
   */
  private static generateRecommendations(
    failures: Array<{
      stepId: string;
      stepType: string;
      error: string;
      attempts: number;
      retryHistory: ErrorContext[];
    }>,
    retryResults: Map<string, RetryResult>
  ): string[] {
    const recommendations: string[] = [];

    // Analyze timeout patterns
    const timeoutErrors = failures.filter(f =>
      f.error.toLowerCase().includes('timeout') ||
      f.error.toLowerCase().includes('timed out')
    );

    if (timeoutErrors.length > 0) {
      recommendations.push(
        `Consider increasing timeout settings for ${timeoutErrors.length} steps that experienced timeouts`
      );
    }

    // Analyze rate limiting
    const rateLimitErrors = failures.filter(f =>
      f.error.includes('429') ||
      f.error.toLowerCase().includes('rate limit')
    );

    if (rateLimitErrors.length > 0) {
      recommendations.push(
        'Consider implementing rate limiting or spacing out API calls to avoid 429 errors'
      );
    }

    // Analyze network errors
    const networkErrors = failures.filter(f =>
      f.error.toLowerCase().includes('connection') ||
      f.error.toLowerCase().includes('network') ||
      f.error.includes('ECONN')
    );

    if (networkErrors.length > 0) {
      recommendations.push(
        'Network connectivity issues detected. Consider adding retry logic with exponential backoff'
      );
    }

    // Analyze high retry counts
    const highRetrySteps = Array.from(retryResults.values())
      .filter(r => r.attempts >= 3)
      .length;

    if (highRetrySteps > 0) {
      recommendations.push(
        `${highRetrySteps} steps required maximum retry attempts. Consider reviewing step configuration or external service reliability`
      );
    }

    return recommendations;
  }

  /**
   * Log error context for debugging
   */
  static logErrorContext(context: ErrorContext): void {
    console.error('Workflow Execution Error:', {
      workflowId: context.workflowId,
      stepId: context.stepId,
      stepType: context.stepType,
      attempt: context.attempt,
      timestamp: context.timestamp.toISOString(),
      error: {
        name: context.error.name,
        message: context.error.message,
        stack: context.error.stack,
      },
      context: context.context,
    });
  }
}