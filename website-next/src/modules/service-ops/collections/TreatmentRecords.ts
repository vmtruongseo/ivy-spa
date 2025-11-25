import { CollectionConfig } from 'payload';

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
  access: {
    read: ({ req: { user } }) => {
      if (!user) return false;
      // Staff can read all, Customers can only read their own (if we implement portal)
      return true; 
    },
    create: ({ req: { user } }) => !!user, // Only logged in users (staff)
    update: ({ req: { user } }) => !!user,
    delete: ({ req: { user } }) => user?.roles?.includes('admin') || false,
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
