/**
 * Workflow Testing & Debugging Tools
 *
 * Created: December 2025
 *
 * @module automation/services
 */

import type { Workflow } from '@/payload-types';
import type { WorkflowStep, WorkflowExecutionResult } from '../types';
import { EnhancedErrorHandler, type RetryResult } from './EnhancedErrorHandler';

export interface DebugSession {
  id: string;
  workflowId: string;
  startTime: Date;
  endTime?: Date;
  status: 'running' | 'completed' | 'failed' | 'paused';
  currentStep?: string;
  stepResults: WorkflowExecutionResult[];
  retryResults: Map<string, RetryResult>;
  breakpoints: Set<string>;
  variables: Map<string, any>;
  logs: DebugLogEntry[];
}

export interface DebugLogEntry {
  timestamp: Date;
  level: 'info' | 'warn' | 'error' | 'debug';
  stepId?: string;
  message: string;
  data?: any;
}

export interface StepExecutionContext {
  step: WorkflowStep;
  previousResults: WorkflowExecutionResult[];
  variables: Map<string, any>;
  debugSession?: DebugSession;
}

export interface TestScenario {
  id: string;
  name: string;
  description: string;
  inputData: Record<string, any>;
  expectedResults: Partial<WorkflowExecutionResult>[];
  timeout?: number;
}

export class WorkflowDebugger {
  private static activeSessions = new Map<string, DebugSession>();
  private static testScenarios = new Map<string, TestScenario>();

