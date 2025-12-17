/**
 * Template Configuration Wizard Modal
 * Guides users through configuring a workflow template before installation
 *
 * Created: 2025-12-17
 * @module automation/components/TemplateWizardModal
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, ArrowRight, ArrowLeft, Settings, TestTube, FileText, Eye, MessageCircle, Users, Bot } from 'lucide-react';
import { toast } from 'sonner';
import { WorkflowTemplate } from '../templates';

interface TemplateWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: WorkflowTemplate;
  onComplete: (nodes: any[], edges: any[]) => void;
}

interface ConfigField {
  type: 'text' | 'textarea' | 'number' | 'select' | 'boolean';
  label: string;
  required?: boolean;
  default?: any;
  options?: Array<{ value: string; label: string }>;
  placeholder?: string;
}

const TEMPLATE_ICONS = {
  marketing: MessageCircle,
  operations: Settings,
  crm: Users,
  social: Bot,
  reporting: FileText
};

export default function TemplateWizardModal({
  isOpen,
  onClose,
  template,
  onComplete
}: TemplateWizardModalProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [configValues, setConfigValues] = useState<Record<string, any>>({});
  const [isValidating, setIsValidating] = useState(false);

  const steps = [
    { id: 'overview', title: 'Template Overview', icon: Eye },
    { id: 'config', title: 'Configuration', icon: Settings },
    { id: 'test', title: 'Test Configuration', icon: TestTube },
    { id: 'install', title: 'Install Template', icon: CheckCircle }
  ];

  // Initialize config values with defaults
  useEffect(() => {
    if (template?.requiredConfig) {
      const defaults: Record<string, any> = {};
      Object.entries(template.requiredConfig).forEach(([key, field]) => {
        const configField = field as ConfigField;
        defaults[key] = configField.default || '';
      });
      setConfigValues(defaults);
    }
  }, [template]);

  const handleConfigChange = (key: string, value: any) => {
    setConfigValues(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const validateConfiguration = async () => {
    setIsValidating(true);

    // Basic validation - check required fields
    const requiredFields = Object.entries(template.requiredConfig)
      .filter(([, field]) => (field as ConfigField).required)
      .map(([key]) => key);

    const missingFields = requiredFields.filter(key => !configValues[key]);

    if (missingFields.length > 0) {
      toast.error(`Please fill in required fields: ${missingFields.join(', ')}`);
      setIsValidating(false);
      return false;
    }

    // Simulate API validation for external services
    if (template.category === 'marketing' && configValues.templateId) {
      // Mock validation - in real app, this would call an API
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    setIsValidating(false);
    return true;
  };

  const processTemplateWithConfig = () => {
    if (!template.definition) return { nodes: [], edges: [] };

    // Deep clone the definition
    const processedNodes = JSON.parse(JSON.stringify(template.definition.nodes));
    const processedEdges = JSON.parse(JSON.stringify(template.definition.edges));

    // Replace {{config.key}} and {{trigger.key}} placeholders
    const processValue = (value: any): any => {
      if (typeof value === 'string') {
        // Replace config placeholders
        let processed = value;
        Object.entries(configValues).forEach(([key, val]) => {
          processed = processed.replace(new RegExp(`{{config\\.${key}}}`, 'g'), val);
        });
        return processed;
      } else if (Array.isArray(value)) {
        return value.map(processValue);
      } else if (typeof value === 'object' && value !== null) {
        const processed: Record<string, any> = {};
        Object.entries(value).forEach(([k, v]) => {
          processed[k] = processValue(v);
        });
        return processed;
      }
      return value;
    };

    // Process all nodes
    processedNodes.forEach((node: any) => {
      if (node.data?.config) {
        node.data.config = processValue(node.data.config);
      }
    });

    return { nodes: processedNodes, edges: processedEdges };
  };

  const handleNext = async () => {
    if (currentStep === 1) {
      // Validate configuration before proceeding
      const isValid = await validateConfiguration();
      if (!isValid) return;
    }

    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete installation
      const { nodes, edges } = processTemplateWithConfig();
      onComplete(nodes, edges);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderConfigField = (key: string, field: ConfigField) => {
    const value = configValues[key];

    switch (field.type) {
      case 'text':
        return (
          <div key={key} className="space-y-2">
            <Label htmlFor={key}>
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Input
              id={key}
              value={value || ''}
              onChange={(e) => handleConfigChange(key, e.target.value)}
              placeholder={field.placeholder}
              required={field.required}
            />
          </div>
        );

      case 'textarea':
        return (
          <div key={key} className="space-y-2">
            <Label htmlFor={key}>
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Textarea
              id={key}
              value={value || ''}
              onChange={(e) => handleConfigChange(key, e.target.value)}
              placeholder={field.placeholder}
              required={field.required}
              rows={3}
            />
          </div>
        );

      case 'number':
        return (
          <div key={key} className="space-y-2">
            <Label htmlFor={key}>
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Input
              id={key}
              type="number"
              value={value || ''}
              onChange={(e) => handleConfigChange(key, e.target.value)}
              placeholder={field.placeholder}
              required={field.required}
            />
          </div>
        );

      case 'select':
        return (
          <div key={key} className="space-y-2">
            <Label htmlFor={key}>
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Select
              value={value || ''}
              onValueChange={(val) => handleConfigChange(key, val)}
            >
              <SelectTrigger>
                <SelectValue placeholder={field.placeholder || 'Select an option'} />
              </SelectTrigger>
              <SelectContent>
                {field.options?.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );

      default:
        return null;
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0: // Overview
        const TemplateIcon = TEMPLATE_ICONS[template.category as keyof typeof TEMPLATE_ICONS] || Settings;
        
        return (
          <div className="space-y-6">
            <div className="text-center">
              <TemplateIcon className="w-16 h-16 mx-auto text-ivy-primary mb-4" />
              <h2 className="text-2xl font-playfair mb-2">{template.name}</h2>
              <p className="text-gray-600">{template.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Category</CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge variant="outline" className="capitalize">
                    {template.category}
                  </Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Difficulty</CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge className={
                    template.difficulty === 'beginner' ? 'bg-green-100 text-green-800' :
                    template.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }>
                    {template.difficulty}
                  </Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Setup Time</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center text-sm">
                    <Settings className="w-4 h-4 mr-1" />
                    {template.estimatedTime} minutes
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Use Cases</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1">
                    {template.useCases.slice(0, 2).map((useCase, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {useCase}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      case 1: // Configuration
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium mb-4">Configure Template Settings</h3>
              <p className="text-gray-600 mb-6">
                Fill in the required information to customize this template for your business.
              </p>
            </div>

            <div className="space-y-4">
              {Object.entries(template.requiredConfig).map(([key, field]) =>
                renderConfigField(key, field as ConfigField)
              )}
            </div>
          </div>
        );

      case 2: // Test Configuration
        return (
          <div className="space-y-6">
            <div className="text-center">
              <TestTube className="w-16 h-16 mx-auto text-blue-500 mb-4" />
              <h3 className="text-lg font-medium mb-2">Test Configuration</h3>
              <p className="text-gray-600">
                We'll validate your configuration settings before installation.
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Configuration Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(configValues).map(([key, value]) => (
                    <div key={key} className="flex justify-between text-sm">
                      <span className="font-medium">{key}:</span>
                      <span className="text-gray-600">
                        {typeof value === 'string' && value.length > 20
                          ? `${value.substring(0, 20)}...`
                          : String(value)
                        }
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {isValidating && (
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                <p className="text-sm text-gray-600 mt-2">Validating configuration...</p>
              </div>
            )}
          </div>
        );

      case 3: // Install
        return (
          <div className="space-y-6">
            <div className="text-center">
              <CheckCircle className="w-16 h-16 mx-auto text-green-500 mb-4" />
              <h3 className="text-lg font-medium mb-2">Ready to Install</h3>
              <p className="text-gray-600">
                Your template is configured and ready to be installed.
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Installation Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Template:</span>
                    <span className="font-medium">{template.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Actions:</span>
                    <span className="font-medium">
                      {template.definition?.nodes?.filter((n: any) => n.type === 'action').length || 0}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Connections:</span>
                    <span className="font-medium">
                      {template.definition?.edges?.length || 0}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {React.createElement(steps[currentStep].icon, { className: "w-6 h-6 text-ivy-primary" })}
            {steps[currentStep].title}
          </DialogTitle>
        </DialogHeader>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Step {currentStep + 1} of {steps.length}</span>
            <span>{Math.round(progress)}% Complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Step Content */}
        <div className="min-h-[300px]">
          {renderStepContent()}
        </div>

        {/* Navigation */}
        <div className="flex justify-between pt-4 border-t">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 0}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          <Button
            onClick={handleNext}
            disabled={isValidating}
            className="bg-ivy-primary hover:bg-ivy-primary/90"
          >
            {currentStep === steps.length - 1 ? (
              <>
                <CheckCircle className="w-4 h-4 mr-2" />
                Install Template
              </>
            ) : (
              <>
                Next
                <ArrowRight className="w-4 h-4 mr-2" />
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}