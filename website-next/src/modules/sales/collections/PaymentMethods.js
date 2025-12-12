"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var PaymentMethods = {
    slug: 'payment-methods',
    admin: {
        group: 'Sales',
        useAsTitle: 'name',
    },
    access: {
        read: function () { return true; }, // Public read for checkout
    },
    fields: [
        {
            name: 'name',
            type: 'text',
            required: true,
            localized: true,
        },
        {
            name: 'code',
            type: 'text',
            required: true,
            unique: true,
            admin: {
                description: 'Unique code for system reference (e.g., bank_transfer, cod)',
            },
        },
        {
            name: 'type',
            type: 'select',
            options: [
                { label: 'Offline (Cash/COD)', value: 'offline' },
                { label: 'Bank Transfer', value: 'bank_transfer' },
                { label: 'Payment Gateway', value: 'gateway' },
            ],
            required: true,
        },
        {
            name: 'isActive',
            type: 'checkbox',
            defaultValue: true,
        },
        {
            name: 'instructions',
            type: 'richText',
            localized: true,
            admin: {
                description: 'Instructions shown to the user at checkout (e.g., Bank Account Number)',
            },
        },
        {
            name: 'icon',
            type: 'upload',
            relationTo: 'media',
        },
        {
            name: 'config',
            type: 'group',
            admin: {
                condition: function (data) { return data.type === 'gateway'; },
                description: 'Configuration for Payment Gateways (Protected)',
            },
            fields: [
                {
                    name: 'apiKey',
                    type: 'text',
                    admin: {
                        readOnly: false, // Should be protected in real app
                    },
                },
                {
                    name: 'secretKey',
                    type: 'text',
                    admin: {
                        readOnly: false,
                    },
                },
                {
                    name: 'endpoint',
                    type: 'text',
                },
            ],
        },
    ],
};
exports.default = PaymentMethods;
