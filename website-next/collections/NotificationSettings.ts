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
      name: 'pushSettings',
      type: 'group',
      label: 'Push Notification System',
      fields: [
        {
          name: 'globalEnabled',
          type: 'checkbox',
          label: 'Master Switch: Enable All Push Notifications',
          defaultValue: true,
          admin: {
            description: 'If disabled, no push notifications will be sent system-wide.',
          },
        },
        {
          name: 'roleConfig',
          type: 'array',
          label: 'Role-Based Delivery Rules',
          fields: [
            {
              name: 'role',
              type: 'select',
              required: true,
              options: [
                { label: 'Admin', value: 'admin' },
                { label: 'Manager', value: 'manager' },
                { label: 'Receptionist', value: 'receptionist' },
                { label: 'Staff', value: 'staff' },
                { label: 'Customer', value: 'customer' },
              ],
            },
            {
              name: 'allowedTypes',
              type: 'select',
              hasMany: true,
              options: [
                { label: 'System Alerts', value: 'system' },
                { label: 'Marketing / Promos', value: 'marketing' },
                { label: 'Transactional (Bookings)', value: 'transactional' },
              ],
              defaultValue: ['system', 'transactional'],
            },
          ],
        },
      ],
    },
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
        {
          name: 'content',
          type: 'richText',
          label: 'Email Content Template',
          localized: true,
          admin: {
            description: 'Use {{customerName}}, {{serviceName}}, {{startTime}}, {{locationName}} as placeholders.',
          },
        },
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
          name: 'content',
          type: 'richText',
          label: 'Email Content Template',
          localized: true,
          admin: {
            description: 'Use {{customerName}}, {{serviceName}} as placeholders. Specific instructions will be appended automatically.',
          },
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
    {
      name: 'consentFormCopy',
      type: 'group',
      label: 'Consent Form Copy (To Client)',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Send Copy to Client',
          defaultValue: true,
          admin: {
            description: 'If enabled, a copy of the signed consent form will be emailed to the client.',
          },
        },
        {
          name: 'subject',
          type: 'text',
          label: 'Email Subject',
          defaultValue: 'Your Signed Consent Form - IVY Beauty & Spa',
          localized: true,
        },
        {
          name: 'content',
          type: 'richText',
          label: 'Email Content Template',
          localized: true,
          admin: {
            description: 'Use {{customerName}}, {{serviceName}} as placeholders. The consent content will be appended.',
          },
        },
      ],
    },
    {
      name: 'serviceReview',
      type: 'group',
      label: 'Service Review Request',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Enable Review Request Emails',
          defaultValue: true,
        },
        {
          name: 'subject',
          type: 'text',
          label: 'Email Subject',
          defaultValue: 'How was your experience at IVY Beauty & Spa?',
          localized: true,
        },
        {
          name: 'content',
          type: 'richText',
          label: 'Email Content Template',
          localized: true,
          admin: {
            description: 'Use {{customerName}}, {{serviceName}}, {{reviewLink}} as placeholders.',
          },
        },
      ],
    },
    {
      name: 'reminder24h',
      type: 'group',
      label: 'Reminder (24 Hours)',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Enable 24h Reminder',
          defaultValue: true,
        },
        {
          name: 'subject',
          type: 'text',
          label: 'Email Subject',
          defaultValue: 'Reminder: Your Appointment Tomorrow at IVY Beauty & Spa',
          localized: true,
        },
        {
          name: 'content',
          type: 'richText',
          label: 'Email Content Template',
          localized: true,
          admin: {
            description: 'Use {{customerName}}, {{serviceName}}, {{startTime}} as placeholders.',
          },
        },
      ],
    },
    {
      name: 'reminder3h',
      type: 'group',
      label: 'Reminder (3 Hours)',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Enable 3h Reminder',
          defaultValue: true,
        },
        {
          name: 'subject',
          type: 'text',
          label: 'Email Subject',
          defaultValue: 'Reminder: Your Appointment in 3 Hours',
          localized: true,
        },
        {
          name: 'content',
          type: 'richText',
          label: 'Email Content Template',
          localized: true,
          admin: {
            description: 'Use {{customerName}}, {{serviceName}}, {{startTime}} as placeholders.',
          },
        },
      ],
    },
    {
      name: 'orderConfirmation',
      type: 'group',
      label: 'Order Confirmation',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Enable Order Confirmation Emails',
          defaultValue: true,
        },
        {
          name: 'subject',
          type: 'text',
          label: 'Email Subject',
          defaultValue: 'Order Confirmation - IVY Beauty & Spa',
          localized: true,
        },
      ],
    },
    {
      name: 'adminAlerts',
      type: 'group',
      label: 'Admin Alerts',
      fields: [
        {
          name: 'lowStock',
          type: 'checkbox',
          label: 'Enable Low Stock Alerts',
          defaultValue: true,
        },
        {
          name: 'alertEmail',
          type: 'text',
          label: 'Alert Recipient Email',
          admin: {
            description: 'Email address to receive admin alerts (e.g., low stock).',
          },
        },
      ],
    },
    {
      name: 'serviceAlerts',
      type: 'group',
      label: 'Service Duration Alerts',
      fields: [
        {
          name: 'warningThreshold',
          type: 'number',
          label: 'Warning Threshold (Minutes)',
          defaultValue: 5,
          admin: {
            description: 'Notify staff X minutes before service ends.',
          },
        },
        {
          name: 'overtimeThreshold',
          type: 'number',
          label: 'Overtime Threshold (Minutes)',
          defaultValue: 10,
          admin: {
            description: 'Flag service as "Overtime" if it exceeds duration by X minutes.',
          },
        },
      ],
    },
  ],
};

export default NotificationSettings;
