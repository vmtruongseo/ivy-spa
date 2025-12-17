import type { CollectionConfig } from 'payload'
import { hasPermission } from '@/lib/access'
import { NFC_PERMISSIONS } from '../permissions'

export const NFCLogs: CollectionConfig = {
  slug: 'nfc-logs',
  admin: {
    useAsTitle: 'timestamp',
    defaultColumns: ['timestamp', 'action', 'card', 'status'],
    group: 'NFC Management',
  },
  access: {
    read: hasPermission(NFC_PERMISSIONS.LOGS_READ),
    create: () => false, // System generated only
    update: () => false, // Immutable
    delete: () => false, // Immutable
  },
  fields: [
    {
      name: 'timestamp',
      type: 'date',
      required: true,
      defaultValue: () => new Date(),
    },
    {
      name: 'action',
      type: 'select',
      options: [
        { label: 'Check-in', value: 'checkin' },
        { label: 'Payment', value: 'payment' },
        { label: 'Issue Card', value: 'issue' },
        { label: 'Update Balance', value: 'update_balance' },
        { label: 'Block Card', value: 'block' },
      ],
      required: true,
    },
    {
      name: 'card',
      type: 'relationship',
      relationTo: 'nfc-cards',
      required: true,
    },
    {
      name: 'customer', // Denormalized for quick access
      type: 'relationship',
      relationTo: 'customers',
    },
    {
      name: 'performedBy', // Staff member
      type: 'relationship',
      relationTo: 'users',
    },
    {
      name: 'location',
      type: 'relationship',
      relationTo: 'locations',
    },
    {
      name: 'deviceInfo',
      type: 'json', // User Agent, IP Address
    },
    {
      name: 'status',
      type: 'select',
      options: ['success', 'failed', 'fraud_suspected'],
      defaultValue: 'success',
    },
    {
      name: 'metadata',
      type: 'json', // Extra details (e.g., transaction amount, error message)
    },
  ],
}

