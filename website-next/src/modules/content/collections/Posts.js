"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var triggerAISync_1 = require("@/src/modules/support/hooks/triggerAISync");
var Posts = {
    slug: 'posts',
    labels: {
        singular: {
            en: 'Post',
            vi: 'Bài viết',
        },
        plural: {
            en: 'Posts',
            vi: 'Bài viết',
        },
    },
    admin: {
        useAsTitle: 'title',
        group: 'Content',
        defaultColumns: ['title', 'category', 'publishedDate', 'status'],
    },
    access: {
        read: function () { return true; },
        create: access_1.isAdminOrManager,
        update: access_1.isAdminOrManager,
        delete: access_1.isAdmin,
    },
    hooks: {
        afterChange: [triggerAISync_1.triggerAISync],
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
            name: 'status',
            type: 'select',
            options: [
                { label: { en: 'Draft', vi: 'Nháp' }, value: 'draft' },
                { label: { en: 'Published', vi: 'Đã xuất bản' }, value: 'published' },
            ],
            defaultValue: 'draft',
            admin: {
                position: 'sidebar',
            },
            label: {
                en: 'Status',
                vi: 'Trạng thái',
            },
        },
        {
            name: 'publishedDate',
            type: 'date',
            admin: {
                position: 'sidebar',
            },
            label: {
                en: 'Published Date',
                vi: 'Ngày xuất bản',
            },
        },
        {
            name: 'author',
            type: 'relationship',
            relationTo: 'users',
            admin: {
                position: 'sidebar',
            },
            label: {
                en: 'Author',
                vi: 'Tác giả',
            },
        },
        {
            name: 'categories',
            type: 'relationship',
            relationTo: 'categories',
            hasMany: true,
            filterOptions: {
                type: { equals: 'blog' },
            },
            admin: {
                position: 'sidebar',
            },
            label: {
                en: 'Categories',
                vi: 'Danh mục',
            },
        },
        {
            name: 'image',
            type: 'relationship',
            relationTo: 'media',
            label: {
                en: 'Featured Image',
                vi: 'Ảnh đại diện',
            },
        },
        {
            name: 'excerpt',
            type: 'textarea',
            localized: true,
            label: {
                en: 'Excerpt',
                vi: 'Tóm tắt',
            },
        },
        {
            name: 'content',
            type: 'richText',
            localized: true,
            label: {
                en: 'Content',
                vi: 'Nội dung',
            },
        },
        {
            name: 'tags',
            type: 'array',
            label: {
                en: 'Tags',
                vi: 'Thẻ',
            },
            fields: [
                {
                    name: 'tag',
                    type: 'text',
                },
            ],
        },
    ],
};
exports.default = Posts;
