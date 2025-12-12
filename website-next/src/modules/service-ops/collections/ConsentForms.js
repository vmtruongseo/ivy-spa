"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var ConsentForms = {
    slug: 'consent-forms',
    labels: {
        singular: {
            en: 'Consent Form',
            vi: 'Biểu mẫu cam kết',
        },
        plural: {
            en: 'Consent Forms',
            vi: 'Biểu mẫu cam kết',
        },
    },
    admin: {
        useAsTitle: 'title',
        group: 'Service Ops',
        defaultColumns: ['title', 'version', 'updatedAt'],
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
            name: 'description',
            type: 'richText',
            localized: true,
            label: {
                en: 'Description',
                vi: 'Mô tả',
            },
        },
        {
            name: 'mediaConsentScope',
            type: 'select',
            label: {
                en: 'Media Consent Scope (Default)',
                vi: 'Phạm vi sử dụng hình ảnh (Mặc định)',
            },
            options: [
                { label: { en: 'No Consent (Medical Only)', vi: 'Không đồng ý (Chỉ hồ sơ bệnh án)' }, value: 'none' },
                { label: { en: 'Internal Use Only (Training/Records)', vi: 'Lưu hành nội bộ (Đào tạo/Hồ sơ)' }, value: 'internal' },
                { label: { en: 'Marketing & Public Use', vi: 'Marketing & Công khai' }, value: 'marketing' },
            ],
            defaultValue: 'none',
            required: true,
            admin: {
                description: 'Defines the level of media usage consent this form is requesting.',
            },
        },
        {
            name: 'content',
            type: 'richText',
            required: true,
            localized: true,
            label: {
                en: 'Content',
                vi: 'Nội dung',
            },
        },
        {
            name: 'isRequiredForAllServices',
            type: 'checkbox',
            label: {
                en: 'Required for All Services',
                vi: 'Bắt buộc cho tất cả dịch vụ',
            },
            defaultValue: false,
        },
        {
            name: 'requiredServices',
            type: 'relationship',
            relationTo: 'services',
            hasMany: true,
            label: {
                en: 'Required for Services',
                vi: 'Bắt buộc cho dịch vụ',
            },
            admin: {
                condition: function (data) { return !data.isRequiredForAllServices; },
            },
        },
        {
            name: 'requiredCategories',
            type: 'relationship',
            relationTo: 'categories',
            hasMany: true,
            label: {
                en: 'Required for Categories',
                vi: 'Bắt buộc cho danh mục',
            },
            admin: {
                condition: function (data) { return !data.isRequiredForAllServices; },
            },
        },
        {
            name: 'relatedServices',
            type: 'relationship',
            relationTo: 'services',
            hasMany: true,
            label: {
                en: 'Related Services (Optional)',
                vi: 'Dịch vụ liên quan (Tùy chọn)',
            },
        },
        {
            name: 'intakeFields',
            type: 'array',
            label: {
                en: 'Intake Fields (Structured Data)',
                vi: 'Trường thông tin (Dữ liệu cấu trúc)',
            },
            admin: {
                description: 'Define fields that the customer must fill out. These can be mapped to their profile.',
            },
            fields: [
                {
                    name: 'label',
                    type: 'text',
                    required: true,
                    localized: true,
                    label: {
                        en: 'Label',
                        vi: 'Nhãn',
                    },
                },
                {
                    name: 'type',
                    type: 'select',
                    required: true,
                    label: {
                        en: 'Type',
                        vi: 'Loại',
                    },
                    options: [
                        { label: { en: 'Text (Short)', vi: 'Văn bản (Ngắn)' }, value: 'text' },
                        { label: { en: 'Text (Long)', vi: 'Văn bản (Dài)' }, value: 'textarea' },
                        { label: { en: 'Date', vi: 'Ngày' }, value: 'date' },
                        { label: { en: 'Yes/No', vi: 'Có/Không' }, value: 'boolean' },
                        { label: { en: 'Checkbox', vi: 'Hộp kiểm' }, value: 'checkbox' },
                        { label: { en: 'Dropdown (Select)', vi: 'Danh sách chọn' }, value: 'select' },
                    ],
                },
                {
                    name: 'options',
                    type: 'array',
                    label: {
                        en: 'Options (for Dropdown)',
                        vi: 'Tùy chọn (Cho danh sách)',
                    },
                    admin: {
                        condition: function (data, siblingData) { return siblingData.type === 'select'; },
                    },
                    fields: [
                        {
                            name: 'label',
                            type: 'text',
                            required: true,
                            label: {
                                en: 'Label',
                                vi: 'Nhãn',
                            },
                        },
                        {
                            name: 'value',
                            type: 'text',
                            required: true,
                            label: {
                                en: 'Value',
                                vi: 'Giá trị',
                            },
                        },
                    ],
                },
                {
                    name: 'suggestions',
                    type: 'array',
                    label: {
                        en: 'Quick Suggestions (Chips)',
                        vi: 'Gợi ý nhanh',
                    },
                    admin: {
                        condition: function (data, siblingData) { return ['text', 'textarea'].includes(siblingData.type); },
                    },
                    fields: [
                        {
                            name: 'text',
                            type: 'text',
                            required: true,
                        },
                    ],
                },
                {
                    name: 'required',
                    type: 'checkbox',
                    defaultValue: false,
                    label: {
                        en: 'Required',
                        vi: 'Bắt buộc',
                    },
                },
                {
                    name: 'mapToProfile',
                    type: 'text',
                    admin: {
                        description: 'Key in Customer Profile to update (e.g., "allergies", "skinType")',
                    },
                    label: {
                        en: 'Map to Profile Key',
                        vi: 'Ánh xạ vào hồ sơ',
                    },
                },
            ],
        },
        {
            name: 'version',
            type: 'number',
            required: true,
            defaultValue: 1,
            admin: {
                readOnly: true,
            },
            label: {
                en: 'Version',
                vi: 'Phiên bản',
            },
        },
        {
            name: 'isActive',
            type: 'checkbox',
            defaultValue: true,
            label: {
                en: 'Is Active',
                vi: 'Đang hoạt động',
            },
        },
    ],
};
exports.default = ConsentForms;