  /**
   * Start a debug session for a workflow
   */
  static startDebugSession(workflow: Workflow): DebugSession {
    const session: DebugSession = {
      id: `debug_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      workflowId: workflow.id,
      startTime: new Date(),
      status: 'running',
      stepResults: [],
      retryResults: new Map(),
      breakpoints: new Set(),
      variables: new Map(),
      logs: [],
    };

    this.activeSessions.set(session.id, session);
    this.log(session, 'info', 'Debug session started', { workflowId: workflow.id });

    return session;
  }

  /**
   * Execute a single step in debug mode
   */
  static async executeStepDebug(
    context: StepExecutionContext,
    executor: (step: WorkflowStep, context: StepExecutionContext) => Promise<any>
  ): Promise<WorkflowExecutionResult> {
    const { step, debugSession } = context;
    const startTime = Date.now();

    if (debugSession) {
      this.log(debugSession, 'info', `Starting execution of step ${step.id}`, {
        stepType: step.actionId,
        stepConfig: step.params, // Use params instead of config
      });

      debugSession.currentStep = step.id;

      // Check for breakpoint
      if (debugSession.breakpoints.has(step.id)) {
        debugSession.status = 'paused';
        this.log(debugSession, 'info', `Breakpoint hit at step ${step.id}`);
        return {
          stepId: step.id,
          stepType: step.actionId,
          success: false,
          error: 'Execution paused at breakpoint',
          executionTime: Date.now() - startTime,
          output: null,
          timestamp: new Date().toISOString(),
        };
      }
    }

    try {
      // Execute with retry logic
      const retryResult = await EnhancedErrorHandler.executeWithRetry(
        step,
        () => executor(step, context),
        context.debugSession?.workflowId || 'debug',
        step.params?.retryConfig || undefined
      );

      const result: WorkflowExecutionResult = {
        stepId: step.id,
        stepType: step.actionId,
        success: retryResult.success,
        error: retryResult.finalError?.message,
        executionTime: retryResult.executionTime,
        output: retryResult.result || null,
        timestamp: new Date().toISOString(),
      };

      if (debugSession) {
        debugSession.stepResults.push(result);
        debugSession.retryResults.set(step.id, retryResult);

        if (retryResult.success) {
          this.log(debugSession, 'info', `Step ${step.id} completed successfully`, {
            executionTime: retryResult.executionTime,
            attempts: retryResult.attempts,
          });
        } else {
          this.log(debugSession, 'error', `Step ${step.id} failed after ${retryResult.attempts} attempts`, {
            error: retryResult.finalError?.message,
            executionTime: retryResult.executionTime,
          });
        }
      }

      return result;
    } catch (error) {
      const result: WorkflowExecutionResult = {
        stepId: step.id,
        stepType: step.actionId,
        success: false,
        error: (error as Error).message,
        executionTime: Date.now() - startTime,
        output: null,
        timestamp: new Date().toISOString(),
      };

      if (debugSession) {
        debugSession.stepResults.push(result);
        this.log(debugSession, 'error', `Step ${step.id} threw unhandled error`, {
          error: (error as Error).message,
          stack: (error as Error).stack,
        });
      }

      return result;
    }
  }

  /**
   * Add a breakpoint to a debug session
   */
  static addBreakpoint(sessionId: string, stepId: string): boolean {
    const session = this.activeSessions.get(sessionId);
    if (!session) return false;

    session.breakpoints.add(stepId);
    this.log(session, 'info', `Breakpoint added at step ${stepId}`);
    return true;
  }

  /**
   * Remove a breakpoint from a debug session
   */
  static removeBreakpoint(sessionId: string, stepId: string): boolean {
    const session = this.activeSessions.get(sessionId);
    if (!session) return false;

    session.breakpoints.delete(stepId);
    this.log(session, 'info', `Breakpoint removed from step ${stepId}`);
    return true;
  }

  /**
   * Resume execution from a breakpoint
   */
  static resumeDebugSession(sessionId: string): boolean {
    const session = this.activeSessions.get(sessionId);
    if (!session || session.status !== 'paused') return false;

    session.status = 'running';
    this.log(session, 'info', 'Debug session resumed');
    return true;
  }

  /**
   * End a debug session
   */
  static endDebugSession(sessionId: string): DebugSession | null {
    const session = this.activeSessions.get(sessionId);
    if (!session) return null;

    session.status = 'completed';
    session.endTime = new Date();
    this.log(session, 'info', 'Debug session ended', {
      totalSteps: session.stepResults.length,
      successfulSteps: session.stepResults.filter(r => r.success).length,
      failedSteps: session.stepResults.filter(r => !r.success).length,
    });

    this.activeSessions.delete(sessionId);
    return session;
  }

  /**
   * Get debug session details
   */
  static getDebugSession(sessionId: string): DebugSession | null {
    return this.activeSessions.get(sessionId) || null;
  }

  /**
   * Create a test scenario
   */
  static createTestScenario(scenario: TestScenario): void {
    this.testScenarios.set(scenario.id, scenario);
  }

  /**
   * Run a test scenario
   */
  static async runTestScenario(
    scenarioId: string,
    workflowExecutor: (inputData: Record<string, any>) => Promise<WorkflowExecutionResult[]>
  ): Promise<{
    success: boolean;
    results: WorkflowExecutionResult[];
    passed: boolean;
    errors: string[];
  }> {
    const scenario = this.testScenarios.get(scenarioId);
    if (!scenario) {
      throw new Error(`Test scenario ${scenarioId} not found`);
    }

    try {
      const results = await workflowExecutor(scenario.inputData);

      // Validate results against expectations
      const errors: string[] = [];
      let passed = true;

      scenario.expectedResults.forEach((expected, index) => {
        const actual = results[index];
        if (!actual) {
          errors.push(`Missing result for step ${index}`);
          passed = false;
          return;
        }

        if (expected.success !== undefined && actual.success !== expected.success) {
          errors.push(`Step ${index}: expected success=${expected.success}, got success=${actual.success}`);
          passed = false;
        }

        if (expected.error && !actual.error?.includes(expected.error)) {
          errors.push(`Step ${index}: expected error containing "${expected.error}", got "${actual.error}"`);
          passed = false;
        }
      });

      return {
        success: true,
        results,
        passed,
        errors,
      };
    } catch (error) {
      return {
        success: false,
        results: [],
        passed: false,
        errors: [(error as Error).message],
      };
    }
  }

  /**
   * Get all test scenarios
   */
  static getTestScenarios(): TestScenario[] {
    return Array.from(this.testScenarios.values());
  }

  /**
   * Generate execution report for debugging
   */
  static generateExecutionReport(session: DebugSession): {
    summary: {
      sessionId: string;
      workflowId: string;
      duration: number;
      status: string;
      totalSteps: number;
      successfulSteps: number;
      failedSteps: number;
    };
    stepDetails: Array<{
      stepId: string;
      stepType: string;
      success: boolean;
      executionTime: number;
      error?: string;
      retryAttempts: number;
      logs: DebugLogEntry[];
    }>;
    errorAnalysis: ReturnType<typeof EnhancedErrorHandler.createErrorReport>;
  } {
    const duration = session.endTime
      ? session.endTime.getTime() - session.startTime.getTime()
      : Date.now() - session.startTime.getTime();

    const stepDetails = session.stepResults.map(result => {
      const retryResult = session.retryResults.get(result.stepId);
      const stepLogs = session.logs.filter(log => log.stepId === result.stepId);

      return {
        stepId: result.stepId,
        stepType: result.stepType,
        success: result.success,
        executionTime: result.executionTime || 0,
        error: result.error,
        retryAttempts: retryResult?.attempts || 1,
        logs: stepLogs,
      };
    });

    const errorAnalysis = EnhancedErrorHandler.createErrorReport(
      session.workflowId,
      session.stepResults,
      session.retryResults
    );

    return {
      summary: {
        sessionId: session.id,
        workflowId: session.workflowId,
        duration,
        status: session.status,
        totalSteps: session.stepResults.length,
        successfulSteps: session.stepResults.filter(r => r.success).length,
        failedSteps: session.stepResults.filter(r => !r.success).length,
      },
      stepDetails,
      errorAnalysis,
    };
  }

  /**
   * Private logging method
   */
  private static log(
    session: DebugSession,
    level: DebugLogEntry['level'],
    message: string,
    data?: any,
    stepId?: string
  ): void {
    const entry: DebugLogEntry = {
      timestamp: new Date(),
      level,
      stepId,
      message,
      data,
    };

    session.logs.push(entry);

    // Also log to console with appropriate level
    const logMethod = level === 'error' ? console.error :
                     level === 'warn' ? console.warn :
                     level === 'debug' ? console.debug :
                     console.log;

    logMethod(`[DEBUG:${session.id}] ${message}`, data || '');
  }
}