import { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrManager } from '@/lib/access';
import { isAutomationEnabled } from '../access/isAutomationEnabled';

const WorkflowExecutions: CollectionConfig = {
  slug: 'workflow-executions',
  labels: {
    singular: 'Workflow Execution',
    plural: 'Workflow Executions',
  },
  admin: {
    useAsTitle: 'id',
    group: 'Automation',
    defaultColumns: ['workflow', 'status', 'startedAt', 'completedAt'],
  },
  access: {
    read: async (args) => (await isAutomationEnabled(args)) && isAdminOrManager(args),
    create: () => false, // Only created by system
    update: () => false, // Only updated by system
    delete: async (args) => (await isAutomationEnabled(args)) && isAdmin(args),
  },
  fields: [
    {
      name: 'workflow',
      type: 'relationship',
      relationTo: 'workflows',
      required: true,
      label: 'Workflow',
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Running', value: 'running' },
        { label: 'Completed', value: 'completed' },
        { label: 'Failed', value: 'failed' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
      defaultValue: 'pending',
    },
    {
      name: 'triggerData',
      type: 'json',
      label: 'Trigger Data',
      admin: {
        description: 'The data that triggered this execution',
      },
    },
    {
      name: 'context',
      type: 'json',
      label: 'Execution Context',
      admin: {
        description: 'Current state/context of the execution',
      },
    },
    {
      name: 'logs',
      type: 'array',
      label: 'Execution Logs',
      fields: [
        {
          name: 'timestamp',
          type: 'date',
          required: true,
        },
        {
          name: 'stepId',
          type: 'text',
        },
        {
          name: 'message',
          type: 'text',
          required: true,
        },
        {
          name: 'level',
          type: 'select',
          options: ['info', 'warn', 'error'],
          defaultValue: 'info',
        },
        {
          name: 'details',
          type: 'json',
        },
      ],
    },
    {
      name: 'startedAt',
      type: 'date',
      label: 'Started At',
    },
    {
      name: 'completedAt',
      type: 'date',
      label: 'Completed At',
    },
    {
      name: 'error',
      type: 'json',
      label: 'Error Details',
    },
  ],
};

export default WorkflowExecutions;
