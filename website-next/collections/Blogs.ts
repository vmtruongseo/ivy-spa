import { CollectionConfig } from 'payload';
import { triggerAISync } from '@/src/modules/support/hooks/triggerAISync';

const Blogs: CollectionConfig = {
  slug: 'blogs',
  labels: {
    singular: 'Blog',
    plural: 'Blogs',
  },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'category', 'publishedDate', 'author'],
    preview: (doc) => {
      return `${process.env.NEXT_PUBLIC_SERVER_URL}/blog/${doc.slug}`
    },
  },
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [triggerAISync],
  },
  indexes: [
    {
      fields: ['category', 'publishedDate'],
    },
  ],
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'excerpt',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'content',
      type: 'richText',
      localized: true,
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'imageUrl',
      type: 'text', // For migration
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
    },
    {
      name: 'publishedDate',
      type: 'date',
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'blog-categories',
      hasMany: true, // blog.json has "category" as string, but usually posts can have multiple. Let's check json.
    },
    {
      name: 'tags',
      type: 'array',
      fields: [
        {
          name: 'tag',
          type: 'text',
        },
      ],
    },
  ],
};

export default Blogs;
