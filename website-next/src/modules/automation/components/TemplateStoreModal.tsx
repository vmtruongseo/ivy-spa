/**
 * Template Store Modal - Browse and install workflow templates
 *
 * Created: 2025-12-16
 * @module automation/components/TemplateStoreModal
 */

'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Clock, Star, Zap, Users, Settings, MessageCircle, ShoppingCart, FileText, Bot } from 'lucide-react';
import { toast } from 'sonner';
import { ALL_WORKFLOW_TEMPLATES, TEMPLATE_CATEGORIES, WorkflowTemplate } from '../templates';
import TemplateWizardModal from './TemplateWizardModal';

interface TemplateStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInstallTemplate: (nodes: any[], edges: any[]) => void;
}

const DIFFICULTY_COLORS = {
  beginner: 'bg-green-100 text-green-800',
  intermediate: 'bg-yellow-100 text-yellow-800',
  advanced: 'bg-red-100 text-red-800'
};

const CATEGORY_ICONS = {
  marketing: MessageCircle,
  operations: Settings,
  crm: Users,
  social: Bot,
  reporting: FileText
};

export default function TemplateStoreModal({ isOpen, onClose, onInstallTemplate }: TemplateStoreModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<WorkflowTemplate | null>(null);
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  const filteredTemplates = ALL_WORKFLOW_TEMPLATES.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const handleInstall = (template: WorkflowTemplate) => {
    if (template.definition?.nodes && template.definition?.edges) {
      // Check if template needs configuration
      if (template.requiredConfig && Object.keys(template.requiredConfig).length > 0) {
        setSelectedTemplate(template);
        setIsWizardOpen(true);
      } else {
        // Install directly if no configuration needed
        onInstallTemplate(template.definition.nodes, template.definition.edges);
        toast.success(`Template "${template.name}" applied!`);
        onClose();
      }
    } else {
      toast.error('This template has an invalid definition.');
    }
  };

  const handleWizardComplete = (configuredNodes: any[], configuredEdges: any[]) => {
    onInstallTemplate(configuredNodes, configuredEdges);
    toast.success(`Template "${selectedTemplate?.name}" configured and applied!`);
    setIsWizardOpen(false);
    setSelectedTemplate(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-playfair">Workflow Template Store</DialogTitle>
          <p className="text-gray-600">Choose from pre-built automation templates to get started quickly</p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Category Tabs */}
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="marketing">Marketing</TabsTrigger>
              <TabsTrigger value="operations">Operations</TabsTrigger>
              <TabsTrigger value="crm">CRM</TabsTrigger>
              <TabsTrigger value="social">Social</TabsTrigger>
            </TabsList>

            <TabsContent value={selectedCategory} className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTemplates.map((template) => {
                  const CategoryIcon = CATEGORY_ICONS[template.category as keyof typeof CATEGORY_ICONS] || Settings;

                  return (
                    <Card key={template.id} className="hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="text-2xl">{template.icon}</div>
                            <div>
                              <CardTitle className="text-lg">{template.name}</CardTitle>
                              <div className="flex items-center space-x-2 mt-1">
                                <CategoryIcon className="h-4 w-4 text-gray-500" />
                                <span className="text-sm text-gray-500 capitalize">{template.category}</span>
                              </div>
                            </div>
                          </div>
                          <Badge className={DIFFICULTY_COLORS[template.difficulty]}>
                            {template.difficulty}
                          </Badge>
                        </div>
                      </CardHeader>

                      <CardContent>
                        <CardDescription className="mb-4">
                          {template.description}
                        </CardDescription>

                        <div className="space-y-3">
                          {/* Use Cases */}
                          <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-1">Use Cases:</h4>
                            <div className="flex flex-wrap gap-1">
                              {template.useCases.slice(0, 2).map((useCase, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {useCase}
                                </Badge>
                              ))}
                              {template.useCases.length > 2 && (
                                <Badge variant="outline" className="text-xs">
                                  +{template.useCases.length - 2} more
                                </Badge>
                              )}
                            </div>
                          </div>

                          {/* Tags */}
                          <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-1">Tags:</h4>
                            <div className="flex flex-wrap gap-1">
                              {template.tags.slice(0, 3).map((tag, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                              {template.tags.length > 3 && (
                                <Badge variant="secondary" className="text-xs">
                                  +{template.tags.length - 3}
                                </Badge>
                              )}
                            </div>
                          </div>

                          {/* Metadata */}
                          <div className="flex items-center justify-between text-sm text-gray-500">
                            <div className="flex items-center space-x-1">
                              <Clock className="h-4 w-4" />
                              <span>{template.estimatedTime}min setup</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Zap className="h-4 w-4" />
                              <span>{template.industry}</span>
                            </div>
                          </div>

                          {/* Install Button */}
                          <Button
                            onClick={() => handleInstall(template)}
                            className="w-full bg-ivy-primary hover:bg-ivy-primary/90"
                          >
                            Install Template
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {filteredTemplates.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
                  <p className="text-gray-500">
                    Try adjusting your search or category filter
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>

      {/* Template Configuration Wizard */}
      {selectedTemplate && (
        <TemplateWizardModal
          isOpen={isWizardOpen}
          onClose={() => {
            setIsWizardOpen(false);
            setSelectedTemplate(null);
          }}
          template={selectedTemplate}
          onComplete={handleWizardComplete}
        />
      )}
    </Dialog>
  );
}
