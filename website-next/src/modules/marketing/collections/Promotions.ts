import { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrManager } from '@/lib/access';

const Promotions: CollectionConfig = {
  slug: 'promotions',
  labels: {
    singular: {
      en: 'Promotion',
      vi: 'Khuyến mãi',
    },
    plural: {
      en: 'Promotions',
      vi: 'Khuyến mãi',
    },
  },
  admin: {
    useAsTitle: 'title',
    group: 'Marketing',
    defaultColumns: ['title', 'discountValue', 'active', 'endDate'],
  },
  access: {
    read: () => true,
    create: isAdminOrManager,
    update: isAdminOrManager,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
      label: {
        en: 'Title',
        vi: 'Tiêu đề',
      },
    },
    {
      name: 'slug',
      type: 'text',
      admin: {
        position: 'sidebar',
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            if (!value && data?.title) {
              // Simple slugify, better to use a library or more robust function in real app
              return (data.title as string)
                .toLowerCase()
                .replace(/ /g, '-')
                .replace(/[^\w-]+/g, '');
            }
            return value;
          },
        ],
      },
      label: {
        en: 'Slug',
        vi: 'Đường dẫn (Slug)',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      label: {
        en: 'Description',
        vi: 'Mô tả',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'discountType',
          type: 'select',
          options: [
            { label: { en: 'Percentage', vi: 'Phần trăm' }, value: 'percentage' },
            { label: { en: 'Fixed Amount', vi: 'Số tiền cố định' }, value: 'fixed' },
          ],
          required: true,
          label: {
            en: 'Discount Type',
            vi: 'Loại giảm giá',
          },
        },
        {
          name: 'discountValue',
          type: 'number',
          required: true,
          label: {
            en: 'Discount Value',
            vi: 'Giá trị giảm',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startDate',
          type: 'date',
          required: true,
          label: {
            en: 'Start Date',
            vi: 'Ngày bắt đầu',
          },
        },
        {
          name: 'endDate',
          type: 'date',
          required: true,
          label: {
            en: 'End Date',
            vi: 'Ngày kết thúc',
          },
        },
      ],
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
      },
      label: {
        en: 'Active',
        vi: 'Đang hoạt động',
      },
    },
    {
      name: 'image',
      type: 'relationship',
      relationTo: 'media',
      label: {
        en: 'Image',
        vi: 'Hình ảnh',
      },
    },
    {
      name: 'applicableServices',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      label: {
        en: 'Applicable Services',
        vi: 'Dịch vụ áp dụng',
      },
    },
  ],
};

export default Promotions;
