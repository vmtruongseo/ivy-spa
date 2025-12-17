import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Zap,
  Settings,
  Mail,
  MessageSquare,
  Calendar,
  Users,
  FileText,
  CreditCard,
  Bell,
  Database,
  Webhook,
  Clock
} from 'lucide-react';

interface NodeSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectNode: (nodeType: 'trigger' | 'action', nodeData: any) => void;
}

const TRIGGER_TYPES = [
  {
    id: 'event',
    name: 'Event Trigger',
    description: 'Trigger on system events (booking created, customer birthday, etc.)',
    icon: Zap,
    category: 'trigger'
  },
  {
    id: 'schedule',
    name: 'Schedule Trigger',
    description: 'Trigger on time-based schedules (daily, weekly, custom cron)',
    icon: Clock,
    category: 'trigger'
  },
  {
    id: 'webhook',
    name: 'Webhook Trigger',
    description: 'Trigger on external webhook calls',
    icon: Webhook,
    category: 'trigger'
  }
];

const ACTION_TYPES = [
  {
    id: 'email',
    name: 'Send Email',
    description: 'Send email notifications and templates',
    icon: Mail,
    category: 'communication'
  },
  {
    id: 'sms',
    name: 'Send SMS',
    description: 'Send SMS text messages',
    icon: MessageSquare,
    category: 'communication'
  },
  {
    id: 'booking',
    name: 'Booking Action',
    description: 'Create, update, or cancel bookings',
    icon: Calendar,
    category: 'operations'
  },
  {
    id: 'customer',
    name: 'Customer Action',
    description: 'Update customer profiles and data',
    icon: Users,
    category: 'crm'
  },
  {
    id: 'notification',
    name: 'Send Notification',
    description: 'Send in-app notifications',
    icon: Bell,
    category: 'communication'
  },
  {
    id: 'database',
    name: 'Database Action',
    description: 'Query or update database records',
    icon: Database,
    category: 'data'
  },
  {
    id: 'webhook',
    name: 'Call Webhook',
    description: 'Make HTTP requests to external APIs',
    icon: Webhook,
    category: 'integration'
  }
];

export default function NodeSelector({ isOpen, onClose, onSelectNode }: NodeSelectorProps) {
  const handleSelectTrigger = (triggerType: any) => {
    const nodeData = {
      label: triggerType.name,
      description: triggerType.description,
      type: triggerType.id,
      category: triggerType.category
    };
    onSelectNode('trigger', nodeData);
    onClose();
  };

  const handleSelectAction = (actionType: any) => {
    const nodeData = {
      label: actionType.name,
      description: actionType.description,
      type: actionType.id,
      category: actionType.category
    };
    onSelectNode('action', nodeData);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-playfair">Add New Node</DialogTitle>
          <p className="text-gray-600">Choose the type of node to add to your workflow</p>
        </DialogHeader>

        <div className="space-y-8">
          {/* Triggers Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Zap className="h-5 w-5 text-blue-500" />
              Triggers
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Triggers start your workflow. Choose what event should initiate the automation.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {TRIGGER_TYPES.map((trigger) => {
                const Icon = trigger.icon;
                return (
                  <Card
                    key={trigger.id}
                    className="cursor-pointer hover:shadow-lg transition-shadow border-2 hover:border-blue-200"
                    onClick={() => handleSelectTrigger(trigger)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <Icon className="h-5 w-5 text-blue-600" />
                        </div>
                        <CardTitle className="text-base">{trigger.name}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-sm">
                        {trigger.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Actions Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Settings className="h-5 w-5 text-green-500" />
              Actions
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Actions perform tasks in your workflow. Choose what should happen when triggered.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {ACTION_TYPES.map((action) => {
                const Icon = action.icon;
                return (
                  <Card
                    key={action.id}
                    className="cursor-pointer hover:shadow-lg transition-shadow border-2 hover:border-green-200"
                    onClick={() => handleSelectAction(action)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-100 rounded-lg">
                          <Icon className="h-5 w-5 text-green-600" />
                        </div>
                        <CardTitle className="text-base">{action.name}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-sm">
                        {action.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}