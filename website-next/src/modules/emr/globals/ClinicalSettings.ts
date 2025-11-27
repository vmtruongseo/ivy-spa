import { GlobalConfig } from 'payload';

const ClinicalSettings: GlobalConfig = {
  slug: 'clinical-settings',
  label: 'Clinical & EMR Settings',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user?.roles?.includes('admin')),
  },
  fields: [
    {
      name: 'emrCompliance',
      type: 'group',
      label: 'EMR Compliance Controls',
      fields: [
        {
          name: 'enableRecordLocking',
          type: 'checkbox',
          label: 'Enable Clinical Record Locking',
          defaultValue: true,
          admin: {
            description: 'If enabled, clinical notes cannot be edited by staff after a set period.',
          },
        },
        {
          name: 'lockAfterHours',
          type: 'number',
          label: 'Lock After (Hours)',
          defaultValue: 24,
          min: 1,
          admin: {
            description: 'Number of hours after creation when the record becomes read-only for staff.',
            condition: (data) => Boolean(data?.emrCompliance?.enableRecordLocking),
          },
        },
        {
          name: 'enableTherapistSignature',
          type: 'checkbox',
          label: 'Require Therapist Signature',
          defaultValue: false,
          admin: {
            description: 'If enabled, therapists must explicitly "Sign" a record to finalize it.',
          },
        },
      ],
    },
  ],
};

export default ClinicalSettings;
