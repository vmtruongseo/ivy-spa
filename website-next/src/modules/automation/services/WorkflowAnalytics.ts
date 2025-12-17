/**
 * Workflow Analytics & Performance Monitoring
 *
 * Created: December 2025
 *
 * @module automation/services
 */

import type { WorkflowExecutionResult } from '../types';

export interface WorkflowMetrics {
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  averageExecutionTime: number;
  successRate: number;
  failureRate: number;
  mostUsedActions: Array<{ actionId: string; count: number }>;
  slowestSteps: Array<{ stepId: string; averageTime: number }>;
  errorPatterns: Array<{ error: string; count: number; percentage: number }>;
}

export interface PerformanceReport {
  workflowId: string;
  period: {
    start: Date;
    end: Date;
  };
  metrics: WorkflowMetrics;
  recommendations: string[];
  alerts: Array<{
    type: 'warning' | 'error' | 'info';
    message: string;
    severity: 'low' | 'medium' | 'high';
  }>;
}

export interface ExecutionTrend {
  date: string;
  executions: number;
  successes: number;
  failures: number;
  averageTime: number;
}

export class WorkflowAnalytics {
  private static instance: WorkflowAnalytics;

  public static getInstance(): WorkflowAnalytics {
    if (!WorkflowAnalytics.instance) {
      WorkflowAnalytics.instance = new WorkflowAnalytics();
    }
    return WorkflowAnalytics.instance;
  }

  /**
   * Calculate comprehensive workflow metrics
   */
  async calculateMetrics(
    workflowId: string,
    executions: WorkflowExecutionResult[][],
    startDate?: Date,
    endDate?: Date
  ): Promise<WorkflowMetrics> {
    const filteredExecutions = this.filterExecutionsByDate(executions, startDate, endDate);
    const flattenedResults = filteredExecutions.flat();

    const totalExecutions = flattenedResults.length;
    const successfulExecutions = flattenedResults.filter(r => r.success).length;
    const failedExecutions = totalExecutions - successfulExecutions;

    const executionTimes = flattenedResults
      .filter(r => r.executionTime !== undefined)
      .map(r => r.executionTime!);

    const averageExecutionTime = executionTimes.length > 0
      ? executionTimes.reduce((sum, time) => sum + time, 0) / executionTimes.length
      : 0;

    const successRate = totalExecutions > 0 ? (successfulExecutions / totalExecutions) * 100 : 0;
    const failureRate = 100 - successRate;

    const mostUsedActions = this.calculateMostUsedActions(flattenedResults);
    const slowestSteps = this.calculateSlowestSteps(flattenedResults);
    const errorPatterns = this.analyzeErrorPatterns(flattenedResults);

    return {
      totalExecutions,
      successfulExecutions,
      failedExecutions,
      averageExecutionTime,
      successRate,
      failureRate,
      mostUsedActions,
      slowestSteps,
      errorPatterns,
    };
  }

  /**
   * Generate performance report with recommendations
   */
  async generatePerformanceReport(
    workflowId: string,
    executions: WorkflowExecutionResult[][],
    startDate?: Date,
    endDate?: Date
  ): Promise<PerformanceReport> {
    const metrics = await this.calculateMetrics(workflowId, executions, startDate, endDate);
    const recommendations = this.generateRecommendations(metrics);
    const alerts = this.generateAlerts(metrics);

    return {
      workflowId,
      period: {
        start: startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        end: endDate || new Date(),
      },
      metrics,
      recommendations,
      alerts,
    };
  }

  /**
   * Calculate execution trends over time
   */
  async calculateExecutionTrends(
    executions: WorkflowExecutionResult[][],
    days: number = 30
  ): Promise<ExecutionTrend[]> {
    const trends: Map<string, ExecutionTrend> = new Map();
    const now = new Date();

    // Initialize last N days
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateKey = date.toISOString().split('T')[0];

      trends.set(dateKey, {
        date: dateKey,
        executions: 0,
        successes: 0,
        failures: 0,
        averageTime: 0,
      });
    }

    // Aggregate execution data
    executions.forEach(execution => {
      execution.forEach(step => {
        if (step.timestamp) {
          const stepDate = new Date(step.timestamp).toISOString().split('T')[0];
          const trend = trends.get(stepDate);

          if (trend) {
            trend.executions++;
            if (step.success) {
              trend.successes++;
            } else {
              trend.failures++;
            }

            if (step.executionTime !== undefined) {
              // Simple moving average for execution time
              trend.averageTime = (trend.averageTime + step.executionTime) / 2;
            }
          }
        }
      });
    });

