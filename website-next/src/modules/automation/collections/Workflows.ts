import { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrManager } from '@/lib/access';
import { convertWorkflowToPlan } from '../utils/workflowConverter';
import { isAutomationEnabled } from '../access/isAutomationEnabled';

const Workflows: CollectionConfig = {
  slug: 'workflows',
  labels: {
    singular: 'Workflow',
    plural: 'Workflows',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Automation',
    defaultColumns: ['name', 'triggerType', 'active', 'updatedAt'],
  },
  access: {
    read: async (args) => (await isAutomationEnabled(args)) && isAdminOrManager(args),
    create: async (args) => (await isAutomationEnabled(args)) && isAdmin(args),
    update: async (args) => (await isAutomationEnabled(args)) && isAdmin(args),
    delete: async (args) => (await isAutomationEnabled(args)) && isAdmin(args),
  },
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (data.uiState) {
          try {
            const plan = convertWorkflowToPlan(data.uiState);
            data.steps = plan;
          } catch (error) {
            console.error('Error converting workflow UI state to plan:', error);
            // Don't block save, but maybe warn?
          }
        }
        return data;
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Workflow Name',
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Description',
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: false,
      label: 'Active',
    },
    {
      name: 'triggerType',
      type: 'select',
      required: true,
      options: [
        { label: 'Event Based', value: 'event' },
        { label: 'Scheduled (Cron)', value: 'schedule' },
        { label: 'Manual Trigger', value: 'manual' },
        { label: 'Webhook', value: 'webhook' },
      ],
      label: 'Trigger Type',
    },
    {
      name: 'triggerConfig',
      type: 'json',
      label: 'Trigger Configuration',
      admin: {
        description: 'Configuration for the trigger (e.g., event name, cron expression)',
      },
    },
    {
      name: 'schedule',
      type: 'group',
      label: 'Schedule Settings',
      admin: {
        description: 'Configure when this workflow should run automatically',
        condition: (data) => data.triggerType === 'schedule',
      },
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Enable Scheduling',
          defaultValue: false,
        },
        {
          name: 'cronExpression',
          type: 'text',
          label: 'Cron Expression',
          admin: {
            description: 'Cron expression for scheduling (e.g., "0 9 * * 1" for Monday 9 AM)',
            placeholder: '0 9 * * 1',
          },
        },
        {
          name: 'timezone',
          type: 'select',
          label: 'Timezone',
          defaultValue: 'Asia/Ho_Chi_Minh',
          options: [
            { label: 'Vietnam (GMT+7)', value: 'Asia/Ho_Chi_Minh' },
            { label: 'UTC', value: 'UTC' },
            { label: 'US Eastern', value: 'America/New_York' },
            { label: 'US Pacific', value: 'America/Los_Angeles' },
          ],
        },
        {
          name: 'nextRun',
          type: 'date',
          label: 'Next Scheduled Run',
          admin: {
            readOnly: true,
            description: 'Automatically calculated based on cron expression',
          },
        },
      ],
    },
    {
      name: 'steps',
      type: 'json',
      label: 'Workflow Steps (Graph)',
      required: true,
      admin: {
        description: 'The JSON representation of the workflow graph (nodes and edges)',
      },
    },
    {
      name: 'uiState',
      type: 'json',
      label: 'UI State',
      admin: {
        description: 'Stores the React Flow nodes and edges for the visual builder',
        components: {
          Field: '/src/modules/automation/components/WorkflowBuilder#default',
        },
      },
    },
  ],
};

export default Workflows;
