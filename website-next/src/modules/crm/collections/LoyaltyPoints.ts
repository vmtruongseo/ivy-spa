import { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrManager } from '@/lib/access';

const LoyaltyPoints: CollectionConfig = {
  slug: 'loyalty-points',
  labels: {
    singular: {
      en: 'Loyalty Point Log',
      vi: 'Lịch sử Điểm thưởng',
    },
    plural: {
      en: 'Loyalty Points',
      vi: 'Điểm thưởng',
    },
  },
  admin: {
    useAsTitle: 'id',
    group: 'CRM',
    defaultColumns: ['customer', 'points', 'type', 'createdAt'],
  },
  access: {
    read: async ({ req }) => {
      const hasAccess = await isAdminOrManager({ req });
      if (hasAccess) return true;
      return {
        'customer.id': {
          equals: req.user?.id,
        },
      };
    },
    create: isAdminOrManager,
    update: isAdmin,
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
      name: 'points',
      type: 'number',
      required: true,
      label: {
        en: 'Points',
        vi: 'Số điểm',
      },
    },
    {
      name: 'type',
      type: 'select',
      options: [
        { label: { en: 'Earned', vi: 'Tích lũy' }, value: 'earned' },
        { label: { en: 'Redeemed', vi: 'Đổi điểm' }, value: 'redeemed' },
        { label: { en: 'Adjustment', vi: 'Điều chỉnh' }, value: 'adjustment' },
      ],
      required: true,
      label: {
        en: 'Type',
        vi: 'Loại giao dịch',
      },
    },
    {
      name: 'order',
      type: 'relationship',
      relationTo: 'orders',
      label: {
        en: 'Related Order',
        vi: 'Đơn hàng liên quan',
      },
    },
    {
      name: 'reason',
      type: 'text',
      label: {
        en: 'Reason',
        vi: 'Lý do',
      },
    },
  ],
};

export default LoyaltyPoints;
