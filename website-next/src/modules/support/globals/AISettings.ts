import { GlobalConfig } from 'payload'
import { isAdmin } from '@/lib/access'

export const AISettings: GlobalConfig = {
  slug: 'ai-settings',
  label: 'AI Assistant Settings',
  admin: {
    group: 'AI Chatbot',
  },
  access: {
    read: () => true,
    update: isAdmin,
  },
  fields: [
    {
      name: 'syncAIKnowledgeTask',
      type: 'ui',
      admin: {
        components: {
          Field: '/src/modules/support/components/SyncAIButton#default',
        },
      },
    },
    {
      name: 'syncFrequency',
      type: 'select',
      label: 'Knowledge Base Sync Frequency',
      options: [
        { label: 'Manual Only', value: 'manual' },
        { label: 'On Change (Real-time)', value: 'on_change' },
        { label: 'Daily (Midnight)', value: 'daily' },
        { label: 'Weekly (Sunday)', value: 'weekly' },
      ],
      defaultValue: 'manual',
      required: true,
    },
    {
      name: 'lastSyncedAt',
      type: 'date',
      label: 'Last Synced At',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'isSyncing',
      type: 'checkbox',
      label: 'Sync in Progress',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'syncStatus',
      type: 'text',
      label: 'Last Sync Status',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'includedCollections',
      type: 'select',
      hasMany: true,
      label: 'Collections to Sync',
      options: [
        { label: 'Services', value: 'services' },
        { label: 'Products', value: 'products' },
        { label: 'Blogs', value: 'blogs' },
        { label: 'Pages', value: 'pages' },
        { label: 'Locations', value: 'locations' },
        { label: 'Staff', value: 'staff' },
        { label: 'Promotions', value: 'promotions' },
        { label: 'Policies (Knowledge Base)', value: 'knowledge-base' },
      ],
      defaultValue: ['services', 'products', 'blogs', 'pages', 'locations', 'staff', 'promotions', 'knowledge-base'],
    }
  ],
}
