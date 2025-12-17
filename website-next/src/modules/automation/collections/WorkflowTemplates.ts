import { CollectionConfig } from 'payload';
import { isAutomationEnabled } from '../access/isAutomationEnabled';

export const WorkflowTemplates: CollectionConfig = {
  slug: 'workflow-templates',
  admin: {
    useAsTitle: 'name',
    group: 'Automation',
  },
  access: {
    read: async (args) => (await isAutomationEnabled(args)),
    create: () => true, // Allow seeding
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'category',
      type: 'select',
      options: [
        { label: 'Marketing', value: 'marketing' },
        { label: 'Operational', value: 'operational' },
        { label: 'CRM', value: 'crm' },
        { label: 'Analytics', value: 'analytics' },
        { label: 'Other', value: 'other' },
      ],
    },
    {
      name: 'definition',
      type: 'json',
      required: true,
      admin: {
        description: 'The JSON structure of the workflow (nodes and edges).',
      },
    },
    {
      name: 'isPublic',
      type: 'checkbox',
      defaultValue: false,
      label: 'Available in Template Store',
    },
  ],
};
