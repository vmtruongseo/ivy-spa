import { CollectionConfig, APIError } from 'payload';
import { canReadMedicalRecords, isAdmin } from '@/lib/access';
import { checkContraindications } from '@/src/modules/service-ops/hooks/checkContraindications';

const TreatmentRecords: CollectionConfig = {
  slug: 'treatment-records',
  labels: {
    singular: 'Treatment Record',
    plural: 'Treatment Records',
  },
  admin: {
    useAsTitle: 'id',
    group: 'EMR', // Changed group
    defaultColumns: ['booking', 'customerName', 'staff', 'createdAt', 'isLocked'],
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
      checkContraindications,
      async ({ data, req, operation, originalDoc }) => {
        // 1. Snapshot Medical History on Create
        if (operation === 'create' && data.customer) {
          try {
            const customerId = typeof data.customer === 'object' ? data.customer.id : data.customer;
            const customer = await req.payload.findByID({
              collection: 'customers',
              id: customerId,
            });

            if (customer && customer.medicalHistory) {
              const mh = customer.medicalHistory;
              const snapshot = [
                mh.allergies ? `Allergies: ${mh.allergies}` : null,
                mh.medications ? `Meds: ${mh.medications}` : null,
                mh.conditions ? `Conditions: ${mh.conditions}` : null,
                mh.contraindications ? `Contraindications: ${Array.isArray(mh.contraindications) ? mh.contraindications.join(', ') : mh.contraindications}` : null,
                mh.notes ? `Notes: ${mh.notes}` : null,
              ].filter(Boolean).join('\n');

              data.medicalHistorySnapshot = snapshot || 'No significant medical history recorded.';
            }
          } catch (error) {
            console.error('Error creating medical history snapshot:', error);
            // Don't block creation, just log
          }
        }

        if (operation === 'update') {
          const user = req.user;
          // Allow admins to bypass the lock
          if (user?.roles?.includes('admin')) {
            return data;
          }

          // Check if record is already locked via signature
          if (originalDoc?.isLocked) {
             throw new APIError(
                  `🔒 Record Locked: This clinical note has been signed and finalized. It cannot be edited.`,
                  403
                );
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
        
        // Handle Signature Logic
        if (data.signedByTherapist && !originalDoc?.signedByTherapist) {
            data.signedAt = new Date().toISOString();
            data.isLocked = true; // Lock the record upon signature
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
      name: 'customerName', // Snapshot for history
      type: 'text',
    },
    {
      name: 'staff',
      type: 'relationship',
      relationTo: 'users',
      required: true,
    },
    {
      name: 'staffName', // Snapshot for history
      type: 'text',
    },
    {
      name: 'medicalHistorySnapshot',
      type: 'textarea',
      label: 'Medical History Snapshot',
    },
    {
      name: 'treatmentNotes',
      type: 'textarea',
      label: 'Treatment Notes',
    },
    {
      name: 'parameters',
      type: 'array',
      label: 'Device Parameters',
      fields: [
        {
          name: 'device',
          type: 'text',
        },
        {
          name: 'settings',
          type: 'text',
        },
        {
          name: 'area',
          type: 'text',
        },
      ],
    },
    {
      name: 'diagnosis',
      type: 'textarea',
      label: 'Clinical Diagnosis / Observations',
    },
    {
      name: 'treatmentDetails',
      type: 'richText',
      label: 'Treatment Performed (Dosage, Settings, etc.)',
    },
    {
      name: 'immediateReactions',
      type: 'textarea',
      label: 'Immediate Reactions (Redness, Swelling, etc.)',
    },
    {
      name: 'consumablesUsed',
      type: 'array',
      fields: [
        {
          name: 'item',
          type: 'relationship',
          relationTo: 'inventory-items',
        },
        {
          name: 'quantity',
          type: 'number',
        },
      ],
    },
    {
      name: 'prescriptions',
      type: 'array',
      label: 'Home Care Prescriptions',
      fields: [
        {
          name: 'product',
          type: 'relationship',
          relationTo: 'products',
          required: true,
        },
        {
          name: 'dosage',
          type: 'text',
          label: 'Dosage (e.g., Apply twice daily)',
          required: true,
        },
        {
          name: 'duration',
          type: 'text',
          label: 'Duration (e.g., 7 days)',
        },
        {
          name: 'notes',
          type: 'textarea',
        },
      ],
    },
    {
      name: 'images',
      type: 'array',
      label: 'Clinical Photos (Before/After)',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'caption',
          type: 'text',
        },
      ],
    },
    {
        type: 'row',
        fields: [
            {
                name: 'signedByTherapist',
                type: 'checkbox',
                label: 'I certify this record is accurate (Sign & Lock)',
                defaultValue: false,
            },
            {
                name: 'signedAt',
                type: 'date',
                admin: {
                    readOnly: true,
                    condition: (data) => Boolean(data?.signedByTherapist),
                }
            },
            {
                name: 'isLocked',
                type: 'checkbox',
                defaultValue: false,
                admin: {
                    readOnly: true,
                    hidden: true, // Hide from UI, used for logic
                }
            }
        ]
    }
  ],
};

export default TreatmentRecords;
