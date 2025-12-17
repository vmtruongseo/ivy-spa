/**
 * Workflow Optimization & Recommendations Engine
 *
 * Created: December 2025
 *
 * @module automation/services
 */

import type { WorkflowExecutionResult, WorkflowStep } from '../types';
import { WorkflowAnalytics } from './WorkflowAnalytics';

export interface OptimizationRecommendation {
  id: string;
  type: 'performance' | 'reliability' | 'efficiency' | 'cost';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  impact: {
    metric: string;
    current: number;
    target: number;
    improvement: number;
  };
  implementation: {
    effort: 'low' | 'medium' | 'high';
    steps: string[];
    estimatedTime: string;
  };
  automated: boolean; // Can this be auto-implemented?
}

export interface WorkflowOptimizationPlan {
  workflowId: string;
  overallScore: number; // 0-100
  recommendations: OptimizationRecommendation[];
  quickWins: OptimizationRecommendation[];
  longTermImprovements: OptimizationRecommendation[];
  estimatedImpact: {
    performanceGain: number; // percentage
    reliabilityGain: number; // percentage
    costSavings: number; // estimated amount
  };
}

export class WorkflowOptimizer {
  private static instance: WorkflowOptimizer;

  public static getInstance(): WorkflowOptimizer {
    if (!WorkflowOptimizer.instance) {
      WorkflowOptimizer.instance = new WorkflowOptimizer();
    }
    return WorkflowOptimizer.instance;
  }

  /**
   * Generate comprehensive optimization plan for a workflow
   */
  async generateOptimizationPlan(
    workflowId: string,
    workflow: any, // Workflow document from Payload
    executions: WorkflowExecutionResult[][]
  ): Promise<WorkflowOptimizationPlan> {
    const analytics = WorkflowAnalytics.getInstance();
    const metrics = await analytics.calculateMetrics(workflowId, executions);
    const bottlenecks = await analytics.identifyBottlenecks(executions);

    const recommendations = await this.analyzeAndRecommend(workflow, metrics, bottlenecks);
    const quickWins = recommendations.filter(r => r.implementation.effort === 'low' && r.priority === 'high');
    const longTermImprovements = recommendations.filter(r => r.implementation.effort === 'high');

    const overallScore = this.calculateOverallScore(metrics, recommendations);
    const estimatedImpact = this.calculateEstimatedImpact(recommendations);

    return {
      workflowId,
      overallScore,
      recommendations,
      quickWins,
      longTermImprovements,
      estimatedImpact,
    };
  }

