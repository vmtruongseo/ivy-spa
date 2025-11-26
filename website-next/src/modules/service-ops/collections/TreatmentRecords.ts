import { CollectionConfig, APIError } from 'payload';
import { canReadMedicalRecords, isAdmin } from '@/lib/access';

const TreatmentRecords: CollectionConfig = {
  slug: 'treatment-records',
  labels: {
    singular: 'Treatment Record',
    plural: 'Treatment Records',
  },
  admin: {
    useAsTitle: 'id',
    group: 'Service Ops',
    defaultColumns: ['booking', 'customerName', 'staff', 'createdAt'],
  },
  versions: {
    drafts: false,
    maxPerDoc: 50, // Quan trọng: Lưu lịch sử sửa đổi ghi chú lâm sàng
  },
  access: {
    read: canReadMedicalRecords,
    create: ({ req: { user } }) => {
      if (!user) return false;
      const roles = (user.roles as string[]) || [];
      return roles.some(r => ['super-admin', 'admin', 'branch-manager', 'staff', 'doctor', 'nurse'].includes(r));
    },
    update: ({ req: { user } }) => {
      if (!user) return false;
      const roles = (user.roles as string[]) || [];
      return roles.some(r => ['super-admin', 'admin', 'branch-manager', 'staff', 'doctor', 'nurse'].includes(r));
    },
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [
      async ({ data, req, operation, originalDoc }) => {
        if (operation === 'update') {
          const user = req.user;
          // Allow admins to bypass the lock
          if (user?.roles?.includes('admin')) {
            return data;
          }

          try {
            // Fetch Global Settings
            const settings = await req.payload.findGlobal({
              slug: 'clinical-settings',
            });

            const isLockingEnabled = settings?.emrCompliance?.enableRecordLocking;
            const lockHours = settings?.emrCompliance?.lockAfterHours || 24;

            if (!isLockingEnabled) return data;

            // Check if record is older than lockHours
            if (originalDoc?.createdAt) {
              const createdAt = new Date(originalDoc.createdAt);
              const now = new Date();
              const diffInHours = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);

              if (diffInHours > lockHours) {
                throw new APIError(
                  `🔒 Record Locked: This clinical note was created over ${lockHours} hours ago and is now read-only to ensure medical history integrity. Please contact a manager if you need to make a correction.`,
                  403
                );
              }
            }
          } catch (error) {
            // If error is APIError, rethrow it
            if (error instanceof APIError) throw error;
            // Otherwise log and continue (fail safe)
            console.error('Error checking clinical settings:', error);
          }
        }
        return data;
      },
    ],
  },
  fields: [
    {
      name: 'booking',
      type: 'relationship',
      relationTo: 'bookings',
      required: true,
      hasMany: false,
    },
    {
      name: 'treatmentCourse',
      type: 'relationship',
      relationTo: 'treatment-courses',
      label: 'Part of Treatment Course',
      index: true,
    },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'customers',
      required: false, // Optional for now to support legacy/guest
      index: true,
    },
    {
      name: 'customerName', // Snapshot of customer name for easy search
      type: 'text',
      required: true,
    },
    {
      name: 'customerUser', // Link to registered user if available
      type: 'relationship',
      relationTo: 'users',
      required: false,
    },
    {
      name: 'staff',
      type: 'relationship',
      relationTo: 'staff',
      required: true,
    },
    {
      name: 'medicalHistorySnapshot',
      type: 'richText',
      label: 'Medical History (at time of treatment)',
    },
    {
      name: 'treatmentNotes',
      type: 'richText',
      required: true,
      label: 'Clinical Notes',
    },
    {
      name: 'parameters',
      type: 'array',
      label: 'Treatment Parameters (Laser/Device Settings)',
      fields: [
        {
          name: 'device',
          type: 'text',
          label: 'Device/Product',
        },
        {
          name: 'settings',
          type: 'text',
          label: 'Settings/Dosage',
        },
        {
          name: 'area',
          type: 'text',
          label: 'Treatment Area',
        }
      ]
    },
    {
      name: 'photos',
      type: 'array',
      label: 'Clinical Photos (Internal Only)',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'type',
          type: 'select',
          options: [
            { label: 'Before', value: 'before' },
            { label: 'During', value: 'during' },
            { label: 'After', value: 'after' },
            { label: 'Reaction', value: 'reaction' },
          ],
          required: true,
        },
        {
            name: 'notes',
            type: 'text',
        }
      ]
    },
    {
        name: 'consumablesUsed',
        type: 'array',
        label: 'Consumables Used',
        fields: [
            {
                name: 'item',
                type: 'text', // Should be relationship to Inventory later
                label: 'Item Name',
            },
            {
                name: 'quantity',
                type: 'number',
                label: 'Quantity',
            }
        ]
    },
    {
      name: 'nextAppointmentRecommendation',
      type: 'date',
      label: 'Recommended Next Visit',
    },
    {
        name: 'aftercareSent',
        type: 'checkbox',
        label: 'Aftercare Instructions Sent',
        defaultValue: false,
    }
  ],
};

export default TreatmentRecords;
