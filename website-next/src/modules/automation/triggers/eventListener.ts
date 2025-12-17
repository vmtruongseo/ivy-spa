import { Payload } from 'payload';
import { WorkflowEngine } from '../engine/WorkflowEngine';
import { convertWorkflowToPlan } from '../utils/workflowConverter';
import { registerAllActions } from '../actions';

// Ensure actions are registered
// In a real app, this should be done at startup, but doing it here ensures it's ready.
registerAllActions();

export async function handleEventTrigger(payload: Payload, eventName: string, eventData: any) {
  // 0. Check if Automation Module is enabled
  const moduleConfig = await payload.findGlobal({
    slug: 'module-config',
  }) as any;

  // Check nested structure: Advanced Modules -> Enable Workflow Automation
  // Note: The structure in ModuleConfig.ts is tabs -> fields. 
  // Payload flattens this in the API response usually, but let's be safe.
  // Based on ModuleConfig.ts, the field name is 'enableAutomation'.
  if (!moduleConfig?.enableAutomation) {
    // console.log('[Automation] Module is disabled. Skipping event:', eventName);
    return;
  }

  // 1. Find active workflows for this event
  const workflows = await payload.find({
    collection: 'workflows',
    where: {
      and: [
        { active: { equals: true } },
        { triggerType: { equals: 'event' } },
        { 'triggerConfig.event': { equals: eventName } },
      ],
    },
  });

  if (workflows.totalDocs === 0) return;

  console.log(`[Automation] Found ${workflows.totalDocs} workflows for event: ${eventName}`);

  const engine = new WorkflowEngine(payload);

  // 2. Execute each workflow
  for (const workflow of workflows.docs) {
    try {
      // Convert UI state to plan
      if (!workflow.uiState) {
        console.warn(`[Automation] Workflow ${workflow.id} has no UI state.`);
        continue;
      }

      const plan = convertWorkflowToPlan(workflow.uiState as any);
      
      // Create execution record
      const execution = await payload.create({
        collection: 'workflow-executions',
        data: {
          workflow: workflow.id,
          status: 'running',
          startedAt: new Date().toISOString(),
          triggerData: {
            type: 'event',
            name: eventName,
            payload: eventData,
          },
          logs: [],
        },
      });

      try {
        const result = await engine.execute(plan, {
          type: 'event',
          name: eventName,
          payload: eventData,
        });

        // Update execution record on success
        await payload.update({
          collection: 'workflow-executions',
          id: execution.id,
          data: {
            status: 'completed',
            completedAt: new Date().toISOString(),
            context: result, // Save the final variables/context
          },
        });
      } catch (execError) {
        // Update execution record on failure
        await payload.update({
          collection: 'workflow-executions',
          id: execution.id,
          data: {
            status: 'failed',
            completedAt: new Date().toISOString(),
            error: execError instanceof Error ? execError.message : String(execError),
          },
        });
        throw execError; // Re-throw to be caught by outer loop
      }
      
    } catch (err) {
      console.error(`[Automation] Failed to execute workflow ${workflow.id}:`, err);
    }
  }
}
