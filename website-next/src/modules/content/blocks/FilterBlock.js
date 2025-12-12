"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FilterBlock = void 0;
exports.FilterBlock = {
    slug: 'filter',
    labels: {
        singular: 'Filter Section',
        plural: 'Filter Sections',
    },
    fields: [
        {
            name: 'title',
            type: 'text',
            localized: true,
            label: 'Title',
        },
        {
            name: 'targetCollection',
            type: 'select',
            required: true,
            options: [
                { label: 'Services', value: 'services' },
                { label: 'Products', value: 'products' },
                { label: 'Posts', value: 'posts' },
            ],
            defaultValue: 'services',
        },
        {
            name: 'filterType',
            type: 'select',
            hasMany: true,
            options: [
                { label: 'Category', value: 'category' },
                { label: 'Price Range', value: 'price' },
                { label: 'Tags', value: 'tags' },
                { label: 'Availability', value: 'availability' },
            ],
            defaultValue: ['category'],
        },
        {
            name: 'layout',
            type: 'select',
            options: [
                { label: 'Sidebar', value: 'sidebar' },
                { label: 'Top Bar', value: 'topbar' },
            ],
            defaultValue: 'sidebar',
        },
    ],
};
