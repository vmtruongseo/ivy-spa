import { GlobalConfig } from 'payload'

const GeneralSettings: GlobalConfig = {
  slug: 'general-settings',
  label: 'General Settings',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user?.roles?.includes('admin')),
  },
  fields: [
    {
      name: 'siteName',
      type: 'text',
      label: 'Site Name',
      defaultValue: 'IVY Beauty & Spa',
      required: true,
    },
    {
      name: 'supportEmail',
      type: 'email',
      label: 'Support Email',
      defaultValue: 'contact@ivyspa.vn',
      required: true,
    },
    {
      name: 'phoneNumber',
      type: 'text',
      label: 'Phone Number',
    },
    {
      name: 'address',
      type: 'textarea',
      label: 'Address',
    },
    {
      name: 'imageSettings',
      type: 'group',
      label: 'Image Optimization',
      fields: [
        {
          name: 'enableHighQuality',
          type: 'checkbox',
          label: 'Enable High Quality Images (Retina/4K)',
          defaultValue: true,
          admin: {
            description: 'Serve higher resolution images for Retina and 4K displays (increases bandwidth usage).',
          },
        },
      ],
    },
    {
      name: 'localization',
      type: 'group',
      label: 'Localization & Formatting',
      fields: [
        {
          name: 'defaultDateFormat',
          type: 'select',
          label: 'Default Date Format',
          options: [
            { label: 'Normal (YYYY-MM-DD)', value: 'normal' },
            { label: 'Human Friendly (e.g. 5 mins ago)', value: 'human' },
          ],
          defaultValue: 'normal',
        },
        {
          name: 'defaultLanguage',
          type: 'select',
          label: 'Default Language',
          options: [
            { label: 'English', value: 'en' },
            { label: 'Vietnamese', value: 'vi' },
          ],
          defaultValue: 'en',
        },
      ],
    },
    {
      name: 'security',
      type: 'group',
      label: 'Security Settings',
      fields: [
        {
          name: 'twoFactorEnabled',
          type: 'checkbox',
          label: 'Enable Two-Factor Authentication',
          defaultValue: false,
        },
      ],
    },
  ],
}

export default GeneralSettings
