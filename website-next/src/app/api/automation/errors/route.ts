/**
 * Enhanced Error Handling & Reporting API
 *
 * Created: December 2025
 *
 * @module automation/api/errors
 */

import { NextRequest, NextResponse } from 'next/server';
import { EnhancedErrorHandler } from '@/modules/automation/services/EnhancedErrorHandler';

interface WorkflowExecutionResult {
  stepId: string;
  stepType: string;
  success: boolean;
  error?: string;
  executionTime?: number;
  output?: any;
  timestamp: string;
}

export async function POST(request: NextRequest) {
  try {
    const { action, workflowId, stepResults, retryResults } = await request.json();

    switch (action) {
      case 'generate_report': {
        if (!workflowId || !stepResults || !retryResults) {
          return NextResponse.json(
            { error: 'workflowId, stepResults, and retryResults are required' },
            { status: 400 }
          );
        }

        // Convert retryResults from object to Map
        const retryResultsMap = new Map(Object.entries(retryResults)) as Map<string, any>;

        const report = EnhancedErrorHandler.createErrorReport(
          workflowId,
          stepResults as WorkflowExecutionResult[],
          retryResultsMap
        );

        return NextResponse.json({ report });
      }

      case 'analyze_errors': {
        if (!stepResults || !retryResults) {
          return NextResponse.json(
            { error: 'stepResults and retryResults are required' },
            { status: 400 }
          );
        }

        // Convert retryResults from object to Map
        const retryResultsMap = new Map(Object.entries(retryResults)) as Map<string, any>;

        const analysis = EnhancedErrorHandler.createErrorReport(
          'analysis',
          stepResults as WorkflowExecutionResult[],
          retryResultsMap
        );

        return NextResponse.json({ analysis });
      }

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Error API error:', error);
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

    if (action === 'retry_config') {
      // Return default retry configuration
      const defaultConfig = {
        maxAttempts: 3,
        backoffMultiplier: 2,
        initialDelay: 1000,
        maxDelay: 30000,
        retryableErrors: [
          'ECONNRESET',
          'ETIMEDOUT',
          'ECONNREFUSED',
          'ENOTFOUND',
          '429',
          '500',
          '502',
          '503',
          '504',
        ],
      };

      return NextResponse.json({ config: defaultConfig });
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error API GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}