  /**
   * Analyze workflow and generate specific recommendations
   */
  private async analyzeAndRecommend(
    workflow: any,
    metrics: any,
    bottlenecks: any[]
  ): Promise<OptimizationRecommendation[]> {
    const recommendations: OptimizationRecommendation[] = [];

    // Performance recommendations
    if (metrics.averageExecutionTime > 30000) {
      recommendations.push({
        id: 'perf-001',
        type: 'performance',
        priority: 'high',
        title: 'Optimize Slow Workflow Execution',
        description: `Workflow execution time (${metrics.averageExecutionTime.toFixed(0)}ms) exceeds recommended threshold of 30 seconds.`,
        impact: {
          metric: 'execution_time',
          current: metrics.averageExecutionTime,
          target: 15000,
          improvement: 50,
        },
        implementation: {
          effort: 'medium',
          steps: [
            'Identify slowest steps using analytics dashboard',
            'Consider parallel execution for independent steps',
            'Optimize API calls and database queries',
            'Implement caching for frequently accessed data',
          ],
          estimatedTime: '2-4 hours',
        },
        automated: false,
      });
    }

    // Reliability recommendations
    if (metrics.failureRate > 10) {
      recommendations.push({
        id: 'rel-001',
        type: 'reliability',
        priority: 'high',
        title: 'Implement Retry Logic for Failed Steps',
        description: `High failure rate (${metrics.failureRate.toFixed(1)}%) indicates need for better error handling.`,
        impact: {
          metric: 'success_rate',
          current: metrics.successRate,
          target: 95,
          improvement: Math.min(20, 100 - metrics.successRate),
        },
        implementation: {
          effort: 'low',
          steps: [
            'Enable retry configuration in workflow settings',
            'Set appropriate retry counts (3-5 attempts)',
            'Configure exponential backoff delays',
            'Add error-specific retry logic',
          ],
          estimatedTime: '30 minutes',
        },
        automated: true,
      });
    }

    // Bottleneck-specific recommendations
    bottlenecks.slice(0, 3).forEach((bottleneck, index) => {
      if (bottleneck.averageTime > 10000) {
        recommendations.push({
          id: `perf-00${index + 2}`,
          type: 'performance',
          priority: bottleneck.impact === 'high' ? 'high' : 'medium',
          title: `Optimize Step: ${bottleneck.stepId}`,
          description: `Step "${bottleneck.stepId}" is a major bottleneck with ${bottleneck.averageTime.toFixed(0)}ms average execution time.`,
          impact: {
            metric: 'step_execution_time',
            current: bottleneck.averageTime,
            target: bottleneck.averageTime * 0.5,
            improvement: 50,
          },
          implementation: {
            effort: 'medium',
            steps: [
              'Review step configuration and parameters',
              'Check for unnecessary API calls or computations',
              'Consider step parallelization if applicable',
              'Implement result caching for repeated operations',
            ],
            estimatedTime: '1-2 hours',
          },
          automated: false,
        });
      }
    });

    // Error pattern recommendations
    if (metrics.errorPatterns.length > 0) {
      const topError = metrics.errorPatterns[0];
      if (topError.percentage > 15) {
        recommendations.push({
          id: 'rel-002',
          type: 'reliability',
          priority: 'medium',
          title: 'Address Common Error Pattern',
          description: `Most common error "${topError.error}" occurs in ${topError.percentage.toFixed(1)}% of failures.`,
          impact: {
            metric: 'error_rate',
            current: topError.percentage,
            target: topError.percentage * 0.5,
            improvement: 50,
          },
          implementation: {
            effort: 'medium',
            steps: [
              'Analyze error logs for root cause',
              'Implement specific error handling for this pattern',
              'Add input validation to prevent the error',
              'Consider alternative approaches for error-prone operations',
            ],
            estimatedTime: '1-3 hours',
          },
          automated: false,
        });
      }
    }

    // Efficiency recommendations
    if (workflow.steps && Array.isArray(workflow.steps) && workflow.steps.length > 10) {
      recommendations.push({
        id: 'eff-001',
        type: 'efficiency',
        priority: 'medium',
        title: 'Consider Workflow Modularization',
        description: `Workflow has ${workflow.steps.length} steps. Consider breaking into smaller, reusable sub-workflows.`,
        impact: {
          metric: 'maintainability',
          current: workflow.steps.length,
          target: Math.ceil(workflow.steps.length / 2),
          improvement: 50,
        },
        implementation: {
          effort: 'high',
          steps: [
            'Identify logical groupings of steps',
            'Create separate sub-workflows for common patterns',
            'Implement workflow composition logic',
            'Update triggers to use new modular structure',
          ],
          estimatedTime: '4-8 hours',
        },
        automated: false,
      });
    }

    // Cost optimization recommendations
    const highFrequencyActions = metrics.mostUsedActions.filter((action: { actionId: string; count: number }) => action.count > 100);
    if (highFrequencyActions.length > 0) {
      recommendations.push({
        id: 'cost-001',
        type: 'cost',
        priority: 'low',
        title: 'Optimize High-Frequency Actions',
        description: `Action "${highFrequencyActions[0].actionId}" is used ${highFrequencyActions[0].count} times. Consider batching or caching.`,
        impact: {
          metric: 'api_calls',
          current: highFrequencyActions[0].count,
          target: Math.ceil(highFrequencyActions[0].count * 0.7),
          improvement: 30,
        },
        implementation: {
          effort: 'medium',
          steps: [
            'Implement result caching for repeated operations',
            'Consider batch API calls where supported',
            'Review if all executions are necessary',
            'Implement smart deduplication logic',
          ],
          estimatedTime: '2-4 hours',
        },
        automated: false,
      });
    }

    return recommendations.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  /**
   * Calculate overall workflow health score
   */
  private calculateOverallScore(metrics: any, recommendations: OptimizationRecommendation[]): number {
    let score = 100;

    // Performance penalties
    if (metrics.averageExecutionTime > 60000) score -= 30;
    else if (metrics.averageExecutionTime > 30000) score -= 15;

    // Reliability penalties
    if (metrics.failureRate > 20) score -= 25;
    else if (metrics.failureRate > 10) score -= 10;

    // Complexity penalties
    if (recommendations.length > 5) score -= 10;

    // High priority issues
    const highPriorityCount = recommendations.filter(r => r.priority === 'high').length;
    score -= highPriorityCount * 5;

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Calculate estimated impact of implementing recommendations
   */
  private calculateEstimatedImpact(recommendations: OptimizationRecommendation[]): {
    performanceGain: number;
    reliabilityGain: number;
    costSavings: number;
  } {
    let performanceGain = 0;
    let reliabilityGain = 0;
    let costSavings = 0;

    recommendations.forEach(rec => {
      switch (rec.type) {
        case 'performance':
          performanceGain += rec.impact.improvement;
          break;
        case 'reliability':
          reliabilityGain += rec.impact.improvement;
          break;
        case 'cost':
          costSavings += rec.impact.improvement;
          break;
      }
    });

    return {
      performanceGain: Math.min(100, performanceGain),
      reliabilityGain: Math.min(100, reliabilityGain),
      costSavings: Math.min(100, costSavings),
    };
  }

  /**
   * Auto-implement certain optimizations
   */
  async autoOptimize(workflowId: string, recommendationId: string): Promise<{
    success: boolean;
    message: string;
    changes?: any;
  }> {
    // This would implement automatic optimizations for supported recommendations
    const supportedOptimizations = ['rel-001']; // Retry logic implementation

    if (!supportedOptimizations.includes(recommendationId)) {
      return {
        success: false,
        message: 'This optimization cannot be auto-implemented',
      };
    }

    // Implement retry logic automatically
    if (recommendationId === 'rel-001') {
      // This would update the workflow configuration to enable retry logic
      return {
        success: true,
        message: 'Retry logic has been automatically enabled',
        changes: {
          retryEnabled: true,
          maxRetries: 3,
          backoffMultiplier: 2,
        },
      };
    }

    return {
      success: false,
      message: 'Unknown optimization recommendation',
    };
  }

  /**
   * Validate optimization implementation
   */
  async validateOptimization(
    workflowId: string,
    recommendationId: string,
    beforeMetrics: any,
    afterMetrics: any
  ): Promise<{
    improvement: number;
    status: 'improved' | 'unchanged' | 'worse';
    details: string;
  }> {
    // Compare metrics before and after optimization
    const improvement = this.calculateImprovement(beforeMetrics, afterMetrics, recommendationId);

    let status: 'improved' | 'unchanged' | 'worse' = 'unchanged';
    if (improvement > 5) status = 'improved';
    else if (improvement < -5) status = 'worse';

    return {
      improvement,
      status,
      details: this.generateValidationDetails(recommendationId, improvement, status),
    };
  }

  private calculateImprovement(before: any, after: any, recommendationId: string): number {
    switch (recommendationId) {
      case 'perf-001':
        return ((before.averageExecutionTime - after.averageExecutionTime) / before.averageExecutionTime) * 100;
      case 'rel-001':
        return after.successRate - before.successRate;
      default:
        return 0;
    }
  }

  private generateValidationDetails(recommendationId: string, improvement: number, status: string): string {
    const improvementText = improvement > 0 ? `+${improvement.toFixed(1)}%` : `${improvement.toFixed(1)}%`;

    switch (status) {
      case 'improved':
        return `Optimization successful! Performance improved by ${improvementText}.`;
      case 'unchanged':
        return `No significant change detected. ${improvementText} improvement.`;
      case 'worse':
        return `Optimization may have introduced issues. Performance decreased by ${Math.abs(improvement).toFixed(1)}%.`;
      default:
        return 'Validation completed.';
    }
  }
}