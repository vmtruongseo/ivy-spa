"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var Partners = {
    slug: 'partners',
    admin: {
        useAsTitle: 'name',
        group: 'Content',
    },
    access: {
        read: function () { return true; },
    },
    fields: [
        {
            name: 'name',
            type: 'text',
            required: true,
            label: {
                en: 'Partner Name',
                vi: 'Tên đối tác',
            },
        },
        {
            name: 'logo',
            type: 'upload',
            relationTo: 'media',
            required: true,
            label: {
                en: 'Logo',
                vi: 'Logo',
            },
        },
        {
            name: 'website',
            type: 'text',
            label: {
                en: 'Website URL',
                vi: 'Website',
            },
        },
        {
            name: 'description',
            type: 'textarea',
            label: {
                en: 'Description',
                vi: 'Mô tả',
            },
        },
        {
            name: 'order',
            type: 'number',
            defaultValue: 0,
            admin: {
                description: 'Order for sorting (lower numbers first)',
            },
        },
    ],
};
exports.default = Partners;
