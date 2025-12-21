/**
 * AI Workflow Generation API
 * Generates React Flow workflows from natural language prompts
 *
 * Created: 2025-12-16
 * @module api/ai/workflow-generate
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// Input validation schema
const GenerateWorkflowSchema = z.object({
  prompt: z.string().min(10, 'Prompt must be at least 10 characters').max(1000, 'Prompt must be less than 1000 characters'),
});

// Mock AI response for development - in production, this would call OpenAI/Claude
function generateWorkflowFromPrompt(prompt: string) {
  const promptLower = prompt.toLowerCase();

  // Analyze prompt for common patterns
  const hasBooking = promptLower.includes('booking') || promptLower.includes('appointment');
  const hasEmail = promptLower.includes('email');
  const hasSms = promptLower.includes('sms') || promptLower.includes('zalo') || promptLower.includes('message');
  const hasWait = promptLower.includes('wait') || promptLower.includes('delay');
  const hasCondition = promptLower.includes('if ') || promptLower.includes('when ');
  const hasBirthday = promptLower.includes('birthday');
  const hasVip = promptLower.includes('vip') || promptLower.includes('premium');
  const hasReview = promptLower.includes('review') || promptLower.includes('feedback');

  // Generate workflow based on detected patterns
  const workflow = {
    name: generateWorkflowName(prompt),
    description: generateWorkflowDescription(prompt),
    nodes: [] as any[],
    edges: [] as any[],
    confidence: calculateConfidence(prompt),
    suggestions: generateSuggestions(prompt)
  };

  let nodeId = 1;
  let positionY = 100;

  // Add trigger node
  if (hasBooking) {
    workflow.nodes.push({
      id: `node-${nodeId}`,
      type: 'trigger',
      position: { x: 100, y: positionY },
      data: {
        label: 'Booking Created',
        triggerType: 'booking_created',
        icon: 'calendar'
      }
    });
    nodeId++;
    positionY += 150;
  } else if (hasBirthday) {
    workflow.nodes.push({
      id: `node-${nodeId}`,
      type: 'trigger',
      position: { x: 100, y: positionY },
      data: {
        label: 'Customer Birthday',
        triggerType: 'customer_birthday',
        icon: 'cake'
      }
    });
    nodeId++;
    positionY += 150;
  } else if (hasReview) {
    workflow.nodes.push({
      id: `node-${nodeId}`,
      type: 'trigger',
      position: { x: 100, y: positionY },
      data: {
        label: 'Review Received',
        triggerType: 'review_received',
        icon: 'star'
      }
    });
    nodeId++;
    positionY += 150;
  } else {
    // Default trigger
    workflow.nodes.push({
      id: `node-${nodeId}`,
      type: 'trigger',
      position: { x: 100, y: positionY },
      data: {
        label: 'Custom Trigger',
        triggerType: 'custom',
        icon: 'zap'
      }
    });
    nodeId++;
    positionY += 150;
  }

  const triggerId = workflow.nodes[0].id;

  // Add condition node if detected
  if (hasCondition || hasVip) {
    workflow.nodes.push({
      id: `node-${nodeId}`,
      type: 'condition',
      position: { x: 100, y: positionY },
      data: {
        label: hasVip ? 'Is VIP Customer?' : 'Check Condition',
        conditionType: hasVip ? 'customer_tier' : 'custom',
        operator: 'equals',
        value: hasVip ? 'VIP' : 'true'
      }
    });

    workflow.edges.push({
      id: `edge-${nodeId - 1}-${nodeId}`,
      source: triggerId,
      target: `node-${nodeId}`,
      type: 'smoothstep'
    });

    nodeId++;
    positionY += 150;
  }

  // Add action nodes
  if (hasEmail) {
    workflow.nodes.push({
      id: `node-${nodeId}`,
      type: 'action',
      position: { x: 100, y: positionY },
      data: {
        label: 'Send Email',
        actionType: 'send_email',
        config: {
          template: 'confirmation',
          recipient: '{{customer.email}}'
        }
      }
    });

    workflow.edges.push({
      id: `edge-${nodeId - 1}-${nodeId}`,
      source: workflow.nodes[workflow.nodes.length - 1].id,
      target: `node-${nodeId}`,
      type: 'smoothstep'
    });

    nodeId++;
    positionY += 150;
  }

  if (hasSms) {
    workflow.nodes.push({
      id: `node-${nodeId}`,
      type: 'action',
      position: { x: 100, y: positionY },
      data: {
        label: 'Send SMS/Zalo',
        actionType: 'send_sms',
        config: {
          message: 'Thank you for your booking!',
          recipient: '{{customer.phone}}'
        }
      }
    });

    workflow.edges.push({
      id: `edge-${nodeId - 1}-${nodeId}`,
      source: workflow.nodes[workflow.nodes.length - 1].id,
      target: `node-${nodeId}`,
      type: 'smoothstep'
    });

    nodeId++;
    positionY += 150;
  }

  // Add wait/delay node if detected
  if (hasWait) {
    const waitTime = extractWaitTime(prompt);
    workflow.nodes.push({
      id: `node-${nodeId}`,
      type: 'delay',
      position: { x: 100, y: positionY },
      data: {
        label: `Wait ${waitTime}`,
        delayType: 'fixed',
        duration: waitTime,
        unit: 'hours'
      }
    });

    workflow.edges.push({
      id: `edge-${nodeId - 1}-${nodeId}`,
      source: workflow.nodes[workflow.nodes.length - 1].id,
      target: `node-${nodeId}`,
      type: 'smoothstep'
    });

    nodeId++;
    positionY += 150;
  }

  return workflow;
}

function generateWorkflowName(prompt: string): string {
  const promptLower = prompt.toLowerCase();

  if (promptLower.includes('birthday')) return 'Birthday Campaign Automation';
  if (promptLower.includes('booking') && promptLower.includes('confirmation')) return 'Booking Confirmation Flow';
  if (promptLower.includes('review') || promptLower.includes('feedback')) return 'Review Response Automation';
  if (promptLower.includes('vip') || promptLower.includes('premium')) return 'VIP Customer Welcome Flow';
  if (promptLower.includes('welcome')) return 'Customer Welcome Automation';

  // Extract key words for generic name
  const words = prompt.split(' ').slice(0, 3).join(' ');
  return `${words.charAt(0).toUpperCase() + words.slice(1)} Workflow`;
}

function generateWorkflowDescription(prompt: string): string {
  return `Automated workflow generated from: "${prompt.slice(0, 100)}${prompt.length > 100 ? '...' : ''}"`;
}

function calculateConfidence(prompt: string): number {
  let confidence = 0.5; // Base confidence

  // Increase confidence for specific keywords
  const keywords = ['booking', 'email', 'sms', 'zalo', 'wait', 'delay', 'customer', 'send', 'when', 'if'];
  keywords.forEach(keyword => {
    if (prompt.toLowerCase().includes(keyword)) confidence += 0.05;
  });

  // Increase for clear trigger-action pattern
  if (prompt.toLowerCase().includes('when') && (prompt.toLowerCase().includes('send') || prompt.toLowerCase().includes('email'))) {
    confidence += 0.2;
  }

  return Math.min(confidence, 0.95); // Cap at 95%
}

function generateSuggestions(prompt: string): string[] {
  const suggestions: string[] = [];

  if (!prompt.toLowerCase().includes('customer')) {
    suggestions.push('Consider adding customer data personalization (name, email, phone)');
  }

  if (!prompt.toLowerCase().includes('wait') && !prompt.toLowerCase().includes('delay')) {
    suggestions.push('Add timing delays between actions to improve customer experience');
  }

  if (!prompt.toLowerCase().includes('condition') && !prompt.toLowerCase().includes('if')) {
    suggestions.push('Consider adding conditions for different customer segments (VIP, regular, etc.)');
  }

  if (prompt.toLowerCase().includes('email') && !prompt.toLowerCase().includes('sms')) {
    suggestions.push('Consider adding SMS backup for emails that might not be delivered');
  }

  return suggestions.slice(0, 3); // Max 3 suggestions
}

function extractWaitTime(prompt: string): number {
  const timeMatch = prompt.match(/(\d+)\s*(hour|day|minute)/i);
  if (timeMatch) {
    const value = parseInt(timeMatch[1]);
    const unit = timeMatch[2].toLowerCase();

    switch (unit) {
      case 'day': return value * 24;
      case 'minute': return Math.max(1, value / 60); // Convert to hours, minimum 1 hour
      default: return value;
    }
  }

  return 24; // Default 24 hours
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validation = GenerateWorkflowSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'Invalid input',
          details: validation.error.issues
        },
        { status: 400 }
      );
    }

    const { prompt } = validation.data;

    // Generate workflow (mock implementation)
    const workflow = generateWorkflowFromPrompt(prompt);

    return NextResponse.json({
      success: true,
      workflow
    });

  } catch (error) {
    console.error('Workflow generation error:', error);

    return NextResponse.json(
      {
        error: 'Internal server error',
        message: 'Failed to generate workflow'
      },
      { status: 500 }
    );
  }
}

// GET endpoint for testing
export async function GET() {
  return NextResponse.json({
    message: 'AI Workflow Generation API',
    usage: 'POST /api/ai/workflow-generate with { prompt: string }'
  });
}