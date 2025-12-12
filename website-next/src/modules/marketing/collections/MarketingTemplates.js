"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var MarketingTemplates = {
    slug: 'marketing-templates',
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
                { label: 'Coupon', value: 'coupon' },
                { label: 'Gift Card', value: 'gift_card' },
                { label: 'Email', value: 'email' },
                { label: 'Notification', value: 'notification' },
            ],
            required: true,
        },
        {
            name: 'category',
            type: 'select',
            options: [
                { label: 'Holiday', value: 'holiday' },
                { label: 'Birthday', value: 'birthday' },
                { label: 'Promotion', value: 'promotion' },
                { label: 'Anniversary', value: 'anniversary' },
                { label: 'Other', value: 'other' },
            ],
        },
        {
            name: 'design',
            type: 'group',
            fields: [
                {
                    name: 'backgroundImage',
                    type: 'upload',
                    relationTo: 'media',
                },
                {
                    name: 'backgroundColor',
                    type: 'text',
                    admin: {
                        description: 'Hex color code (e.g., #FFFFFF)',
                    },
                },
                {
                    name: 'textColor',
                    type: 'text',
                    admin: {
                        description: 'Hex color code (e.g., #000000)',
                    },
                },
                {
                    name: 'layout',
                    type: 'select',
                    options: [
                        { label: 'Classic', value: 'classic' },
                        { label: 'Modern', value: 'modern' },
                        { label: 'Minimal', value: 'minimal' },
                    ],
                    defaultValue: 'classic',
                },
            ],
        },
        {
            name: 'content',
            type: 'richText',
            admin: {
                description: 'Default message content for this template',
            },
        },
        {
            name: 'htmlContent',
            type: 'code',
            admin: {
                language: 'html',
                description: 'Custom HTML for email templates',
                condition: function (data) { return data.type === 'email'; },
            },
        },
    ],
};
exports.default = MarketingTemplates;
