import React from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Mail, MessageSquare, Clock, GitBranch, Zap, FileText, User, Calendar, Database, CreditCard, Bell, Code, Bot, Search, Image, Calculator } from 'lucide-react';

interface NodeType {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  category: string;
  action: string;
  defaultParams: Record<string, any>;
}

const nodeTypes: NodeType[] = [
  // Communication
  {
    id: 'email',
    name: 'Send Email',
    description: 'Send an email to a customer or staff member',
    icon: <Mail className="w-5 h-5" />,
    category: 'Communication',
    action: 'core.send_email',
    defaultParams: { to: '', subject: '', html: '' }
  },
  {
    id: 'zalo',
    name: 'Send Zalo Message',
    description: 'Send a message via Zalo messenger',
    icon: <MessageSquare className="w-5 h-5" />,
    category: 'Communication',
    action: 'zalo.send_message',
    defaultParams: { zaloUserId: '', message: '' }
  },
  // Timing
  {
    id: 'wait',
    name: 'Wait/Delay',
    description: 'Pause the workflow for a specified time',
    icon: <Clock className="w-5 h-5" />,
    category: 'Timing',
    action: 'logic.delay',
    defaultParams: { duration: 60, unit: 'minutes' }
  },
  // Logic
  {
    id: 'condition',
    name: 'Condition',
    description: 'Branch the workflow based on a condition',
    icon: <GitBranch className="w-5 h-5" />,
    category: 'Logic',
    action: 'logic.condition',
    defaultParams: { field: '', operator: 'equals', value: '' }
  },
  {
    id: 'code',
    name: 'Run Code',
    description: 'Execute custom JavaScript code',
    icon: <Code className="w-5 h-5" />,
    category: 'Logic',
    action: 'logic.code',
    defaultParams: { code: 'return input;' }
  },
  // AI & Content
  {
    id: 'generate_content',
    name: 'Generate Content',
    description: 'Use AI to generate text content',
    icon: <Bot className="w-5 h-5" />,
    category: 'AI',
    action: 'ai.generate_content',
    defaultParams: { prompt: '', systemPrompt: '', tone: 'professional' }
  },
  {
    id: 'analyze_sentiment',
    name: 'Analyze Sentiment',
    description: 'Analyze text sentiment using AI',
    icon: <Bot className="w-5 h-5" />,
    category: 'AI',
    action: 'ai.analyze_sentiment',
    defaultParams: { text: '' }
  },
  {
    id: 'generate_image',
    name: 'Generate Image',
    description: 'Create images using AI',
    icon: <Image className="w-5 h-5" />,
    category: 'AI',
    action: 'ai.generate_image',
    defaultParams: { prompt: '', style: 'realistic' }
  },
  // Data & Scraping
  {
    id: 'scraper',
    name: 'Web Scraper',
    description: 'Extract data from websites',
    icon: <Search className="w-5 h-5" />,
    category: 'Data',
    action: 'action.scraper.crawl',
    defaultParams: { source: '', limit: 10 }
  },
  {
    id: 'http_request',
    name: 'HTTP Request',
    description: 'Make HTTP API calls',
    icon: <Zap className="w-5 h-5" />,
    category: 'Data',
    action: 'action.http.request',
    defaultParams: { method: 'GET', url: '', headers: {} }
  },
  // Actions
  {
    id: 'update_booking',
    name: 'Update Booking',
    description: 'Change the status of a booking',
    icon: <Calendar className="w-5 h-5" />,
    category: 'Actions',
    action: 'booking.update_status',
    defaultParams: { status: 'confirmed' }
  },
  {
    id: 'create_notification',
    name: 'Create Notification',
    description: 'Create an in-app notification',
    icon: <Bell className="w-5 h-5" />,
    category: 'Actions',
    action: 'action.notification.create',
    defaultParams: { title: '', message: '', type: 'info', assigneeId: '' }
  },
  {
    id: 'create_task',
    name: 'Create Task',
    description: 'Create a task for staff members',
    icon: <FileText className="w-5 h-5" />,
    category: 'Actions',
    action: 'action.task.create',
    defaultParams: { title: '', description: '', assigneeId: '', dueDate: '' }
  },
  {
    id: 'upload_media',
    name: 'Upload Media',
    description: 'Upload files to media library',
    icon: <Image className="w-5 h-5" />,
    category: 'Actions',
    action: 'action.media.upload',
    defaultParams: { images: [], category: '', tags: [] }
  },
  {
    id: 'sync_audience',
    name: 'Sync Audience',
    description: 'Sync customer data to external platforms',
    icon: <User className="w-5 h-5" />,
    category: 'Actions',
    action: 'action.ad_tech.sync_audience',
    defaultParams: { platform: 'facebook', audienceId: '', action: 'add', customerId: '' }
  },
  {
    id: 'send_push',
    name: 'Send Push Notification',
    description: 'Send mobile push notifications',
    icon: <Bell className="w-5 h-5" />,
    category: 'Actions',
    action: 'action.notification.send_app_push',
    defaultParams: { title: '', message: '', targetUsers: 'all' }
  },
  // CRM
  {
    id: 'update_customer',
    name: 'Update Customer',
    description: 'Update customer information',
    icon: <User className="w-5 h-5" />,
    category: 'CRM',
    action: 'customer.update',
    defaultParams: { field: '', value: '' }
  },
  {
    id: 'add_tag',
    name: 'Add Customer Tag',
    description: 'Add tags to customer profiles',
    icon: <User className="w-5 h-5" />,
    category: 'CRM',
    action: 'action.crm.add_tag',
    defaultParams: { customerId: '', tag: '' }
  },
  // Payment
  {
    id: 'process_payment',
    name: 'Process Payment',
    description: 'Process a payment transaction',
    icon: <CreditCard className="w-5 h-5" />,
    category: 'Payment',
    action: 'payment.process',
    defaultParams: { amount: 0, currency: 'VND' }
  },
  // Database
  {
    id: 'update_record',
    name: 'Update Database Record',
    description: 'Update a record in the database',
    icon: <Database className="w-5 h-5" />,
    category: 'Data',
    action: 'database.update',
    defaultParams: { collection: '', id: '', data: {} }
  },
  // Logging
  {
    id: 'log',
    name: 'Log Data',
    description: 'Log information for debugging',
    icon: <FileText className="w-5 h-5" />,
    category: 'Data',
    action: 'core.log',
    defaultParams: { message: '' }
  }
];

