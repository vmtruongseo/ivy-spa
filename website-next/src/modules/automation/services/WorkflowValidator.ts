import { Payload } from 'payload';

interface Workflow {
  id?: string;
  name: string;
  description?: string;
  triggerType: 'manual' | 'schedule' | 'event';
  triggerConfig?: any;
  uiState?: any;
  steps?: any;
  active: boolean;
  schedule?: {
    enabled: boolean;
    cronExpression?: string;
    timezone?: string;
    nextRun?: string;
  };
}

interface WorkflowStep {
  id: string;
  actionId: string;
  name: string;
  params?: any;
  config?: any;
  connections?: any;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  type: 'error';
  code: string;
  message: string;
  stepId?: string;
  field?: string;
}

export interface ValidationWarning {
  type: 'warning';
  code: string;
  message: string;
  stepId?: string;
  field?: string;
}

export class WorkflowValidator {
  private payload: Payload;

  constructor(payload: Payload) {
    this.payload = payload;
  }

  /**
   * Validate a complete workflow
   */
  async validateWorkflow(workflow: Partial<Workflow>): Promise<ValidationResult> {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    // Basic workflow validation
    this.validateBasicWorkflow(workflow, errors, warnings);

    // Step validation
    if (workflow.steps && Array.isArray(workflow.steps)) {
      for (const step of workflow.steps) {
        this.validateStep(step, errors, warnings);
      }
    }

    // UI State validation (if present)
    if (workflow.uiState) {
      this.validateUIState(workflow.uiState, errors, warnings);
    }

    // Schedule validation (if scheduled workflow)
    if (workflow.triggerType === 'schedule' && workflow.schedule) {
      this.validateSchedule(workflow.schedule, errors, warnings);
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Validate basic workflow properties
   */
  private validateBasicWorkflow(
    workflow: Partial<Workflow>,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    // Required fields
    if (!workflow.name || typeof workflow.name !== 'string' || workflow.name.trim().length === 0) {
      errors.push({
        type: 'error',
        code: 'MISSING_NAME',
        message: 'Workflow name is required and cannot be empty'
      });
    }

    if (!workflow.triggerType || !['manual', 'schedule', 'event'].includes(workflow.triggerType)) {
      errors.push({
        type: 'error',
        code: 'INVALID_TRIGGER_TYPE',
        message: 'Trigger type must be one of: manual, schedule, event'
      });
    }

    // Active status validation
    if (typeof workflow.active !== 'boolean') {
      warnings.push({
        type: 'warning',
        code: 'MISSING_ACTIVE_STATUS',
        message: 'Workflow active status not specified, defaulting to false'
      });
    }

    // Description validation
    if (!workflow.description || workflow.description.trim().length === 0) {
      warnings.push({
        type: 'warning',
        code: 'MISSING_DESCRIPTION',
        message: 'Workflow description is recommended for documentation'
      });
    }
  }

  /**
   * Validate individual workflow step
   */
  private validateStep(
    step: WorkflowStep,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    const stepId = step.id;

    // Required step fields
    if (!step.id || typeof step.id !== 'string') {
      errors.push({
        type: 'error',
        code: 'INVALID_STEP_ID',
        message: 'Step ID is required and must be a string',
        stepId
      });
    }

    if (!step.actionId || typeof step.actionId !== 'string') {
      errors.push({
        type: 'error',
        code: 'MISSING_STEP_TYPE',
        message: 'Step type is required',
        stepId
      });
    }

    if (!step.name || typeof step.name !== 'string' || step.name.trim().length === 0) {
      errors.push({
        type: 'error',
        code: 'MISSING_STEP_NAME',
        message: 'Step name is required',
        stepId
      });
    }

    // Validate step-specific configuration
    this.validateStepConfiguration(step, errors, warnings);

    // Validate connections
    this.validateStepConnections(step, errors, warnings);
  }

  /**
   * Validate step-specific configuration
   */
  private validateStepConfiguration(
    step: WorkflowStep,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    const stepId = step.id;

    switch (step.actionId) {
      case 'send_email':
        this.validateEmailStep(step, errors, warnings);
        break;

      case 'create_record':
        this.validateCreateRecordStep(step, errors, warnings);
        break;

      case 'update_record':
        this.validateUpdateRecordStep(step, errors, warnings);
        break;

      case 'send_notification':
        this.validateNotificationStep(step, errors, warnings);
        break;

      case 'conditional':
        this.validateConditionalStep(step, errors, warnings);
        break;

      case 'delay':
        this.validateDelayStep(step, errors, warnings);
        break;

      case 'webhook':
        this.validateWebhookStep(step, errors, warnings);
        break;

      default:
        warnings.push({
          type: 'warning',
          code: 'UNKNOWN_STEP_TYPE',
          message: `Unknown step type: ${step.actionId}`,
          stepId
        });
    }
  }

  /**
   * Validate email step configuration
   */
  private validateEmailStep(
    step: WorkflowStep,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    const config = step.config as any;
    const stepId = step.id;

    if (!config?.to) {
      errors.push({
        type: 'error',
        code: 'MISSING_EMAIL_RECIPIENT',
        message: 'Email recipient (to) is required',
        stepId,
        field: 'config.to'
      });
    }

    if (!config?.subject) {
      errors.push({
        type: 'error',
        code: 'MISSING_EMAIL_SUBJECT',
        message: 'Email subject is required',
        stepId,
        field: 'config.subject'
      });
    }

    if (!config?.body && !config?.template) {
      errors.push({
        type: 'error',
        code: 'MISSING_EMAIL_CONTENT',
        message: 'Email body or template is required',
        stepId,
        field: 'config.body'
      });
    }
  }

  /**
   * Validate create record step configuration
   */
  private validateCreateRecordStep(
    step: WorkflowStep,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    const config = step.config as any;
    const stepId = step.id;

    if (!config?.collection) {
      errors.push({
        type: 'error',
        code: 'MISSING_COLLECTION',
        message: 'Target collection is required for create record step',
        stepId,
        field: 'config.collection'
      });
    }

    if (!config?.data || typeof config.data !== 'object') {
      errors.push({
        type: 'error',
        code: 'MISSING_RECORD_DATA',
        message: 'Record data is required for create record step',
        stepId,
        field: 'config.data'
      });
    }
  }

  /**
   * Validate update record step configuration
   */
  private validateUpdateRecordStep(
    step: WorkflowStep,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    const config = step.config as any;
    const stepId = step.id;

    if (!config?.collection) {
      errors.push({
        type: 'error',
        code: 'MISSING_COLLECTION',
        message: 'Target collection is required for update record step',
        stepId,
        field: 'config.collection'
      });
    }

    if (!config?.id && !config?.where) {
      errors.push({
        type: 'error',
        code: 'MISSING_RECORD_IDENTIFIER',
        message: 'Record ID or where clause is required for update record step',
        stepId,
        field: 'config.id'
      });
    }

    if (!config?.data || typeof config.data !== 'object') {
      errors.push({
        type: 'error',
        code: 'MISSING_UPDATE_DATA',
        message: 'Update data is required for update record step',
        stepId,
        field: 'config.data'
      });
    }
  }

  /**
   * Validate notification step configuration
   */
  private validateNotificationStep(
    step: WorkflowStep,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    const config = step.config as any;
    const stepId = step.id;

    if (!config?.message) {
      errors.push({
        type: 'error',
        code: 'MISSING_NOTIFICATION_MESSAGE',
        message: 'Notification message is required',
        stepId,
        field: 'config.message'
      });
    }

    if (!config?.recipients && !config?.user && !config?.role) {
      warnings.push({
        type: 'warning',
        code: 'MISSING_NOTIFICATION_RECIPIENTS',
        message: 'No notification recipients specified',
        stepId,
        field: 'config.recipients'
      });
    }
  }

  /**
   * Validate conditional step configuration
   */
  private validateConditionalStep(
    step: WorkflowStep,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    const config = step.config as any;
    const stepId = step.id;

    if (!config?.condition) {
      errors.push({
        type: 'error',
        code: 'MISSING_CONDITION',
        message: 'Condition is required for conditional step',
        stepId,
        field: 'config.condition'
      });
    }

    if (!step.connections?.true && !step.connections?.false) {
      warnings.push({
        type: 'warning',
        code: 'MISSING_CONDITIONAL_BRANCHES',
        message: 'Conditional step should have true/false branches',
        stepId,
        field: 'connections'
      });
    }
  }

  /**
   * Validate delay step configuration
   */
  private validateDelayStep(
    step: WorkflowStep,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    const config = step.config as any;
    const stepId = step.id;

    if (!config?.duration || typeof config.duration !== 'number' || config.duration <= 0) {
      errors.push({
        type: 'error',
        code: 'INVALID_DELAY_DURATION',
        message: 'Delay duration must be a positive number (milliseconds)',
        stepId,
        field: 'config.duration'
      });
    }
  }

  /**
   * Validate webhook step configuration
   */
  private validateWebhookStep(
    step: WorkflowStep,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    const config = step.config as any;
    const stepId = step.id;

    if (!config?.url) {
      errors.push({
        type: 'error',
        code: 'MISSING_WEBHOOK_URL',
        message: 'Webhook URL is required',
        stepId,
        field: 'config.url'
      });
    }

    if (config?.url && !config.url.startsWith('http')) {
      errors.push({
        type: 'error',
        code: 'INVALID_WEBHOOK_URL',
        message: 'Webhook URL must be a valid HTTP/HTTPS URL',
        stepId,
        field: 'config.url'
      });
    }

    if (!config?.method || !['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(config.method)) {
      warnings.push({
        type: 'warning',
        code: 'INVALID_WEBHOOK_METHOD',
        message: 'Webhook method should be one of: GET, POST, PUT, PATCH, DELETE',
        stepId,
        field: 'config.method'
      });
    }
  }

  /**
   * Validate step connections
   */
  private validateStepConnections(
    step: WorkflowStep,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    const stepId = step.id;

    if (!step.connections || typeof step.connections !== 'object') {
      warnings.push({
        type: 'warning',
        code: 'MISSING_CONNECTIONS',
        message: 'Step has no connections defined',
        stepId,
        field: 'connections'
      });
      return;
    }

    // Check for circular references (basic check)
    if (step.connections.next === stepId) {
      errors.push({
        type: 'error',
        code: 'CIRCULAR_REFERENCE',
        message: 'Step cannot connect to itself',
        stepId,
        field: 'connections.next'
      });
    }
  }

  /**
   * Validate UI state (React Flow data)
   */
  private validateUIState(
    uiState: any,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    if (!uiState.nodes || !Array.isArray(uiState.nodes)) {
      errors.push({
        type: 'error',
        code: 'INVALID_UI_NODES',
        message: 'UI state must contain a nodes array'
      });
      return;
    }

    if (!uiState.edges || !Array.isArray(uiState.edges)) {
      errors.push({
        type: 'error',
        code: 'INVALID_UI_EDGES',
        message: 'UI state must contain an edges array'
      });
      return;
    }

    // Validate nodes have required properties
    for (const node of uiState.nodes) {
      if (!node.id) {
        errors.push({
          type: 'error',
          code: 'MISSING_NODE_ID',
          message: 'UI node must have an ID'
        });
      }

      if (!node.type) {
        errors.push({
          type: 'error',
          code: 'MISSING_NODE_TYPE',
          message: 'UI node must have a type',
          stepId: node.id
        });
      }
    }
  }

  /**
   * Validate schedule configuration
   */
  private validateSchedule(
    schedule: any,
    errors: ValidationError[],
    warnings: ValidationWarning[]
  ): void {
    if (!schedule.enabled) {
      warnings.push({
        type: 'warning',
        code: 'SCHEDULE_DISABLED',
        message: 'Scheduled workflow is disabled'
      });
      return;
    }

    if (!schedule.cronExpression || typeof schedule.cronExpression !== 'string') {
      errors.push({
        type: 'error',
        code: 'MISSING_CRON_EXPRESSION',
        message: 'Cron expression is required for scheduled workflows'
      });
    }

    // Basic cron expression validation
    if (schedule.cronExpression) {
      const cronParts = schedule.cronExpression.trim().split(/\s+/);
      if (cronParts.length !== 5) {
        errors.push({
          type: 'error',
          code: 'INVALID_CRON_EXPRESSION',
          message: 'Cron expression must have 5 parts: MINUTE HOUR DAY MONTH DAYOFWEEK'
        });
      }
    }

    if (!schedule.timezone) {
      warnings.push({
        type: 'warning',
        code: 'MISSING_TIMEZONE',
        message: 'Timezone not specified, using default'
      });
    }
  }
}