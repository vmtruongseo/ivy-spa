import { CollectionConfig } from 'payload';
import { sendBookingEmails } from '../hooks/sendBookingEmails';
import { sendBookingNotifications } from '../hooks/sendBookingNotifications';
import { updateStatusHistory } from '../hooks/updateStatusHistory';
import { deductConsumablesOnBooking } from '../hooks/deductConsumablesOnBooking';
import { deductPackageSession } from '../hooks/deductPackageSession';
import { syncCustomerFromBooking } from '../hooks/syncCustomerFromBooking';
import { checkContraindications } from '../hooks/checkContraindications';
import { triggerAutomation } from '../../automation/hooks/triggerAutomation';
import { populateAuthors } from '../../core/hooks/populateAuthors';
import { isSelfOrHasLocationAccess, isAdmin, isStaff } from '@/lib/access';

const Bookings: CollectionConfig = {
  slug: 'bookings',
  labels: {
    singular: 'Booking',
    plural: 'Bookings',
  },
  admin: {
    useAsTitle: 'id',
    group: 'Service Ops',
    defaultColumns: ['startTime', 'customer', 'service', 'location', 'status'],
  },
  access: {
    read: isSelfOrHasLocationAccess,
    create: () => true, // Public booking allowed (or authenticated)
    update: isSelfOrHasLocationAccess,
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [updateStatusHistory, populateAuthors, checkContraindications],
    afterChange: [sendBookingEmails, sendBookingNotifications, deductConsumablesOnBooking, deductPackageSession, syncCustomerFromBooking, triggerAutomation],
  },
  indexes: [
    {
      fields: ['location', 'startTime'],
    },
    {
      fields: ['customer.phone', 'startTime'],
    },
    {
      fields: ['customer.user', 'startTime'],
    },
    {
      fields: ['staff', 'startTime'],
    },
    {
      fields: ['status'],
    },
  ],

  fields: [
    {
      name: 'clientNote',
      type: 'textarea',
      label: 'Client Note',
      admin: {
        description: 'Notes provided by the customer during booking',
      },
    },
    {
      name: 'staffNote',
      type: 'textarea',
      label: 'Staff Note (Internal)',
      access: {
        read: (args) => isStaff(args as any) as any, // Staff can read
        update: (args) => isStaff(args as any) as any, // Staff can update
      },
      admin: {
        description: 'Internal notes for staff members',
      },
    },
    {
      name: 'preferredCommunication',
      type: 'relationship',
      relationTo: 'communication-channels',
      label: 'Preferred Communication Channel',
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Confirmed', value: 'confirmed' },
        { label: 'Checked In', value: 'checked-in' },
        { label: 'In Service', value: 'in-service' },
        { label: 'Completed', value: 'completed' },
        { label: 'Cancelled', value: 'cancelled' },
        { label: 'No Show', value: 'no-show' },
      ],
      required: true,
    },
    {
      name: 'source',
      type: 'select',
      defaultValue: 'customer',
      options: [
        { label: 'Customer (Online)', value: 'customer' },
        { label: 'POS (Staff)', value: 'pos' },
        { label: 'WebApp (Dashboard)', value: 'webapp' },
        { label: 'Import', value: 'import' },
        { label: 'Kiosk', value: 'kiosk' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'redemptionMode',
      type: 'checkbox',
      defaultValue: false,
      label: 'Is Package Redemption',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'package',
      type: 'relationship',
      relationTo: 'treatment-courses',
      label: 'Redeemed Package',
      admin: {
        position: 'sidebar',
        condition: (data) => data.redemptionMode,
      },
    },
    {
      name: 'affiliateCode',
      type: 'text',
      admin: {
        position: 'sidebar',
        description: 'Code of the partner/affiliate who referred this booking',
      },
    },
    {
      name: 'utm',
      type: 'group',
      label: 'Marketing Tracking (UTM)',
      admin: {
        position: 'sidebar',
      },
      fields: [
        { name: 'source', type: 'text', label: 'UTM Source' },
        { name: 'medium', type: 'text', label: 'UTM Medium' },
        { name: 'campaign', type: 'text', label: 'UTM Campaign' },
        { name: 'term', type: 'text', label: 'UTM Term' },
        { name: 'content', type: 'text', label: 'UTM Content' },
      ],
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
    },
    {
      name: 'updatedBy',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
    },
    {
      name: 'service',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      required: true,
    },
    {
      name: 'staff',
      type: 'relationship',
      relationTo: 'staff',
    },
    {
      name: 'room',
      type: 'relationship',
      relationTo: 'rooms',
      label: 'Assigned Room',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'location',
      type: 'relationship',
      relationTo: 'locations',
      required: true,
    },
    {
      name: 'meetingLink',
      type: 'text',
      admin: {
        description: 'URL for Online Consultation (Google Meet / Zalo / WebRTC)',
      },
    },
    {
      name: 'meetingPlatform',
      type: 'select',
      options: [
        { label: 'Internal WebRTC', value: 'internal' },
        { label: 'Google Meet', value: 'google-meet' },
        { label: 'Zalo Video', value: 'zalo' },
        { label: 'Zoom', value: 'zoom' },
        { label: 'Jitsi Meet', value: 'jitsi' },
      ],
      admin: {
        description: 'Platform used for the online meeting',
      },
    },
    {
      name: 'startTime',
      type: 'date',
      required: true,
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'endTime',
      type: 'date',
      required: true,
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'customer',
      type: 'group',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'phone', type: 'text', required: true },
        { name: 'email', type: 'email' },
        { name: 'dob', type: 'date', label: 'Date of Birth' },
        { name: 'city', type: 'text', label: 'City' },
        {
          name: 'user',
          type: 'relationship',
          relationTo: 'users',
          required: false,
        }
      ],
    },
    {
      name: 'actualStartTime',
      type: 'date',
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'actualEndTime',
      type: 'date',
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'serviceNotes',
      type: 'richText',
      label: 'Treatment Notes (Staff Only)',
    },
    {
      name: 'serviceDetails',
      type: 'array',
      label: 'Service Details (Advanced)',
      fields: [
        {
          name: 'service',
          type: 'relationship',
          relationTo: 'services',
          required: true,
        },
        {
          name: 'staff',
          type: 'relationship',
          relationTo: 'staff',
        },
        {
          name: 'startTime',
          type: 'date',
          admin: {
            date: {
              pickerAppearance: 'dayAndTime',
            },
          },
        },
        {
          name: 'endTime',
          type: 'date',
          admin: {
            date: {
              pickerAppearance: 'dayAndTime',
            },
          },
        },
        {
          name: 'status',
          type: 'select',
          options: [
            { label: 'Pending', value: 'pending' },
            { label: 'In Progress', value: 'in-progress' },
            { label: 'Completed', value: 'completed' },
          ],
          defaultValue: 'pending',
        },
        {
          name: 'notes',
          type: 'text',
        }
      ],
    },

    {
      name: 'statusHistory',
      type: 'array',
      label: 'Status History',
      admin: {
        readOnly: true,
      },
      fields: [
        {
          name: 'status',
          type: 'text',
          required: true,
        },
        {
          name: 'timestamp',
          type: 'date',
          required: true,
        },
        {
          name: 'updatedBy',
          type: 'relationship',
          relationTo: 'users',
        },
        {
          name: 'notes',
          type: 'text',
        }
      ],
    },
    {
      name: 'reminder24hSent',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'reminder3hSent',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'reminder1hSent',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'rebookingReminderSent',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'overtimeMinutes',
      type: 'number',
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
    },
    {
      name: 'reviewSent',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
    },
    {
      name: 'preTreatmentSent',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
    },
    {
      name: 'aftercareSent',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
    },
  ],
};

export default Bookings;
