import { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrManager } from '@/lib/access';

const Memberships: CollectionConfig = {
  slug: 'memberships',
  labels: {
    singular: {
      en: 'Membership Tier',
      vi: 'Hạng Thành Viên',
    },
    plural: {
      en: 'Membership Tiers',
      vi: 'Các Hạng Thành Viên',
    },
  },
  admin: {
    useAsTitle: 'name',
    group: 'CRM',
    defaultColumns: ['name', 'minSpend', 'discountPercent'],
  },
  access: {
    read: () => true,
    create: isAdminOrManager,
    update: isAdminOrManager,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: {
        en: 'Tier Name',
        vi: 'Tên Hạng',
      },
    },
    {
      name: 'minSpend',
      type: 'number',
      required: true,
      label: {
        en: 'Minimum Spend',
        vi: 'Chi tiêu tối thiểu',
      },
    },
    {
      name: 'discountPercent',
      type: 'number',
      min: 0,
      max: 100,
      label: {
        en: 'Discount (%)',
        vi: 'Giảm giá (%)',
      },
    },
    {
      name: 'benefits',
      type: 'richText',
      label: {
        en: 'Benefits',
        vi: 'Quyền lợi',
      },
    },
    {
      name: 'color',
      type: 'text',
      label: {
        en: 'Badge Color (Hex)',
        vi: 'Màu huy hiệu (Hex)',
      },
    },
  ],
};

export default Memberships;
