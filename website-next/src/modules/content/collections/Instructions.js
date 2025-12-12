"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var Instructions = {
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
        read: function () { return true; },
        create: access_1.isAdminOrManager,
        update: access_1.isAdminOrManager,
        delete: access_1.isAdmin,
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
        },
        {
            name: 'category',
            type: 'relationship',
            relationTo: 'categories',
            hasMany: true,
            label: {
                en: 'Categories',
                vi: 'Danh mục',
            },
            admin: {
                description: 'Select categories this instruction applies to (e.g., All Facials)',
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
exports.default = Instructions;
