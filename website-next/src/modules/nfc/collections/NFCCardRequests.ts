import { CollectionConfig } from 'payload'
import { hasPermission } from '@/lib/access'
import { NFC_PERMISSIONS } from '../permissions'

export const NFCCardRequests: CollectionConfig = {
  slug: 'nfc-card-requests',
  admin: {
    group: 'NFC Management',
    useAsTitle: 'requestId',
    defaultColumns: ['requestId', 'customer', 'type', 'status', 'createdAt'],
  },
  access: {
    read: hasPermission(NFC_PERMISSIONS.CARDS_READ),
    create: hasPermission(NFC_PERMISSIONS.CARDS_WRITE),
    update: hasPermission(NFC_PERMISSIONS.CARDS_WRITE),
    delete: hasPermission(NFC_PERMISSIONS.CARDS_DELETE),
  },
  fields: [
    {
      name: 'requestId',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'customers',
      required: true,
    },
    {
      name: 'type',
      type: 'select',
      options: [
        { label: 'New Card', value: 'new' },
        { label: 'Replacement', value: 'replacement' },
      ],
      defaultValue: 'new',
      required: true,
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
        { label: 'Completed', value: 'completed' },
      ],
      defaultValue: 'pending',
      required: true,
    },
    {
      name: 'reason',
      type: 'textarea',
    },
    {
      name: 'notes',
      type: 'textarea',
    },
  ],
  timestamps: true,
}
