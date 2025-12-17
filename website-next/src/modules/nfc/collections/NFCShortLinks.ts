import { CollectionConfig } from 'payload'
import { hasPermission } from '@/lib/access'
import { NFC_PERMISSIONS } from '../permissions'

export const NFCShortLinks: CollectionConfig = {
  slug: 'nfc-short-links',
  admin: {
    group: 'NFC Management',
    useAsTitle: 'slug',
  },
  access: {
    read: () => true, // Publicly accessible for redirection
    create: hasPermission(NFC_PERMISSIONS.CARDS_WRITE),
    update: hasPermission(NFC_PERMISSIONS.CARDS_WRITE),
    delete: hasPermission(NFC_PERMISSIONS.CARDS_DELETE),
  },
  fields: [
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      label: 'Short Slug',
      admin: {
        description: 'The part after /l/ (e.g., review-google)',
      },
    },
    {
      name: 'type',
      type: 'select',
      defaultValue: 'url',
      options: [
        { label: 'URL Redirect', value: 'url' },
        { label: 'WiFi', value: 'wifi' },
        { label: 'Contact Card', value: 'vcard' },
        { label: 'App Deep Link', value: 'app' },
      ],
    },
    {
      name: 'destination',
      type: 'text',
      required: true,
      label: 'Destination URL',
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      label: 'Active',
    },
    {
      name: 'clicks',
      type: 'number',
      defaultValue: 0,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Description',
    },
  ],
}
