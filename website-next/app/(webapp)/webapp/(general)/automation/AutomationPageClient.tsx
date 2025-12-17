/**
 * Automation Page Client Component - Client-side logic for automation page
 *
 * Created: 2025-12-17
 * @module automation/AutomationPageClient
 */

'use client';

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Plus, Edit, Clock, Zap, Users, Settings, MessageCircle, Bot, FileText, Search, PartyPopper } from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'
import AutomationControlBar from '@/modules/automation/components/AutomationControlBar'
import TemplateStoreModal from '@/modules/automation/components/TemplateStoreModal'
import TemplateWizardModal from '@/modules/automation/components/TemplateWizardModal'
import { ALL_WORKFLOW_TEMPLATES, WorkflowTemplate } from '@/modules/automation/templates'
import { useState, useEffect } from 'react'

interface Workflow {
  id: string;
  name: string;
  description?: string;
  category?: string;
  tags?: string[];
  isActive?: boolean;
  updatedAt: string;
  trigger?: { type: string };
}

interface AutomationPageClientProps {
  initialWorkflows: Workflow[];
  categories: string[];
  allTags: string[];
}

function WorkflowGrid({ workflows }: { workflows: Workflow[] }) {
  return (
    <div className="w-full">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {workflows.map((workflow) => (
        <Card key={workflow.id} className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {workflow.name}
            </CardTitle>
            <div className={`w-2 h-2 rounded-full ${workflow.isActive ? 'bg-green-500' : 'bg-gray-300'}`} />
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground mb-4 line-clamp-2">
              {workflow.description || 'No description'}
            </p>

            {/* Tags */}
            {workflow.tags && workflow.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {workflow.tags.slice(0, 3).map((tag: string, index: number) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
                {workflow.tags.length > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{workflow.tags.length - 3}
                  </Badge>
                )}
              </div>
            )}

            {/* Category */}
            {workflow.category && (
              <Badge variant="outline" className="text-xs mb-3">
                {workflow.category}
              </Badge>
            )}

            {/* Trigger Type */}
            {workflow.trigger && (
              <div className="text-xs text-muted-foreground mb-3">
                Trigger: {workflow.trigger.type}
              </div>
            )}

            {/* Updated Date */}
            <div className="text-xs text-muted-foreground mb-4">
              Updated {format(new Date(workflow.updatedAt), 'MMM d, yyyy')}
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link href={`/webapp/automation/${workflow.id}`}>
                  <Edit className="w-4 h-4 mr-1" />
                  Edit
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
      </div>
    </div>
  )
}

function TemplateGrid({ templates, onInstallTemplate }: { templates: WorkflowTemplate[], onInstallTemplate: (template: WorkflowTemplate) => void }) {
  const DIFFICULTY_COLORS = {
    beginner: 'bg-green-100 text-green-800',
    intermediate: 'bg-yellow-100 text-yellow-800',
    advanced: 'bg-red-100 text-red-800'
  };

  const TEMPLATE_ICONS = {
    marketing: MessageCircle,
    operations: Settings,
    crm: Users,
    social: Bot,
    reporting: FileText
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {templates.map((template) => {
        // Special handling for birthday templates
        const TemplateIcon = template.id.includes('birthday') 
          ? PartyPopper 
          : (TEMPLATE_ICONS[template.category as keyof typeof TEMPLATE_ICONS] || Settings);

        return (
          <Card key={template.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <TemplateIcon className="h-8 w-8 text-ivy-primary" />
                  <div>
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                    <div className="text-sm text-gray-500 capitalize mt-1">
                      {template.category}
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
                  <h4 className="text-sm font-normal text-gray-700 mb-1">Use Cases:</h4>
                  <div className="flex flex-wrap gap-1">
                    {template.useCases.slice(0, 2).map((useCase, index) => (
                      <Badge key={index} variant="outline" className="text-xs font-normal">
                        {useCase}
                      </Badge>
                    ))}
                    {template.useCases.length > 2 && (
                      <Badge variant="outline" className="text-xs font-normal">
                        +{template.useCases.length - 2} more
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <h4 className="text-sm font-normal text-gray-700 mb-1">Tags:</h4>
                  <div className="flex flex-wrap gap-1">
                    {template.tags.slice(0, 3).map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-xs font-normal">
                        {tag}
                      </Badge>
                    ))}
                    {template.tags.length > 3 && (
                      <Badge variant="secondary" className="text-xs font-normal">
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
                  onClick={() => onInstallTemplate(template)}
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
  )
}

export default function AutomationPageClient({
  initialWorkflows,
  categories,
  allTags
}: AutomationPageClientProps) {
  const [workflows, setWorkflows] = useState<Workflow[]>(initialWorkflows)
  const [filteredWorkflows, setFilteredWorkflows] = useState<Workflow[]>(initialWorkflows)
  const [isLoading, setIsLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [activeTab, setActiveTab] = useState('workflows')
  const [isTemplateStoreOpen, setIsTemplateStoreOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<WorkflowTemplate | null>(null)
  const [templateSearchQuery, setTemplateSearchQuery] = useState('')
  const [templateCategoryFilter, setTemplateCategoryFilter] = useState<string>('all')
  const [isWizardOpen, setIsWizardOpen] = useState(false)

  // Update filtered workflows when initial workflows change
  useEffect(() => {
    setWorkflows(initialWorkflows)
    setFilteredWorkflows(initialWorkflows)
    setCurrentPage(1) // Reset to first page when data changes
  }, [initialWorkflows])

  const handleWorkflowsFiltered = (filtered: Workflow[]) => {
    setFilteredWorkflows(filtered)
    setCurrentPage(1) // Reset to first page when filters change
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize)
    setCurrentPage(1) // Reset to first page when page size changes
  }

  const handleInstallTemplate = async (template: WorkflowTemplate) => {
    // Check if template needs configuration
    if (template.requiredConfig && Object.keys(template.requiredConfig).length > 0) {
      setSelectedTemplate(template)
      setIsWizardOpen(true)
    } else {
      // Install directly if no configuration needed
      await handleDirectInstall(template)
    }
  }

  const handleDirectInstall = async (template: WorkflowTemplate) => {
    try {
      setIsLoading(true)
      // Here you would typically create a new workflow from the template
      // For now, we'll just redirect to the new workflow page
      // In a real implementation, you'd create the workflow with the template data
      window.location.href = '/webapp/automation/new?template=true'
    } catch (error) {
      console.error('Failed to install template:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleTemplateStoreInstall = async (nodes: any[], edges: any[]) => {
    try {
      setIsLoading(true)
      // Here you would typically create a new workflow from the template
      // For now, we'll just redirect to the new workflow page
      window.location.href = '/webapp/automation/new?template=true'
    } catch (error) {
      console.error('Failed to install template:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleWizardComplete = async (configuredNodes: any[], configuredEdges: any[]) => {
    try {
      setIsLoading(true)
      // Here you would typically create a new workflow from the configured template
      // For now, we'll just redirect to the new workflow page
      window.location.href = '/webapp/automation/new?template=true'
    } catch (error) {
      console.error('Failed to install configured template:', error)
    } finally {
      setIsLoading(false)
      setIsWizardOpen(false)
      setSelectedTemplate(null)
    }
  }

  // Filter templates based on search and category
  const filteredTemplates = ALL_WORKFLOW_TEMPLATES.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(templateSearchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(templateSearchQuery.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(templateSearchQuery.toLowerCase()));

    const matchesCategory = templateCategoryFilter === 'all' || template.category === templateCategoryFilter;

    return matchesSearch && matchesCategory;
  })

  // Calculate paginated workflows
  const paginatedWorkflows = filteredWorkflows.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const totalPages = Math.ceil(filteredWorkflows.length / pageSize)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-playfair font-bold text-gray-900 mb-2">
            Automation Workflows
          </h1>
          <p className="text-gray-600">
            Create and manage automated workflows for your business processes
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setIsTemplateStoreOpen(true)}
            className="border-ivy-primary text-ivy-primary hover:bg-ivy-primary hover:text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Browse Templates
          </Button>
          <Button asChild className="bg-ivy-primary hover:bg-ivy-primary/90">
            <Link href="/webapp/automation/new">
              <Plus className="w-4 h-4 mr-2" />
              New Workflow
            </Link>
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="workflows">My Workflows</TabsTrigger>
          <TabsTrigger value="templates">Template Store</TabsTrigger>
        </TabsList>

        <TabsContent value="workflows" className="space-y-6">
          {/* Control Bar */}
          <div className="mb-6">
            <AutomationControlBar
              workflows={workflows}
              categories={categories}
              allTags={allTags}
              onWorkflowsFiltered={handleWorkflowsFiltered}
              currentPage={currentPage}
              pageSize={pageSize}
              totalCount={filteredWorkflows.length}
              onPageChange={handlePageChange}
              onPageSizeChange={handlePageSizeChange}
            />
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ivy-primary"></div>
            </div>
          )}

          {/* Workflows Grid */}
          {!isLoading && (
            <>
              {filteredWorkflows.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🔄</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {workflows.length === 0 ? 'No workflows yet' : 'No workflows match your filters'}
                  </h3>
                  <p className="text-gray-500 mb-6">
                    {workflows.length === 0
                      ? 'Create your first automated workflow to get started'
                      : 'Try adjusting your search or filter criteria'
                    }
                  </p>
                  {workflows.length === 0 && (
                    <Button asChild className="bg-ivy-primary hover:bg-ivy-primary/90">
                      <Link href="/webapp/automation/new">
                        <Plus className="w-4 h-4 mr-2" />
                        Create First Workflow
                      </Link>
                    </Button>
                  )}
                </div>
              ) : (
                <div className="w-full">
                  <WorkflowGrid workflows={paginatedWorkflows} />
                </div>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          {/* Template Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search templates..."
                value={templateSearchQuery}
                onChange={(e) => setTemplateSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={templateCategoryFilter}
              onChange={(e) => setTemplateCategoryFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md bg-white text-sm focus:outline-none focus:ring-2 focus:ring-ivy-primary focus:border-transparent"
            >
              <option value="all">All Categories</option>
              <option value="marketing">Marketing</option>
              <option value="operations">Operations</option>
              <option value="crm">CRM</option>
              <option value="social">Social</option>
              <option value="reporting">Reporting</option>
            </select>
          </div>

          {/* Template Grid */}
          {filteredTemplates.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
              <p className="text-gray-500">
                Try adjusting your search or category filter
              </p>
            </div>
          ) : (
            <TemplateGrid templates={filteredTemplates} onInstallTemplate={handleInstallTemplate} />
          )}
        </TabsContent>
      </Tabs>

      {/* Template Store Modal */}
      <TemplateStoreModal
        isOpen={isTemplateStoreOpen}
        onClose={() => {
          setIsTemplateStoreOpen(false)
          setSelectedTemplate(null)
        }}
        onInstallTemplate={handleTemplateStoreInstall}
      />

      {/* Template Configuration Wizard */}
      {selectedTemplate && (
        <TemplateWizardModal
          isOpen={isWizardOpen}
          onClose={() => {
            setIsWizardOpen(false)
            setSelectedTemplate(null)
          }}
          template={selectedTemplate}
          onComplete={handleWizardComplete}
        />
      )}
    </div>
  )
}