interface NodeSelectorProps {
  onSelectNode: (nodeType: NodeType) => void;
  onDragStart?: (nodeType: NodeType) => void;
}

export default function NodeSelector({ onSelectNode, onDragStart }: NodeSelectorProps) {
  const categories = Array.from(new Set(nodeTypes.map(nt => nt.category)));

  const handleDragStart = (event: React.DragEvent, nodeType: NodeType) => {
    event.dataTransfer.setData('application/reactflow', JSON.stringify(nodeType));
    event.dataTransfer.effectAllowed = 'move';
    onDragStart?.(nodeType);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="w-4 h-4 mr-2" />
          Add Node
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[900px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Workflow Node</DialogTitle>
          <p className="text-sm text-gray-600">Click to add or drag nodes onto the canvas</p>
        </DialogHeader>

        <div className="space-y-6">
          {categories.map(category => (
            <div key={category}>
              <h3 className="text-lg font-semibold mb-3 text-gray-800">{category}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {nodeTypes
                  .filter(nt => nt.category === category)
                  .map(nodeType => (
                    <Card
                      key={nodeType.id}
                      className="cursor-pointer hover:shadow-md transition-all duration-200 hover:scale-105"
                      onClick={() => onSelectNode(nodeType)}
                      draggable
                      onDragStart={(e) => handleDragStart(e, nodeType)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-blue-100 rounded-lg text-blue-600 flex-shrink-0">
                            {nodeType.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-gray-900 truncate">{nodeType.name}</h4>
                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">{nodeType.description}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}