"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var Campaigns = {
    slug: 'campaigns',
    admin: {
        group: 'Marketing',
        useAsTitle: 'name',
    },
    fields: [
        {
            name: 'name',
            type: 'text',
            required: true,
        },
        {
            name: 'type',
            type: 'select',
            options: [
                { label: 'Email', value: 'email' },
                { label: 'SMS', value: 'sms' },
                { label: 'Zalo', value: 'zalo' },
                { label: 'Push Notification', value: 'push' },
            ],
            required: true,
        },
        {
            name: 'status',
            type: 'select',
            options: [
                { label: 'Draft', value: 'draft' },
                { label: 'Scheduled', value: 'scheduled' },
                { label: 'Processing', value: 'processing' },
                { label: 'Sent', value: 'sent' },
                { label: 'Failed', value: 'failed' },
                { label: 'Cancelled', value: 'cancelled' },
            ],
            defaultValue: 'draft',
        },
        {
            name: 'scheduledAt',
            type: 'date',
        },
        {
            name: 'subject',
            type: 'text',
            admin: {
                condition: function (data) { return data.type === 'email'; },
            },
        },
        {
            name: 'template',
            type: 'relationship',
            relationTo: 'marketing-templates',
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'content',
            type: 'textarea',
            required: true,
        },
        {
            name: 'link',
            type: 'text',
            label: 'Action Link (URL)',
            admin: {
                description: 'URL to open when user clicks the notification',
            },
        },
        {
            name: 'targetAudience',
            type: 'select',
            options: [
                { label: 'All Customers', value: 'all' },
                { label: 'VIP Members', value: 'vip' },
                { label: 'Inactive (>30 days)', value: 'inactive' },
                { label: 'Manual Selection', value: 'manual' },
            ],
            defaultValue: 'all',
        },
        {
            name: 'manualList',
            type: 'relationship',
            relationTo: 'customers',
            hasMany: true,
            admin: {
                condition: function (data) { return data.targetAudience === 'manual'; },
            },
        },
        {
            name: 'smartChannel',
            type: 'checkbox',
            defaultValue: false,
            admin: {
                description: 'If enabled, system picks the best channel based on user preference and history',
            },
        },
        {
            name: 'attachedCoupon',
            type: 'relationship',
            relationTo: 'coupons',
        },
        {
            name: 'trigger',
            type: 'select',
            options: [
                { label: 'Manual', value: 'manual' },
                { label: 'Birthday', value: 'birthday' },
                { label: 'Post Service', value: 'post_service' },
                { label: 'Inactive (30 days)', value: 'inactive_30_days' },
            ],
            defaultValue: 'manual',
        },
        {
            name: 'stats',
            type: 'group',
            fields: [
                { name: 'sentCount', type: 'number', defaultValue: 0 },
                { name: 'deliveredCount', type: 'number', defaultValue: 0 },
                { name: 'openCount', type: 'number', defaultValue: 0 },
                { name: 'clickCount', type: 'number', defaultValue: 0 },
                { name: 'failedCount', type: 'number', defaultValue: 0 },
            ],
            admin: {
                readOnly: true,
            },
        },
    ],
};
exports.default = Campaigns;
