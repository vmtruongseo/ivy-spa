/**
 * AI Workflow Generator - Generate workflows from natural language prompts
 *
 * Created: 2025-12-16
 * @module automation/components/AIWorkflowGenerator
 */

'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Sparkles, Lightbulb, Zap } from 'lucide-react';
import { toast } from 'sonner';

interface AIWorkflowGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerateWorkflow: (nodes: any[], edges: any[]) => void;
}

interface GeneratedWorkflow {
  name: string;
  description: string;
  nodes: any[];
  edges: any[];
  confidence: number;
  suggestions: string[];
}

const EXAMPLE_PROMPTS = [
  "Send a Zalo message when a customer books an appointment",
  "Create a birthday campaign that sends SMS and email reminders",
  "Set up automated room cleaning notifications after services",
  "Build a VIP customer welcome flow with personalized offers",
  "Create a review response automation for Google My Business"
];

export default function AIWorkflowGenerator({ isOpen, onClose, onGenerateWorkflow }: AIWorkflowGeneratorProps) {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedWorkflow, setGeneratedWorkflow] = useState<GeneratedWorkflow | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a workflow description');
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch('/api/ai/workflow-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });

      if (!response.ok) {
        throw new Error('Failed to generate workflow');
      }

      const data = await response.json();
      setGeneratedWorkflow(data.workflow);
      toast.success('Workflow generated successfully!');
    } catch (error) {
      console.error('Generation error:', error);
      toast.error('Failed to generate workflow. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUseWorkflow = () => {
    if (generatedWorkflow) {
      onGenerateWorkflow(generatedWorkflow.nodes, generatedWorkflow.edges);
      onClose();
      setPrompt('');
      setGeneratedWorkflow(null);
    }
  };

  const handleExampleClick = (examplePrompt: string) => {
    setPrompt(examplePrompt);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-playfair flex items-center space-x-2">
            <Sparkles className="h-6 w-6 text-ivy-primary" />
            <span>AI Workflow Generator</span>
          </DialogTitle>
          <p className="text-gray-600">
            Describe your automation workflow in natural language and let AI create it for you
          </p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Prompt Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Describe your workflow
            </label>
            <Textarea
              placeholder="e.g., Send a welcome SMS when a new customer registers, then wait 24 hours and send a follow-up email with special offers..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
              className="resize-none"
            />
          </div>

          {/* Example Prompts */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center space-x-2">
              <Lightbulb className="h-4 w-4" />
              <span>Example prompts:</span>
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {EXAMPLE_PROMPTS.map((example, index) => (
                <button
                  key={index}
                  onClick={() => handleExampleClick(example)}
                  className="text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-sm text-gray-600 hover:text-gray-900"
                >
                  "{example}"
                </button>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <Button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="w-full bg-ivy-primary hover:bg-ivy-primary/90"
            size="lg"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating workflow...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Workflow
              </>
            )}
          </Button>

          {/* Generated Workflow Preview */}
          {generatedWorkflow && (
            <Card className="border-ivy-primary/20">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{generatedWorkflow.name}</CardTitle>
                    <CardDescription>{generatedWorkflow.description}</CardDescription>
                  </div>
                  <Badge className="bg-green-100 text-green-800">
                    {Math.round(generatedWorkflow.confidence * 100)}% confidence
                  </Badge>
                </div>
              </CardHeader>

              <CardContent>
                <div className="space-y-4">
                  {/* Workflow Stats */}
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="text-2xl font-bold text-ivy-primary">
                        {generatedWorkflow.nodes.length}
                      </div>
                      <div className="text-sm text-gray-600">Nodes</div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="text-2xl font-bold text-ivy-primary">
                        {generatedWorkflow.edges.length}
                      </div>
                      <div className="text-sm text-gray-600">Connections</div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="text-2xl font-bold text-ivy-primary">
                        <Zap className="h-6 w-6 mx-auto" />
                      </div>
                      <div className="text-sm text-gray-600">AI Generated</div>
                    </div>
                  </div>

                  {/* Suggestions */}
                  {generatedWorkflow.suggestions.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">AI Suggestions:</h4>
                      <ul className="space-y-1">
                        {generatedWorkflow.suggestions.map((suggestion, index) => (
                          <li key={index} className="text-sm text-gray-600 flex items-start space-x-2">
                            <span className="text-ivy-primary mt-1">•</span>
                            <span>{suggestion}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex space-x-3">
                    <Button
                      onClick={handleUseWorkflow}
                      className="flex-1 bg-ivy-primary hover:bg-ivy-primary/90"
                    >
                      Use This Workflow
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setGeneratedWorkflow(null)}
                      className="flex-1"
                    >
                      Generate Another
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tips */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-4">
              <div className="flex items-start space-x-3">
                <Lightbulb className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="text-sm font-medium text-blue-900 mb-1">Tips for better results:</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Be specific about triggers (e.g., "when booking created")</li>
                    <li>• Mention communication channels (SMS, ZNS, email)</li>
                    <li>• Include timing (wait X hours/days)</li>
                    <li>• Specify conditions (if rating &gt; 4, if VIP customer)</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
