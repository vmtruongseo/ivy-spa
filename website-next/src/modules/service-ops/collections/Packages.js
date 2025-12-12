"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var isManager = access_1.isAdmin; // Fallback or define specific logic if needed
var Packages = {
    slug: 'packages',
    admin: {
        useAsTitle: 'name',
        group: 'Service Ops',
        defaultColumns: ['name', 'price', 'validityDays', 'isActive'],
        description: 'Bundle of services sold together (e.g., "10 Sessions Acne Treatment")',
    },
    access: {
        read: access_1.isStaff,
        create: isManager,
        update: isManager,
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'name',
            type: 'text',
            required: true,
            localized: true,
        },
        {
            name: 'slug',
            type: 'text',
            unique: true,
            index: true,
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'description',
            type: 'textarea',
            localized: true,
        },
        {
            name: 'image',
            type: 'upload',
            relationTo: 'media',
            admin: {
                description: 'Main package image (Thumbnail)',
            },
        },
        {
            name: 'gallery',
            type: 'array',
            label: 'Image Gallery',
            admin: {
                description: 'Additional images for the package detail page',
            },
            fields: [
                {
                    name: 'image',
                    type: 'upload',
                    relationTo: 'media',
                    required: true,
                },
            ],
        },
        {
            name: 'price',
            type: 'number',
            required: true,
            min: 0,
        },
        {
            name: 'originalPrice',
            type: 'number',
            min: 0,
            admin: {
                description: 'Original price before bundle discount (for display only)',
            },
        },
        {
            name: 'validityDays',
            type: 'number',
            defaultValue: 365,
            admin: {
                description: 'Number of days this package is valid after purchase',
            },
        },
        {
            name: 'isOutcomeBased',
            type: 'checkbox',
            label: 'Outcome Based (Cam kết hiệu quả)',
            defaultValue: false,
            admin: {
                description: 'If checked, this package is tracked by result (e.g., "Acne Free") rather than just session count.',
            },
        },
        {
            name: 'items',
            type: 'array',
            label: 'Package Items',
            required: true,
            minRows: 1,
            fields: [
                {
                    name: 'item',
                    type: 'relationship',
                    relationTo: ['services', 'products'],
                    required: true,
                },
                {
                    name: 'quantity',
                    type: 'number',
                    required: true,
                    min: 1,
                    defaultValue: 1,
                },
                {
                    name: 'unitPriceOverride',
                    type: 'number',
                    admin: {
                        description: 'Override the service/product unit price for this package (optional calculation base)',
                    },
                },
            ],
        },
        {
            name: 'policy',
            type: 'richText',
            label: 'Package Policy',
            admin: {
                description: 'Terms and conditions specific to this package',
            },
        },
        {
            name: 'isActive',
            type: 'checkbox',
            defaultValue: true,
            admin: {
                position: 'sidebar',
            },
        },
    ],
};
exports.default = Packages;
