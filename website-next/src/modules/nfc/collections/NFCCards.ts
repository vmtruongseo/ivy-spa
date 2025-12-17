import type { CollectionConfig } from 'payload'
import { hasPermission } from '@/lib/access'
import { NFC_PERMISSIONS } from '../permissions'

export const NFCCards: CollectionConfig = {
  slug: 'nfc-cards',
  admin: {
    useAsTitle: 'uid',
    defaultColumns: ['uid', 'customer', 'status', 'type'],
    group: 'NFC Management',
  },
  access: {
    read: hasPermission(NFC_PERMISSIONS.CARDS_READ),
    create: hasPermission(NFC_PERMISSIONS.CARDS_WRITE),
    update: hasPermission(NFC_PERMISSIONS.CARDS_WRITE),
    delete: hasPermission(NFC_PERMISSIONS.CARDS_DELETE),
  },
  fields: [
    {
      name: 'uid',
      type: 'text',
      required: true,
      unique: true,
      label: 'Card UID (Hex)',
    },
    {
      name: 'token',
      type: 'text',
      required: true,
      label: 'Security Token (JWT)',
      access: {
        read: () => false, // Hidden from API responses by default
      },
    },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: ['customers', 'staff'],
      hasMany: false,
      label: 'Assigned To',
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
        { label: 'Locked', value: 'locked' },
        { label: 'Lost', value: 'lost' },
      ],
      defaultValue: 'inactive',
    },
    {
      name: 'type',
      type: 'select',
      options: [
        { label: 'Member', value: 'member' },
        { label: 'Staff', value: 'staff' },
        { label: 'Gift Card', value: 'gift_card' },
      ],
      defaultValue: 'member',
    },
    {
      name: 'balance', // For Gift Cards or Prepaid
      type: 'number',
      defaultValue: 0,
      admin: {
        description: 'Current monetary balance on the card (if applicable)',
      },
    },
    {
      name: 'lastUsedAt',
      type: 'date',
    },
  ],
}

