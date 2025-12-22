import { CollectionConfig } from 'payload';
import { isAdmin, isAdminOrManager } from '@/lib/access';

const Categories: CollectionConfig = {
  slug: 'categories',
  labels: {
    singular: {
      en: 'Category',
      vi: 'Danh mục',
    },
    plural: {
      en: 'Categories',
      vi: 'Danh mục',
    },
  },
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['order', 'name', 'type', 'parent', 'isFeatured'],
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
      localized: true,
      label: {
        en: 'Name',
        vi: 'Tên danh mục',
      },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
      },
      label: {
        en: 'Slug',
        vi: 'Đường dẫn (Slug)',
      },
    },
    {
      name: 'icon',
      type: 'text',
      label: {
        en: 'Icon Class',
        vi: 'Mã Icon',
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
      name: 'description',
      type: 'textarea',
      localized: true,
      label: {
        en: 'Description',
        vi: 'Mô tả',
      },
    },
    {
      name: 'type',
      type: 'select',
      options: [
        { label: { en: 'Service', vi: 'Dịch vụ' }, value: 'service' },
        { label: { en: 'Product', vi: 'Sản phẩm' }, value: 'product' },
        { label: { en: 'Blog', vi: 'Bài viết' }, value: 'blog' },
        { label: { en: 'Other', vi: 'Khác' }, value: 'other' },
      ],
      defaultValue: 'service',
      admin: {
        position: 'sidebar',
      },
      label: {
        en: 'Type',
        vi: 'Loại',
      },
    },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'categories',
      admin: {
        // Moved to main area
      },
      label: {
        en: 'Parent Category',
        vi: 'Danh mục cha',
      },
    },
    {
      name: 'isFeatured',
      type: 'checkbox',
      label: {
        en: 'Featured Category',
        vi: 'Nổi bật',
      },
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'order',
      type: 'number',
      label: {
        en: 'Display Order',
        vi: 'Thứ tự hiển thị',
      },
      defaultValue: 0,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'orderPriority',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        description: 'Higher number appears first in lists',
      },
      label: {
        en: 'Priority',
        vi: 'Độ ưu tiên',
      },
    },
  ],
};

export default Categories;
