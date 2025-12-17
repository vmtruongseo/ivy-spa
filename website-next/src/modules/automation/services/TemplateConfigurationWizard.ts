/**
 * Template Configuration Wizards
 *
 * Created: December 2025
 *
 * @module automation/services
 */

import type { Workflow } from '@/payload-types';
import type { WorkflowStep } from '../types';

export interface TemplateConfig {
  id: string;
  name: string;
  description: string;
  category: string;
  complexity: 'basic' | 'intermediate' | 'advanced';
  estimatedSetupTime: number; // minutes
  requiredPermissions: string[];
  prerequisites: string[];
  steps: TemplateStep[];
}

export interface TemplateStep {
  id: string;
  title: string;
  description: string;
  type: 'input' | 'select' | 'multiselect' | 'confirm' | 'info';
  required: boolean;
  validation?: {
    type: 'email' | 'url' | 'number' | 'regex';
    pattern?: string;
    min?: number;
    max?: number;
    message?: string;
  };
  options?: Array<{
    value: string;
    label: string;
    description?: string;
  }>;
  defaultValue?: any;
  dependsOn?: {
    stepId: string;
    condition: 'equals' | 'contains' | 'not_equals';
    value: any;
  };
}

export interface WizardSession {
  id: string;
  templateId: string;
  currentStep: number;
  answers: Map<string, any>;
  startTime: Date;
  completedSteps: Set<string>;
  validationErrors: Map<string, string>;
}

export interface WizardResult {
  success: boolean;
  workflowConfig: Partial<Workflow>;
  summary: {
    templateName: string;
    totalSteps: number;
    completedSteps: number;
    estimatedTime: number;
    requiredPermissions: string[];
  };
  warnings: string[];
  nextSteps: string[];
}

export class TemplateConfigurationWizard {
  private static templates = new Map<string, TemplateConfig>();
  private static activeSessions = new Map<string, WizardSession>();

  /**
   * Register a template configuration
   */
  static registerTemplate(template: TemplateConfig): void {
    this.templates.set(template.id, template);
  }

  /**
   * Get all available templates
   */
  static getTemplates(): TemplateConfig[] {
    return Array.from(this.templates.values());
  }

  /**
   * Get templates by category
   */
  static getTemplatesByCategory(category: string): TemplateConfig[] {
    return Array.from(this.templates.values()).filter(t => t.category === category);
  }

  /**
   * Start a wizard session
   */
  static startWizard(templateId: string): WizardSession {
    const template = this.templates.get(templateId);
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }

