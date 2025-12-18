import { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrManager } from '@/lib/access';

const Instructions: CollectionConfig = {
  slug: 'instructions',
  labels: {
    singular: {
      en: 'Instruction',
      vi: 'Hướng dẫn',
    },
    plural: {
      en: 'Instructions',
      vi: 'Hướng dẫn',
    },
  },
  admin: {
    useAsTitle: 'title',
    group: 'Service Ops',
    defaultColumns: ['title', 'type', 'active'],
  },
  access: {
    read: ({ req: { user } }) => {
      // Allow public read (for API) or Staff access in Admin
      return true;
    },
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
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: { en: 'Pre-treatment', vi: 'Trước điều trị' }, value: 'pre-treatment' },
        { label: { en: 'Post-treatment', vi: 'Sau điều trị' }, value: 'post-treatment' },
        { label: { en: 'General', vi: 'Chung' }, value: 'general' },
      ],
      label: {
        en: 'Type',
        vi: 'Loại',
      },
    },
    {
      name: 'isGlobal',
      type: 'checkbox',
      label: {
        en: 'Apply to All Services (Global)',
        vi: 'Áp dụng cho tất cả dịch vụ (Chung)',
      },
      defaultValue: true,
      admin: {
        description: 'If checked, this instruction will appear for all services.',
      },
    },
    {
      name: 'description',
      type: 'richText',
      localized: true,
      label: {
        en: 'Description',
        vi: 'Mô tả',
      },
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
      localized: true,
      label: {
        en: 'Content',
        vi: 'Nội dung',
      },
    },
    {
      name: 'relatedServices',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      label: {
        en: 'Related Services',
        vi: 'Dịch vụ liên quan',
      },
      admin: {
        condition: (data) => !data.isGlobal,
      },
    },
    {
      name: 'relatedCategories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      label: {
        en: 'Categories',
        vi: 'Danh mục',
      },
      admin: {
        condition: (data) => !data.isGlobal,
      },
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      label: {
        en: 'Active',
        vi: 'Kích hoạt',
      },
    },
  ],
};

export default Instructions;
