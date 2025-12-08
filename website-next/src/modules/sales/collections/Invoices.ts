import { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrManager } from '@/lib/access';

const Invoices: CollectionConfig = {
  slug: 'invoices',
  labels: {
    singular: {
      en: 'Invoice',
      vi: 'Hóa đơn',
    },
    plural: {
      en: 'Invoices',
      vi: 'Hóa đơn',
    },
  },
  admin: {
    useAsTitle: 'invoiceNumber',
    group: 'Sales',
    defaultColumns: ['invoiceNumber', 'customer', 'total', 'status', 'dueDate'],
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
    update: isAdminOrManager,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'invoiceNumber',
      type: 'text',
      required: true,
      unique: true,
      label: {
        en: 'Invoice Number',
        vi: 'Số hóa đơn',
      },
    },
    {
      name: 'order',
      type: 'relationship',
      relationTo: 'orders',
      label: {
        en: 'Related Order',
        vi: 'Đơn hàng',
      },
    },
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
      name: 'items',
      type: 'array',
      label: {
        en: 'Items',
        vi: 'Chi tiết',
      },
      fields: [
        {
          name: 'description',
          type: 'text',
          required: true,
        },
        {
          name: 'quantity',
          type: 'number',
          required: true,
        },
        {
          name: 'unitPrice',
          type: 'number',
          required: true,
        },
        {
          name: 'amount',
          type: 'number',
          required: true,
        },
      ],
    },
    {
      name: 'subtotal',
      type: 'number',
      required: true,
      label: { en: 'Subtotal', vi: 'Tạm tính' },
    },
    {
      name: 'tax',
      type: 'number',
      label: { en: 'Tax', vi: 'Thuế' },
    },
    {
      name: 'discount',
      type: 'number',
      label: { en: 'Discount', vi: 'Giảm giá' },
    },
    {
      name: 'total',
      type: 'number',
      required: true,
      label: { en: 'Total', vi: 'Tổng cộng' },
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: { en: 'Draft', vi: 'Nháp' }, value: 'draft' },
        { label: { en: 'Sent', vi: 'Đã gửi' }, value: 'sent' },
        { label: { en: 'Paid', vi: 'Đã thanh toán' }, value: 'paid' },
        { label: { en: 'Overdue', vi: 'Quá hạn' }, value: 'overdue' },
        { label: { en: 'Cancelled', vi: 'Đã hủy' }, value: 'cancelled' },
      ],
      defaultValue: 'draft',
      label: { en: 'Status', vi: 'Trạng thái' },
    },
    {
      name: 'issueDate',
      type: 'date',
      required: true,
      label: { en: 'Issue Date', vi: 'Ngày phát hành' },
    },
    {
      name: 'dueDate',
      type: 'date',
      label: { en: 'Due Date', vi: 'Hạn thanh toán' },
    },
    {
      name: 'notes',
      type: 'textarea',
      label: { en: 'Notes', vi: 'Ghi chú' },
    },
  ],
};

export default Invoices;
