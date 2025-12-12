"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var Reviews = {
    slug: 'reviews',
    labels: {
        singular: 'Review',
        plural: 'Reviews',
    },
    admin: {
        useAsTitle: 'reviewerName',
        group: 'Marketing',
        defaultColumns: ['reviewerName', 'rating', 'service', 'status', 'date'],
    },
    access: {
        read: function () { return true; },
    },
    fields: [
        {
            name: 'customer',
            type: 'relationship',
            relationTo: 'customers',
            index: true,
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'reviewerName',
            type: 'text',
            required: true,
            localized: true,
        },
        {
            name: 'title',
            type: 'text',
            localized: true,
        },
        {
            name: 'rating',
            type: 'number',
            required: true,
            min: 1,
            max: 5,
        },
        {
            name: 'content',
            type: 'textarea',
            required: true,
            localized: true,
        },
        {
            name: 'service',
            type: 'relationship',
            relationTo: 'services',
        },
        {
            name: 'staff',
            type: 'relationship',
            relationTo: 'staff',
        },
        {
            name: 'imageUrl',
            type: 'text',
        },
        {
            name: 'date',
            type: 'date',
            required: true,
            defaultValue: function () { return new Date().toISOString(); },
        },
        {
            name: 'status',
            type: 'select',
            options: [
                { label: 'Pending', value: 'pending' },
                { label: 'Approved', value: 'approved' },
                { label: 'Rejected', value: 'rejected' },
            ],
            defaultValue: 'pending',
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'source',
            type: 'select',
            options: [
                { label: 'Direct', value: 'direct' },
                { label: 'Google', value: 'google' },
                { label: 'Facebook', value: 'facebook' },
            ],
            defaultValue: 'direct',
        },
        {
            name: 'avatar',
            type: 'upload',
            relationTo: 'media',
        },
    ],
};
exports.default = Reviews;
