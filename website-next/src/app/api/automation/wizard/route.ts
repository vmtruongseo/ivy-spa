/**
 * Template Configuration Wizard API
 *
 * Created: December 2025
 *
 * @module automation/api/wizard
 */

import { NextRequest, NextResponse } from 'next/server';
import { TemplateConfigurationWizard } from '@/modules/automation/services/TemplateConfigurationWizard';

export async function POST(request: NextRequest) {
  try {
    const { action, templateId, sessionId, answer } = await request.json();

    switch (action) {
      case 'start_wizard': {
        if (!templateId) {
          return NextResponse.json(
            { error: 'templateId is required' },
            { status: 400 }
          );
        }

        const session = TemplateConfigurationWizard.startWizard(templateId);
        const currentStep = TemplateConfigurationWizard.getCurrentStep(session.id);

        return NextResponse.json({
          session: {
            id: session.id,
            templateId: session.templateId,
            currentStep: session.currentStep,
          },
          currentStep,
        });
      }

      case 'submit_answer': {
        if (!sessionId) {
          return NextResponse.json(
            { error: 'sessionId is required' },
            { status: 400 }
          );
        }

        const result = TemplateConfigurationWizard.submitAnswer(sessionId, answer);

        if (!result.success) {
          return NextResponse.json(
            { error: result.validationError },
            { status: 400 }
          );
        }

        if (result.completed) {
          const wizardResult = TemplateConfigurationWizard.completeWizard(sessionId);
          return NextResponse.json({
            completed: true,
            result: wizardResult,
          });
        }

        return NextResponse.json({
          completed: false,
          nextStep: result.nextStep,
        });
      }

      case 'go_back': {
        if (!sessionId) {
          return NextResponse.json(
            { error: 'sessionId is required' },
            { status: 400 }
          );
        }

        const previousStep = TemplateConfigurationWizard.goBack(sessionId);
        return NextResponse.json({ previousStep });
      }

      case 'cancel_wizard': {
        if (!sessionId) {
          return NextResponse.json(
            { error: 'sessionId is required' },
            { status: 400 }
          );
        }

        const success = TemplateConfigurationWizard.cancelWizard(sessionId);
        return NextResponse.json({ success });
      }

      case 'complete_wizard': {
        if (!sessionId) {
          return NextResponse.json(
            { error: 'sessionId is required' },
            { status: 400 }
          );
        }

        const result = TemplateConfigurationWizard.completeWizard(sessionId);
        return NextResponse.json({ result });
      }

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Wizard API error:', error);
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
    const sessionId = searchParams.get('sessionId');
    const category = searchParams.get('category');

    if (action === 'templates') {
      if (category) {
        const templates = TemplateConfigurationWizard.getTemplatesByCategory(category);
        return NextResponse.json({ templates });
      } else {
        const templates = TemplateConfigurationWizard.getTemplates();
        return NextResponse.json({ templates });
      }
    }

    if (action === 'current_step' && sessionId) {
      const currentStep = TemplateConfigurationWizard.getCurrentStep(sessionId);
      const progress = TemplateConfigurationWizard.getWizardProgress(sessionId);

      return NextResponse.json({
        currentStep,
        progress,
      });
    }

    if (action === 'wizard_progress' && sessionId) {
      const progress = TemplateConfigurationWizard.getWizardProgress(sessionId);
      return NextResponse.json({ progress });
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Wizard API GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}