    const session: WizardSession = {
      id: `wizard_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      templateId,
      currentStep: 0,
      answers: new Map(),
      startTime: new Date(),
      completedSteps: new Set(),
      validationErrors: new Map(),
    };

    this.activeSessions.set(session.id, session);
    return session;
  }

  /**
   * Get current step for a wizard session
   */
  static getCurrentStep(sessionId: string): TemplateStep | null {
    const session = this.activeSessions.get(sessionId);
    if (!session) return null;

    const template = this.templates.get(session.templateId);
    if (!template) return null;

    const currentStep = template.steps[session.currentStep];
    if (!currentStep) return null;

    // Check dependencies
    if (currentStep.dependsOn) {
      const { stepId, condition, value } = currentStep.dependsOn;
      const dependentValue = session.answers.get(stepId);

      const meetsCondition = this.checkDependencyCondition(dependentValue, condition, value);
      if (!meetsCondition) {
        // Skip this step and move to next
        session.currentStep++;
        return this.getCurrentStep(sessionId);
      }
    }

    return currentStep;
  }

  /**
   * Submit answer for current step
   */
  static submitAnswer(sessionId: string, answer: any): {
    success: boolean;
    nextStep?: TemplateStep;
    validationError?: string;
    completed?: boolean;
  } {
    const session = this.activeSessions.get(sessionId);
    if (!session) {
      return { success: false, validationError: 'Session not found' };
    }

    const template = this.templates.get(session.templateId);
    if (!template) {
      return { success: false, validationError: 'Template not found' };
    }

    const currentStep = template.steps[session.currentStep];
    if (!currentStep) {
      return { success: false, validationError: 'No current step' };
    }

    // Validate answer
    const validationError = this.validateAnswer(answer, currentStep);
    if (validationError) {
      session.validationErrors.set(currentStep.id, validationError);
      return { success: false, validationError };
    }

    // Clear any previous validation error
    session.validationErrors.delete(currentStep.id);

    // Store answer
    session.answers.set(currentStep.id, answer);
    session.completedSteps.add(currentStep.id);

    // Move to next step
    session.currentStep++;

    // Check if wizard is completed
    if (session.currentStep >= template.steps.length) {
      return { success: true, completed: true };
    }

    const nextStep = this.getCurrentStep(sessionId);
    return { success: true, nextStep: nextStep || undefined };
  }

  /**
   * Go back to previous step
   */
  static goBack(sessionId: string): TemplateStep | null {
    const session = this.activeSessions.get(sessionId);
    if (!session || session.currentStep === 0) return null;

    session.currentStep--;
    return this.getCurrentStep(sessionId);
  }

  /**
   * Complete wizard and generate workflow configuration
   */
  static completeWizard(sessionId: string): WizardResult {
    const session = this.activeSessions.get(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    const template = this.templates.get(session.templateId);
    if (!template) {
      throw new Error('Template not found');
    }

    // Generate workflow configuration
    const workflowConfig = this.generateWorkflowConfig(template, session);

    // Generate summary
    const summary = {
      templateName: template.name,
      totalSteps: template.steps.length,
      completedSteps: session.completedSteps.size,
      estimatedTime: template.estimatedSetupTime,
      requiredPermissions: template.requiredPermissions,
    };

    // Generate warnings and next steps
    const warnings = this.generateWarnings(template, session);
    const nextSteps = this.generateNextSteps(template, session);

    // Clean up session
    this.activeSessions.delete(sessionId);

    return {
      success: true,
      workflowConfig,
      summary,
      warnings,
      nextSteps,
    };
  }

  /**
   * Cancel wizard session
   */
  static cancelWizard(sessionId: string): boolean {
    return this.activeSessions.delete(sessionId);
  }

  /**
   * Get wizard progress
   */
  static getWizardProgress(sessionId: string): {
    currentStep: number;
    totalSteps: number;
    completedSteps: number;
    hasErrors: boolean;
  } | null {
    const session = this.activeSessions.get(sessionId);
    if (!session) return null;

    const template = this.templates.get(session.templateId);
    if (!template) return null;

    return {
      currentStep: session.currentStep,
      totalSteps: template.steps.length,
      completedSteps: session.completedSteps.size,
      hasErrors: session.validationErrors.size > 0,
    };
  }

  /**
   * Validate answer against step requirements
   */
  private static validateAnswer(answer: any, step: TemplateStep): string | null {
    // Check required
    if (step.required && (answer === null || answer === undefined || answer === '')) {
      return `${step.title} is required`;
    }

    // Skip validation if not required and empty
    if (!step.required && (answer === null || answer === undefined || answer === '')) {
      return null;
    }

    // Type-specific validation
    if (!step.validation) return null;

    const { type, pattern, min, max, message } = step.validation;

    switch (type) {
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(answer)) {
          return message || 'Please enter a valid email address';
        }
        break;

      case 'url':
        try {
          new URL(answer);
        } catch {
          return message || 'Please enter a valid URL';
        }
        break;

      case 'number':
        const num = Number(answer);
        if (isNaN(num)) {
          return message || 'Please enter a valid number';
        }
        if (min !== undefined && num < min) {
          return message || `Value must be at least ${min}`;
        }
        if (max !== undefined && num > max) {
          return message || `Value must be at most ${max}`;
        }
        break;

      case 'regex':
        if (pattern && !new RegExp(pattern).test(answer)) {
          return message || 'Invalid format';
        }
        break;
    }

    return null;
  }

  /**
   * Check dependency condition
   */
  private static checkDependencyCondition(
    value: any,
    condition: string,
    expectedValue: any
  ): boolean {
    switch (condition) {
      case 'equals':
        return value === expectedValue;
      case 'contains':
        if (Array.isArray(value)) {
          return value.includes(expectedValue);
        }
        return String(value).includes(String(expectedValue));
      case 'not_equals':
        return value !== expectedValue;
      default:
        return true;
    }
  }

  /**
   * Generate workflow configuration from template and answers
   */
  private static generateWorkflowConfig(
    template: TemplateConfig,
    session: WizardSession
  ): Partial<Workflow> {
    // This would be implemented based on specific template logic
    // For now, return a basic structure
    return {
      name: session.answers.get('workflowName') || template.name,
      description: session.answers.get('description') || template.description,
      steps: [], // Would be generated based on template and answers
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  /**
   * Generate warnings based on template and session
   */
  private static generateWarnings(template: TemplateConfig, session: WizardSession): string[] {
    const warnings: string[] = [];

    // Check for incomplete required steps
    const incompleteRequired = template.steps
      .filter(step => step.required && !session.completedSteps.has(step.id))
      .map(step => step.title);

    if (incompleteRequired.length > 0) {
      warnings.push(`Some required steps were not completed: ${incompleteRequired.join(', ')}`);
    }

    // Check for validation errors
    if (session.validationErrors.size > 0) {
      warnings.push(`${session.validationErrors.size} validation errors were present during setup`);
    }

    return warnings;
  }

  /**
   * Generate next steps after wizard completion
   */
  private static generateNextSteps(template: TemplateConfig, session: WizardSession): string[] {
    const nextSteps = [
      'Review the generated workflow configuration',
      'Test the workflow in debug mode',
      'Configure any additional settings as needed',
      'Deploy the workflow to production',
    ];

    // Add template-specific next steps
    if (template.prerequisites.length > 0) {
      nextSteps.unshift('Ensure all prerequisites are met before running the workflow');
    }

    return nextSteps;
  }
}

// Pre-defined templates
TemplateConfigurationWizard.registerTemplate({
  id: 'email-notification',
  name: 'Email Notification Workflow',
  description: 'Send automated email notifications based on triggers',
  category: 'communication',
  complexity: 'basic',
  estimatedSetupTime: 10,
  requiredPermissions: ['email.send'],
  prerequisites: ['SMTP configuration'],
  steps: [
    {
      id: 'workflowName',
      title: 'Workflow Name',
      description: 'Enter a name for your email notification workflow',
      type: 'input',
      required: true,
      validation: {
        type: 'regex',
        pattern: '.{3,}',
        message: 'Name must be at least 3 characters long',
      },
    },
    {
      id: 'triggerType',
      title: 'Trigger Type',
      description: 'When should this workflow run?',
      type: 'select',
      required: true,
      options: [
        { value: 'manual', label: 'Manual Trigger' },
        { value: 'scheduled', label: 'Scheduled' },
        { value: 'event', label: 'Event-based' },
      ],
    },
    {
      id: 'emailTemplate',
      title: 'Email Template',
      description: 'Choose an email template to use',
      type: 'select',
      required: true,
      options: [
        { value: 'welcome', label: 'Welcome Email' },
        { value: 'notification', label: 'General Notification' },
        { value: 'reminder', label: 'Reminder' },
      ],
      dependsOn: {
        stepId: 'triggerType',
        condition: 'not_equals',
        value: 'manual',
      },
    },
    {
      id: 'recipientConfig',
      title: 'Recipient Configuration',
      description: 'How to determine email recipients',
      type: 'select',
      required: true,
      options: [
        { value: 'static', label: 'Static Email Addresses' },
        { value: 'dynamic', label: 'Dynamic from Data' },
        { value: 'role', label: 'User Roles' },
      ],
    },
    {
      id: 'confirmSetup',
      title: 'Confirm Setup',
      description: 'Review your configuration before completing',
      type: 'confirm',
      required: true,
    },
  ],
});

TemplateConfigurationWizard.registerTemplate({
  id: 'data-sync',
  name: 'Data Synchronization Workflow',
  description: 'Sync data between different systems automatically',
  category: 'integration',
  complexity: 'intermediate',
  estimatedSetupTime: 20,
  requiredPermissions: ['data.read', 'data.write'],
  prerequisites: ['API credentials', 'Database access'],
  steps: [
    {
      id: 'workflowName',
      title: 'Workflow Name',
      description: 'Enter a name for your data sync workflow',
      type: 'input',
      required: true,
    },
    {
      id: 'sourceSystem',
      title: 'Source System',
      description: 'Which system contains the source data?',
      type: 'select',
      required: true,
      options: [
        { value: 'database', label: 'Database' },
        { value: 'api', label: 'External API' },
        { value: 'file', label: 'File System' },
      ],
    },
    {
      id: 'targetSystem',
      title: 'Target System',
      description: 'Where should the data be synced to?',
      type: 'select',
      required: true,
      options: [
        { value: 'database', label: 'Database' },
        { value: 'api', label: 'External API' },
        { value: 'file', label: 'File System' },
      ],
    },
    {
      id: 'syncFrequency',
      title: 'Sync Frequency',
      description: 'How often should the sync run?',
      type: 'select',
      required: true,
      options: [
        { value: 'realtime', label: 'Real-time' },
        { value: 'hourly', label: 'Every Hour' },
        { value: 'daily', label: 'Daily' },
        { value: 'weekly', label: 'Weekly' },
      ],
    },
    {
      id: 'errorHandling',
      title: 'Error Handling',
      description: 'How should sync errors be handled?',
      type: 'multiselect',
      required: false,
      options: [
        { value: 'retry', label: 'Retry failed operations' },
        { value: 'notify', label: 'Send notifications' },
        { value: 'log', label: 'Detailed logging' },
        { value: 'rollback', label: 'Rollback on failure' },
      ],
    },
  ],
});