"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var Media = {
    slug: 'media',
    labels: {
        singular: {
            en: 'Media',
            vi: 'Thư viện ảnh',
        },
        plural: {
            en: 'Media',
            vi: 'Thư viện ảnh',
        },
    },
    admin: {
        group: 'Content',
    },
    access: {
        read: function (_a) {
            var user = _a.req.user;
            if (user)
                return true;
            return {
                isPrivate: {
                    not_equals: true,
                },
            };
        },
        create: function (_a) {
            var user = _a.req.user;
            return !!user;
        },
        update: function (_a) {
            var user = _a.req.user;
            return !!user;
        },
        delete: access_1.isAdminOrManager,
    },
    upload: {
        staticDir: 'media',
        imageSizes: [
            {
                name: 'thumbnail',
                width: 400,
                height: 300,
                position: 'centre',
            },
            {
                name: 'card',
                width: 768,
                height: 1024,
                position: 'centre',
            },
            {
                name: 'tablet',
                width: 1024,
                height: undefined,
                position: 'centre',
            },
            {
                name: 'desktop',
                width: 1920,
                height: undefined,
                position: 'centre',
            },
        ],
        adminThumbnail: 'thumbnail',
        mimeTypes: ['image/*'],
    },
    fields: [
        {
            name: 'alt',
            type: 'text',
            required: true,
            label: {
                en: 'Alt Text',
                vi: 'Văn bản thay thế',
            },
        },
        {
            name: 'caption',
            type: 'text',
            label: {
                en: 'Caption',
                vi: 'Chú thích',
            },
        },
        {
            name: 'isPrivate',
            type: 'checkbox',
            defaultValue: false,
            admin: {
                position: 'sidebar',
                description: 'If checked, this file will not be publicly accessible via API (requires Admin/Staff role).',
            },
            label: {
                en: 'Is Private',
                vi: 'Riêng tư',
            },
        },
        {
            name: 'markedForDeletion',
            type: 'checkbox',
            defaultValue: false,
            admin: {
                position: 'sidebar',
                description: 'Marked for deletion by automated cleanup task',
            },
            label: {
                en: 'Marked for Deletion',
                vi: 'Đánh dấu xóa',
            },
        },
        {
            name: 'markedForDeletionAt',
            type: 'date',
            admin: {
                position: 'sidebar',
                condition: function (data) { return data.markedForDeletion; },
            },
            label: {
                en: 'Deletion Date',
                vi: 'Ngày xóa',
            },
        },
    ],
};
exports.default = Media;
