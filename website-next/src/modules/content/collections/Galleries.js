"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var Galleries = {
    slug: 'galleries',
    labels: {
        singular: {
            en: 'Gallery',
            vi: 'Thư viện ảnh',
        },
        plural: {
            en: 'Galleries',
            vi: 'Thư viện ảnh',
        },
    },
    admin: {
        useAsTitle: 'title',
        group: 'Content',
        defaultColumns: ['title', 'service', 'patientAge'],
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
            name: 'service',
            type: 'relationship',
            relationTo: 'services',
            required: true,
            label: {
                en: 'Service',
                vi: 'Dịch vụ',
            },
        },
        {
            name: 'customer',
            type: 'relationship',
            relationTo: 'customers',
            index: true,
            admin: {
                position: 'sidebar',
            },
            label: {
                en: 'Customer',
                vi: 'Khách hàng',
            },
        },
        {
            type: 'row',
            fields: [
                {
                    name: 'beforeImage',
                    type: 'relationship',
                    relationTo: 'media',
                    label: {
                        en: 'Before Image',
                        vi: 'Ảnh trước',
                    },
                },
                {
                    name: 'afterImage',
                    type: 'relationship',
                    relationTo: 'media',
                    label: {
                        en: 'After Image',
                        vi: 'Ảnh sau',
                    },
                },
            ],
        },
        {
            name: 'description',
            type: 'textarea',
            localized: true,
            label: {
                en: 'Description',
                vi: 'Mô tả',
            },
        },
        {
            type: 'row',
            fields: [
                {
                    name: 'patientAge',
                    type: 'number',
                    label: {
                        en: 'Patient Age',
                        vi: 'Tuổi khách hàng',
                    },
                },
                {
                    name: 'treatmentDuration',
                    type: 'text',
                    localized: true,
                    label: {
                        en: 'Treatment Duration',
                        vi: 'Thời gian điều trị',
                    },
                },
            ],
        },
        {
            name: 'tags',
            type: 'array',
            label: {
                en: 'Tags',
                vi: 'Thẻ',
            },
            fields: [
                {
                    name: 'tag',
                    type: 'text',
                },
            ],
        },
    ],
};
exports.default = Galleries;