    return Array.from(trends.values());
  }

  /**
   * Identify performance bottlenecks
   */
  async identifyBottlenecks(
    executions: WorkflowExecutionResult[][]
  ): Promise<Array<{
    stepId: string;
    averageTime: number;
    executionCount: number;
    impact: 'high' | 'medium' | 'low';
  }>> {
    const stepStats: Map<string, { totalTime: number; count: number; times: number[] }> = new Map();

    // Collect timing data for each step
    executions.forEach(execution => {
      execution.forEach(step => {
        if (step.executionTime !== undefined) {
          const stats = stepStats.get(step.stepId) || { totalTime: 0, count: 0, times: [] };
          stats.totalTime += step.executionTime;
          stats.count++;
          stats.times.push(step.executionTime);
          stepStats.set(step.stepId, stats);
        }
      });
    });

    // Calculate bottlenecks
    const bottlenecks = Array.from(stepStats.entries())
      .map(([stepId, stats]) => {
        const averageTime = stats.totalTime / stats.count;
        const variance = this.calculateVariance(stats.times);
        const impact = this.determineImpact(averageTime, variance, stats.count);

        return {
          stepId,
          averageTime,
          executionCount: stats.count,
          impact,
        };
      })
      .sort((a, b) => b.averageTime - a.averageTime)
      .slice(0, 10); // Top 10 bottlenecks

    return bottlenecks;
  }

  /**
   * Predict workflow performance
   */
  async predictPerformance(
    historicalData: WorkflowExecutionResult[][],
    predictionDays: number = 7
  ): Promise<{
    predictedExecutions: number;
    predictedSuccessRate: number;
    confidence: number;
    factors: string[];
  }> {
    // Simple linear regression for basic prediction
    const trends = await this.calculateExecutionTrends(historicalData, 30);

    if (trends.length < 7) {
      return {
        predictedExecutions: 0,
        predictedSuccessRate: 0,
        confidence: 0,
        factors: ['Insufficient historical data'],
      };
    }

    // Calculate trend slope
    const recentTrends = trends.slice(-7);
    const executionSlope = this.calculateSlope(recentTrends.map(t => t.executions));
    const successRateSlope = this.calculateSlope(recentTrends.map(t => t.successes / Math.max(t.executions, 1) * 100));

    const lastTrend = recentTrends[recentTrends.length - 1];
    const predictedExecutions = Math.max(0, lastTrend.executions + (executionSlope * predictionDays));
    const predictedSuccessRate = Math.max(0, Math.min(100,
      lastTrend.successes / Math.max(lastTrend.executions, 1) * 100 + (successRateSlope * predictionDays)
    ));

    const confidence = this.calculateConfidence(recentTrends);

    return {
      predictedExecutions: Math.round(predictedExecutions),
      predictedSuccessRate: Math.round(predictedSuccessRate * 100) / 100,
      confidence,
      factors: this.identifyPredictionFactors(trends),
    };
  }

  private filterExecutionsByDate(
    executions: WorkflowExecutionResult[][],
    startDate?: Date,
    endDate?: Date
  ): WorkflowExecutionResult[][] {
    if (!startDate && !endDate) return executions;

    return executions.map(execution =>
      execution.filter(step => {
        if (!step.timestamp) return true;

        const stepDate = new Date(step.timestamp);
        if (startDate && stepDate < startDate) return false;
        if (endDate && stepDate > endDate) return false;

        return true;
      })
    ).filter(execution => execution.length > 0);
  }

  private calculateMostUsedActions(results: WorkflowExecutionResult[]): Array<{ actionId: string; count: number }> {
    const actionCounts: Map<string, number> = new Map();

    results.forEach(result => {
      const count = actionCounts.get(result.stepType) || 0;
      actionCounts.set(result.stepType, count + 1);
    });

    return Array.from(actionCounts.entries())
      .map(([actionId, count]) => ({ actionId, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  private calculateSlowestSteps(results: WorkflowExecutionResult[]): Array<{ stepId: string; averageTime: number }> {
    const stepTimes: Map<string, { totalTime: number; count: number }> = new Map();

    results.forEach(result => {
      if (result.executionTime !== undefined) {
        const stats = stepTimes.get(result.stepId) || { totalTime: 0, count: 0 };
        stats.totalTime += result.executionTime;
        stats.count++;
        stepTimes.set(result.stepId, stats);
      }
    });

    return Array.from(stepTimes.entries())
      .map(([stepId, stats]) => ({
        stepId,
        averageTime: stats.totalTime / stats.count,
      }))
      .sort((a, b) => b.averageTime - a.averageTime)
      .slice(0, 10);
  }

  private analyzeErrorPatterns(results: WorkflowExecutionResult[]): Array<{ error: string; count: number; percentage: number }> {
    const errorCounts: Map<string, number> = new Map();
    const failedResults = results.filter(r => !r.success);

    failedResults.forEach(result => {
      const error = result.error || 'Unknown error';
      const count = errorCounts.get(error) || 0;
      errorCounts.set(error, count + 1);
    });

    const totalFailures = failedResults.length;

    return Array.from(errorCounts.entries())
      .map(([error, count]) => ({
        error,
        count,
        percentage: totalFailures > 0 ? (count / totalFailures) * 100 : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  private generateRecommendations(metrics: WorkflowMetrics): string[] {
    const recommendations: string[] = [];

    if (metrics.successRate < 80) {
      recommendations.push('Consider implementing retry logic for failed executions');
    }

    if (metrics.averageExecutionTime > 30000) { // 30 seconds
      recommendations.push('Workflow execution is slow. Consider optimizing step performance');
    }

    if (metrics.errorPatterns.length > 0) {
      const topError = metrics.errorPatterns[0];
      if (topError.percentage > 20) {
        recommendations.push(`Address the most common error: "${topError.error}" (${topError.percentage.toFixed(1)}% of failures)`);
      }
    }

    if (metrics.slowestSteps.length > 0) {
      const slowestStep = metrics.slowestSteps[0];
      if (slowestStep.averageTime > 10000) { // 10 seconds
        recommendations.push(`Optimize step "${slowestStep.stepId}" which takes ${slowestStep.averageTime.toFixed(0)}ms on average`);
      }
    }

    return recommendations;
  }

  private generateAlerts(metrics: WorkflowMetrics): Array<{ type: 'warning' | 'error' | 'info'; message: string; severity: 'low' | 'medium' | 'high' }> {
    const alerts: Array<{ type: 'warning' | 'error' | 'info'; message: string; severity: 'low' | 'medium' | 'high' }> = [];

    if (metrics.failureRate > 20) {
      alerts.push({
        type: 'error',
        message: `High failure rate: ${metrics.failureRate.toFixed(1)}% of executions are failing`,
        severity: 'high',
      });
    } else if (metrics.failureRate > 10) {
      alerts.push({
        type: 'warning',
        message: `Moderate failure rate: ${metrics.failureRate.toFixed(1)}% of executions are failing`,
        severity: 'medium',
      });
    }

    if (metrics.averageExecutionTime > 60000) { // 1 minute
      alerts.push({
        type: 'warning',
        message: `Workflow execution is very slow: ${metrics.averageExecutionTime.toFixed(0)}ms average`,
        severity: 'medium',
      });
    }

    if (metrics.totalExecutions === 0) {
      alerts.push({
        type: 'info',
        message: 'No executions recorded yet. Start using the workflow to see analytics.',
        severity: 'low',
      });
    }

    return alerts;
  }

  private calculateVariance(values: number[]): number {
    if (values.length === 0) return 0;

    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    return squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
  }

  private determineImpact(averageTime: number, variance: number, count: number): 'high' | 'medium' | 'low' {
    const coefficientOfVariation = Math.sqrt(variance) / averageTime;

    if (averageTime > 30000 && coefficientOfVariation > 0.5) {
      return 'high';
    } else if (averageTime > 15000 || coefficientOfVariation > 0.3) {
      return 'medium';
    }

    return 'low';
  }

  private calculateSlope(values: number[]): number {
    if (values.length < 2) return 0;

    const n = values.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = values.reduce((sum, val) => sum + val, 0);
    const sumXY = values.reduce((sum, val, index) => sum + (val * index), 0);
    const sumXX = (n * (n - 1) * (2 * n - 1)) / 6;

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    return slope;
  }

  private calculateConfidence(trends: ExecutionTrend[]): number {
    if (trends.length < 7) return 0;

    // Calculate coefficient of variation for recent executions
    const recentExecutions = trends.slice(-7).map(t => t.executions);
    const mean = recentExecutions.reduce((sum, val) => sum + val, 0) / recentExecutions.length;
    const variance = this.calculateVariance(recentExecutions);
    const cv = Math.sqrt(variance) / mean;

    // Convert to confidence score (0-100)
    return Math.max(0, Math.min(100, 100 - (cv * 100)));
  }

  private identifyPredictionFactors(trends: ExecutionTrend[]): string[] {
    const factors: string[] = [];
    const recentTrends = trends.slice(-7);

    if (recentTrends.length < 7) {
      factors.push('Limited historical data');
      return factors;
    }

    const executionTrend = this.calculateSlope(recentTrends.map(t => t.executions));
    if (executionTrend > 0) {
      factors.push('Increasing execution volume');
    } else if (executionTrend < 0) {
      factors.push('Decreasing execution volume');
    } else {
      factors.push('Stable execution volume');
    }

    const successRates = recentTrends.map(t => t.successes / Math.max(t.executions, 1));
    const successTrend = this.calculateSlope(successRates);
    if (successTrend > 0) {
      factors.push('Improving success rate');
    } else if (successTrend < 0) {
      factors.push('Declining success rate');
    }

    return factors;
  }
}