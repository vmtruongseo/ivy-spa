/**
 * AuditLog Collection - Track all AI queries and system actions
 * 
 * Purpose:
 * - Compliance: Record all AI interactions for audit trail
 * - Debugging: Track errors and performance issues
 * - Analytics: Understand usage patterns
 * - Security: Monitor suspicious activities
 * 
 * Created: December 4, 2025
 */

import type { CollectionConfig } from 'payload'

export const AuditLog: CollectionConfig = {
  slug: 'audit-logs',
  labels: {
    singular: 'Audit Log',
    plural: 'Audit Logs',
  },
  admin: {
    useAsTitle: 'action',
    defaultColumns: ['timestamp', 'action', 'user', 'status', 'module'],
    group: 'Support Center',
    description: 'System audit trail for compliance and debugging',
  },
  access: {
    // Only admins can view audit logs
    read: ({ req: { user } }) => {
      if (!user) return false
      return user.roles?.includes('admin') || user.roles?.includes('super-admin')
    },
    // System only - no manual creation
    create: () => false,
    update: () => false,
    delete: ({ req: { user } }) => {
      if (!user) return false
      // Only super admins can delete audit logs (for GDPR compliance)
      return user.roles?.includes('admin') && user.email?.includes('@ivyspa.com')
    },
  },
  fields: [
    // ===== Core Fields =====
    {
      name: 'timestamp',
      type: 'date',
      required: true,
      admin: {
        position: 'sidebar',
        date: {
          displayFormat: 'yyyy-MM-dd HH:mm:ss',
        },
      },
      defaultValue: () => new Date().toISOString(),
    },
    {
      name: 'action',
      type: 'text', // Changed from 'select' to allow custom actions
      required: true,
      admin: {
        position: 'sidebar',
        description: 'Action type (e.g., ai_chat_query, user_login, booking_create)',
      },
    },
    {
      name: 'module',
      type: 'select',
      required: true,
      options: [
        { label: 'AI Assistant', value: 'ai_assistant' },
        { label: 'Service Operations', value: 'service_ops' },
        { label: 'Sales', value: 'sales' },
        { label: 'CRM', value: 'crm' },
        { label: 'Auth', value: 'auth' },
        { label: 'Settings', value: 'settings' },
        { label: 'Analytics', value: 'analytics' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      options: [
        { label: '✅ Success', value: 'success' },
        { label: '⚠️ Warning', value: 'warning' },
        { label: '❌ Error', value: 'error' },
        { label: '🔒 Denied', value: 'denied' },
      ],
      defaultValue: 'success',
      admin: {
        position: 'sidebar',
      },
    },

    // ===== User Context =====
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'userEmail',
      type: 'email',
      admin: {
        description: 'Cached email for deleted users',
      },
    },
    {
      name: 'userRole',
      type: 'text',
      admin: {
        description: 'Cached role for deleted users',
      },
    },
    {
      name: 'ipAddress',
      type: 'text',
      admin: {
        description: 'User IP address for security tracking',
      },
    },
    {
      name: 'userAgent',
      type: 'textarea',
      admin: {
        description: 'Browser/device info',
      },
    },

    // ===== AI-Specific Fields =====
    {
      name: 'aiQuery',
      type: 'textarea',
      admin: {
        condition: (data) => data.module === 'ai_assistant',
        description: 'User query sent to AI',
      },
    },
    {
      name: 'aiResponse',
      type: 'textarea',
      admin: {
        condition: (data) => data.module === 'ai_assistant',
        description: 'AI response (truncated if too long)',
      },
    },
    {
      name: 'aiProvider',
      type: 'select',
      options: [
        { label: 'OpenAI GPT-4', value: 'openai_gpt4' },
        { label: 'OpenAI O1', value: 'openai_o1' },
        { label: 'DeepSeek V3', value: 'deepseek_v3' },
        { label: 'Alibaba Qwen', value: 'qwen' },
        { label: 'Kimi', value: 'kimi' },
        { label: 'Local LLM', value: 'local' },
      ],
      admin: {
        condition: (data) => data.module === 'ai_assistant',
      },
    },
    {
      name: 'aiFunctionCalled',
      type: 'text',
      admin: {
        condition: (data) => data.action === 'ai_function_call',
        description: 'Function name called (e.g., getTodayBookings)',
      },
    },
    {
      name: 'aiFunctionArgs',
      type: 'json',
      admin: {
        condition: (data) => data.action === 'ai_function_call',
        description: 'Function arguments passed',
      },
    },
    {
      name: 'aiTokensUsed',
      type: 'number',
      admin: {
        condition: (data) => data.module === 'ai_assistant',
        description: 'Total tokens consumed',
      },
    },
    {
      name: 'aiCost',
      type: 'number',
      admin: {
        condition: (data) => data.module === 'ai_assistant',
        description: 'Estimated cost in USD',
      },
    },
    {
      name: 'aiResponseTime',
      type: 'number',
      admin: {
        condition: (data) => data.module === 'ai_assistant',
        description: 'Response time in milliseconds',
      },
    },

    // ===== Generic Data Fields =====
    {
      name: 'resourceType',
      type: 'text',
      admin: {
        description: 'Type of resource affected (e.g., "booking", "user", "order")',
      },
    },
    {
      name: 'resourceId',
      type: 'text',
      admin: {
        description: 'ID of the resource affected',
      },
    },
    {
      name: 'changes',
      type: 'json',
      admin: {
        description: 'Before/after values for updates',
      },
    },

    // ===== Error Tracking =====
    {
      name: 'errorMessage',
      type: 'textarea',
      admin: {
        condition: (data) => data.status === 'error',
        description: 'Error message',
      },
    },
    {
      name: 'errorStack',
      type: 'textarea',
      admin: {
        condition: (data) => data.status === 'error',
        description: 'Error stack trace',
      },
    },
    {
      name: 'errorCode',
      type: 'text',
      admin: {
        condition: (data) => data.status === 'error',
        description: 'Error code (e.g., "ECONNREFUSED", "RATE_LIMIT")',
      },
    },

    // ===== Metadata =====
    {
      name: 'location',
      type: 'relationship',
      relationTo: 'locations',
      admin: {
        description: 'Location context (if applicable)',
      },
    },
    {
      name: 'metadata',
      type: 'json',
      admin: {
        description: 'Additional context (free-form JSON)',
      },
    },
    {
      name: 'tags',
      type: 'array',
      fields: [
        {
          name: 'tag',
          type: 'text',
        },
      ],
      admin: {
        description: 'Tags for filtering (e.g., "high-cost", "suspicious", "bug")',
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        // Cache user info before change (in case user gets deleted)
        if (data.user && req.user) {
          data.userEmail = req.user.email
          data.userRole = Array.isArray(req.user.roles) && req.user.roles.length > 0 
            ? req.user.roles[0] 
            : 'guest'
        }

        // Truncate long responses to save space
        if (data.aiResponse && data.aiResponse.length > 5000) {
          data.aiResponse = data.aiResponse.substring(0, 5000) + '... [truncated]'
        }

        return data
      },
    ],
  },
  timestamps: true,
}
