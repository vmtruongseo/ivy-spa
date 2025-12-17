export interface WorkflowStep {
  id: string;
  actionId: string;
  params: Record<string, any>;
  nextStepId?: string | null;
}

export interface WorkflowExecutionResult {
  stepId: string;
  stepType: string;
  success: boolean;
  error?: string;
  executionTime?: number;
  output?: any;
  timestamp: string;
}

export interface WorkflowExecutionPlan {
  startStepId: string;
  steps: Record<string, WorkflowStep>;
}

export interface WorkflowContext {
  trigger: {
    type: 'event' | 'schedule' | 'manual';
    name?: string;
    payload?: any;
  };
  [key: string]: any;
}

export interface ActionHandler {
  (params: any, context: WorkflowContext): Promise<any>;
}
