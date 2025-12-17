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
    group: 'Content',
    defaultColumns: ['title', 'type', 'active'],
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
      name: 'applyTo',
      type: 'select',
      required: true,
      defaultValue: 'global',
      options: [
        { label: 'Global (All Services)', value: 'global' },
        { label: 'Specific Categories', value: 'category' },
        { label: 'Specific Services', value: 'service' },
      ],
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
        condition: (data) => data?.applyTo === 'service',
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
        description: 'Select categories this instruction applies to (e.g., All Facials)',
        condition: (data) => data?.applyTo === 'category',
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
