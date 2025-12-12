"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var auditLog_1 = require("@/src/modules/core/hooks/auditLog");
var triggerAISync_1 = require("@/src/modules/support/hooks/triggerAISync");
var Services = {
    slug: 'services',
    labels: {
        singular: 'Service',
        plural: 'Services',
    },
    admin: {
        useAsTitle: 'name',
        group: 'Service Ops', // Changed from Content
        defaultColumns: ['name', 'category', 'price', 'image'],
        preview: function (doc) {
            return "".concat(process.env.NEXT_PUBLIC_SERVER_URL, "/services/").concat(doc.slug);
        },
    },
    access: {
        read: function (_a) {
            var user = _a.req.user;
            if (user)
                return true;
            return {
                or: [
                    {
                        isInternal: {
                            equals: false,
                        },
                    },
                    {
                        isInternal: {
                            exists: false,
                        },
                    },
                ],
            };
        },
        create: access_1.isAdmin,
        update: access_1.isAdmin,
        delete: access_1.isAdmin,
    },
    hooks: {
        afterChange: [auditLog_1.auditLogAfterChange, triggerAISync_1.triggerAISync],
        afterDelete: [auditLog_1.auditLogAfterDelete],
    },
    indexes: [
        {
            fields: ['category', 'name'],
        },
    ],
    fields: [
        {
            name: 'name',
            type: 'text',
            required: true,
            localized: true, // Enable i18n
        },
        {
            name: 'slug',
            type: 'text',
            unique: true,
            admin: {
                position: 'sidebar',
            },
            hooks: {
                beforeValidate: [
                    function (_a) {
                        var value = _a.value, data = _a.data;
                        if (!value && (data === null || data === void 0 ? void 0 : data.name)) {
                            return data.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
                        }
                        return value;
                    },
                ],
            },
        },
        {
            name: 'isInternal',
            type: 'checkbox',
            label: 'Internal Service (Not Public)',
            defaultValue: false,
            admin: {
                position: 'sidebar',
                description: 'If checked, this service will NOT appear on the public website.',
            },
        },
        {
            name: 'classification',
            type: 'select',
            required: true,
            defaultValue: 'wellness',
            options: [
                { label: 'Wellness (Spa/Relax)', value: 'wellness' },
                { label: 'Clinical (Medical/Treatment)', value: 'clinical' },
            ],
            admin: {
                description: 'Clinical services require EMR & Consent Forms. Wellness services are simplified.',
            },
        },
        {
            name: 'contraindications',
            type: 'select',
            hasMany: true,
            label: 'Safety Contraindications',
            admin: {
                description: 'Select conditions that make this service UNSAFE for the patient.',
            },
            options: [
                { label: 'Pregnancy', value: 'pregnancy' },
                { label: 'Breastfeeding', value: 'breastfeeding' },
                { label: 'Pacemaker', value: 'pacemaker' },
                { label: 'Metal Implants', value: 'metal_implants' },
                { label: 'Keloid Scarring', value: 'keloid_scarring' },
                { label: 'Accutane (Last 6 months)', value: 'accutane' },
                { label: 'Retin-A/Retinol (Last 7 days)', value: 'retin_a' },
                { label: 'Recent Surgery', value: 'recent_surgery' },
            ]
        },
        {
            name: 'price',
            type: 'number',
            required: true,
        },
        {
            name: 'category',
            type: 'relationship',
            relationTo: 'categories',
        },
        {
            name: 'image',
            type: 'upload',
            relationTo: 'media',
        },
        {
            name: 'imageUrl',
            type: 'text', // For migration purposes
        },
        {
            name: 'description',
            type: 'richText',
            localized: true,
        },
        {
            name: 'duration',
            type: 'number',
            required: true,
            admin: {
                description: 'Duration in minutes',
            },
        },
        {
            name: 'frequency',
            type: 'number',
            admin: {
                description: 'Recommended frequency in weeks (for re-booking reminders)',
                position: 'sidebar',
            },
        },
        {
            name: 'isFree',
            type: 'checkbox',
        },
        {
            name: 'isFirstTimeOnly',
            type: 'checkbox',
        },
        {
            name: 'highlights',
            type: 'array',
            fields: [
                {
                    name: 'icon',
                    type: 'text',
                },
                {
                    name: 'text',
                    type: 'text',
                    localized: true,
                },
            ],
        },
        {
            name: 'benefits',
            type: 'array',
            fields: [
                {
                    name: 'icon',
                    type: 'text',
                },
                {
                    name: 'title',
                    type: 'text',
                    localized: true,
                },
                {
                    name: 'description',
                    type: 'textarea',
                    localized: true,
                },
            ],
        },
        {
            name: 'consumables',
            type: 'array',
            label: 'Bill of Materials (Consumables)',
            admin: {
                description: 'Inventory items consumed when this service is performed',
            },
            fields: [
                {
                    name: 'item',
                    type: 'relationship',
                    relationTo: 'products',
                    required: true,
                },
                {
                    name: 'quantity',
                    type: 'number',
                    required: true,
                    min: 0,
                    admin: {
                        description: 'Amount consumed (e.g., 5ml, 1pc)',
                    },
                },
            ],
        },
        {
            name: 'isPopular',
            type: 'checkbox',
            label: 'Popular Service (Best Seller)',
            defaultValue: false,
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'process',
            type: 'array',
            label: 'Service Process',
            fields: [
                {
                    name: 'title',
                    type: 'text',
                    localized: true,
                    required: true,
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
                },
            ],
        },
        {
            name: 'faqs',
            type: 'array',
            label: 'FAQs',
            fields: [
                {
                    name: 'question',
                    type: 'text',
                    localized: true,
                    required: true,
                },
                {
                    name: 'answer',
                    type: 'textarea',
                    localized: true,
                    required: true,
                },
            ],
        },
        {
            name: 'relatedServices',
            type: 'relationship',
            relationTo: 'services',
            hasMany: true,
            label: 'Related Services',
            admin: {
                position: 'sidebar',
            },
        },
    ],
};
exports.default = Services;
