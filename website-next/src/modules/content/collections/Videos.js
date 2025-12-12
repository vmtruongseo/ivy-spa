"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var Videos = {
    slug: 'videos',
    labels: {
        singular: {
            en: 'Video',
            vi: 'Video',
        },
        plural: {
            en: 'Videos',
            vi: 'Video',
        },
    },
    admin: {
        useAsTitle: 'title',
        group: 'Content',
        defaultColumns: ['title', 'category', 'featured'],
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
            name: 'url',
            type: 'text',
            required: true,
            admin: {
                description: 'YouTube or Vimeo URL',
            },
            label: {
                en: 'Video URL',
                vi: 'Đường dẫn Video',
            },
        },
        {
            name: 'thumbnail',
            type: 'relationship',
            relationTo: 'media',
            label: {
                en: 'Thumbnail',
                vi: 'Ảnh thu nhỏ',
            },
        },
        {
            name: 'duration',
            type: 'text',
            admin: {
                description: 'e.g. 12:34',
            },
            label: {
                en: 'Duration',
                vi: 'Thời lượng',
            },
        },
        {
            name: 'category',
            type: 'select',
            options: [
                { label: { en: 'Treatment', vi: 'Điều trị' }, value: 'treatment' },
                { label: { en: 'Education', vi: 'Kiến thức' }, value: 'education' },
                { label: { en: 'Facility', vi: 'Cơ sở vật chất' }, value: 'facility' },
                { label: { en: 'Testimonial', vi: 'Cảm nhận khách hàng' }, value: 'testimonial' },
            ],
            label: {
                en: 'Category',
                vi: 'Danh mục',
            },
        },
        {
            name: 'featured',
            type: 'checkbox',
            defaultValue: false,
            label: {
                en: 'Featured',
                vi: 'Nổi bật',
            },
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
    ],
};
exports.default = Videos;
