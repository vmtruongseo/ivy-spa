import { WorkflowExecutionPlan, WorkflowStep } from '../types';

interface ReactFlowNode {
  id: string;
  type?: string;
  data: {
    label?: string;
    action?: string; // The action ID (e.g., 'core.log')
    params?: Record<string, any>; // The params for the action
    [key: string]: any;
  };
}

interface ReactFlowEdge {
  id: string;
  source: string;
  target: string;
}

interface WorkflowUIState {
  nodes: ReactFlowNode[];
  edges: ReactFlowEdge[];
}

export type { WorkflowUIState };

export function convertWorkflowToPlan(uiState: WorkflowUIState): WorkflowExecutionPlan {
  const { nodes, edges } = uiState;
  const steps: Record<string, WorkflowStep> = {};
  let startStepId = '';

  // 1. Map nodes to steps
  nodes.forEach((node) => {
    if (node.type === 'input') {
      startStepId = node.id;
      // The start node usually doesn't have an action, it just passes control.
      // But for our engine, we might want a 'noop' or just point to the next one.
      // Let's treat the start node as a step that does nothing but point to the next.
      steps[node.id] = {
        id: node.id,
        actionId: 'core.noop', // We might need to register this
        params: {},
        nextStepId: null,
      };
    } else {
      steps[node.id] = {
        id: node.id,
        actionId: node.data.action || 'core.log', // Default or error
        params: node.data.params || {},
        nextStepId: null,
      };
    }
  });

  // 2. Link steps using edges
  edges.forEach((edge) => {
    const sourceStep = steps[edge.source];
    if (sourceStep) {
      // We assume linear flow for now (one output per node)
      sourceStep.nextStepId = edge.target;
    }
  });

  // Optimization: If the start node is just a trigger placeholder, 
  // we could technically skip it if the engine handled it, 
  // but keeping it as a 'noop' step is safer for visualization consistency.

  return {
    startStepId,
    steps,
  };
}
