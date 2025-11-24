import { GlobalConfig } from 'payload';

const NotificationSettings: GlobalConfig = {
  slug: 'notification-settings',
  label: 'Notification Settings',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user?.roles?.includes('admin') || user?.roles?.includes('manager')),
  },
  fields: [
    {
      name: 'bookingConfirmation',
      type: 'group',
      label: 'Booking Confirmation (Welcome)',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Enable Confirmation Emails',
          defaultValue: true,
        },
        {
          name: 'subject',
          type: 'text',
          label: 'Email Subject',
          defaultValue: 'Booking Confirmed - IVY Beauty & Spa',
          localized: true,
        },
        // We can add rich text templates here later
      ],
    },
    {
      name: 'preTreatment',
      type: 'group',
      label: 'Pre-Treatment Instructions',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Include Pre-Treatment Instructions',
          defaultValue: true,
          admin: {
            description: 'If enabled, instructions will be appended to the confirmation email.',
          },
        },
      ],
    },
    {
      name: 'afterCare',
      type: 'group',
      label: 'After-Care Instructions',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Enable After-Care Emails',
          defaultValue: true,
        },
        {
          name: 'subject',
          type: 'text',
          label: 'Email Subject',
          defaultValue: 'Aftercare Instructions - IVY Beauty & Spa',
          localized: true,
        },
        {
            name: 'delay',
            type: 'number',
            label: 'Send Delay (Minutes)',
            defaultValue: 0,
            admin: {
                description: 'Delay sending after completion (requires job queue, currently immediate)',
            }
        }
      ],
    },
  ],
};

export default NotificationSettings;
