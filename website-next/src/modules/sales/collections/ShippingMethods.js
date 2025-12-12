"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var ShippingMethods = {
    slug: 'shipping-methods',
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
            name: 'isActive',
            type: 'checkbox',
            defaultValue: true,
        },
        {
            name: 'rateType',
            type: 'select',
            options: [
                { label: 'Flat Rate', value: 'flat' },
                { label: 'Price Based', value: 'price_based' },
                { label: 'Weight Based', value: 'weight_based' },
                { label: 'Free Shipping', value: 'free' },
            ],
            required: true,
            defaultValue: 'flat',
        },
        {
            name: 'baseRate',
            type: 'number',
            required: true,
            defaultValue: 0,
            admin: {
                description: 'Base shipping cost',
            },
        },
        {
            name: 'minOrderForFree',
            type: 'number',
            admin: {
                description: 'Minimum order value to qualify for free shipping (if applicable)',
            },
        },
        {
            name: 'regions',
            type: 'array',
            fields: [
                {
                    name: 'code',
                    type: 'text',
                    label: 'Region/City Code',
                },
                {
                    name: 'name',
                    type: 'text',
                    label: 'Region Name',
                },
            ],
            admin: {
                description: 'Specific regions where this method applies (leave empty for all)',
            },
        },
    ],
};
exports.default = ShippingMethods;
