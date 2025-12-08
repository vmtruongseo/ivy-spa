import { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrManager, isMedicalStaff } from '@/lib/access';

const Prescriptions: CollectionConfig = {
  slug: 'prescriptions',
  labels: {
    singular: {
      en: 'Prescription',
      vi: 'Đơn thuốc',
    },
    plural: {
      en: 'Prescriptions',
      vi: 'Đơn thuốc',
    },
  },
  admin: {
    useAsTitle: 'id',
    group: 'EMR',
    defaultColumns: ['customer', 'doctor', 'createdAt'],
  },
  access: {
    read: async ({ req }) => {
      const isManager = await isAdminOrManager({ req });
      const isMedical = await isMedicalStaff({ req });
      if (isManager || isMedical) return true;
      return {
        'customer.id': {
          equals: req.user?.id,
        },
      };
    },
    create: isMedicalStaff,
    update: isMedicalStaff,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'customers',
      required: true,
      label: {
        en: 'Customer',
        vi: 'Khách hàng',
      },
    },
    {
      name: 'doctor',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      filterOptions: {
        role: { equals: 'doctor' },
      },
      label: {
        en: 'Doctor',
        vi: 'Bác sĩ kê đơn',
      },
    },
    {
      name: 'medications',
      type: 'array',
      label: {
        en: 'Medications',
        vi: 'Thuốc',
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          label: { en: 'Medication Name', vi: 'Tên thuốc' },
        },
        {
          name: 'dosage',
          type: 'text',
          required: true,
          label: { en: 'Dosage', vi: 'Liều lượng' },
        },
        {
          name: 'frequency',
          type: 'text',
          required: true,
          label: { en: 'Frequency', vi: 'Tần suất' },
        },
        {
          name: 'duration',
          type: 'text',
          label: { en: 'Duration', vi: 'Thời gian dùng' },
        },
        {
          name: 'notes',
          type: 'text',
          label: { en: 'Notes', vi: 'Ghi chú' },
        },
      ],
    },
    {
      name: 'diagnosis',
      type: 'textarea',
      label: {
        en: 'Diagnosis',
        vi: 'Chẩn đoán',
      },
    },
    {
      name: 'notes',
      type: 'textarea',
      label: {
        en: 'General Notes',
        vi: 'Lời dặn',
      },
    },
  ],
};

export default Prescriptions;
