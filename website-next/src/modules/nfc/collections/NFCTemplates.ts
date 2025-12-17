import type { CollectionConfig } from 'payload'
import { hasPermission } from '@/lib/access'
import { NFC_PERMISSIONS } from '../permissions'

export const NFCTemplates: CollectionConfig = {
  slug: 'nfc-templates',
  admin: {
    useAsTitle: 'name',
    group: 'NFC Management',
    components: {
      views: {
        edit: {
          Component: '/src/modules/nfc/components/designer/DesignerEditorWrapper#default' as any,
        },
      },
    },
  },
  access: {
    read: hasPermission(NFC_PERMISSIONS.TEMPLATES_MANAGE),
    create: hasPermission(NFC_PERMISSIONS.TEMPLATES_MANAGE),
    update: hasPermission(NFC_PERMISSIONS.TEMPLATES_MANAGE),
    delete: hasPermission(NFC_PERMISSIONS.TEMPLATES_MANAGE),
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'dimensions',
      type: 'group',
      fields: [
        { name: 'width', type: 'number', defaultValue: 1016 }, // 85.6mm @ 300dpi
        { name: 'height', type: 'number', defaultValue: 648 }, // 54mm @ 300dpi
      ],
    },
    {
      name: 'elements',
      type: 'json',
      required: true,
      admin: {
        description: 'Canvas elements JSON structure',
      },
    },
    {
      name: 'previewImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'isDefault',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
}

