import { GlobalConfig } from 'payload';
import { isAdmin } from '@/lib/access';

const BookingSettings: GlobalConfig = {
  slug: 'booking-settings',
  label: 'Booking Rules & Capacity',
  access: {
    read: () => true,
    update: isAdmin,
  },
  admin: {
    group: 'Service Ops',
  },
  fields: [
    {
      name: 'capacityRules',
      type: 'group',
      label: 'Staff Capacity Rules',
      fields: [
        {
          name: 'defaultStaffConcurrency',
          type: 'number',
          defaultValue: 1,
          min: 1,
          max: 5,
          admin: {
            description: 'Default maximum number of customers a staff member can handle at once (if not overridden in Staff Profile).',
          },
        },
        {
          name: 'enableMultiTasking',
          type: 'checkbox',
          label: 'Enable Multi-tasking Logic',
          defaultValue: false,
          admin: {
            description: 'If enabled, the system will use Service Capacity Cost to allow overlapping bookings.',
          },
        },
      ],
    },
    {
      name: 'kioskSettings',
      type: 'group',
      label: 'Kiosk Mode Settings',
      fields: [
        {
          name: 'exitPin',
          type: 'text',
          label: 'Kiosk Exit PIN',
          defaultValue: '1234',
          required: true,
          admin: {
            description: 'PIN required to exit Kiosk Mode.',
          },
        },
        {
          name: 'welcomeMessage',
          type: 'textarea',
          label: 'Welcome Message',
          defaultValue: 'Welcome to IVY Beauty & Spa',
        },
      ],
    },
  ],
};

export default BookingSettings;
