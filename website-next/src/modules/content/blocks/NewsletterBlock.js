"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NewsletterBlock = void 0;
exports.NewsletterBlock = {
    slug: 'newsletter',
    labels: {
        singular: 'Newsletter Section',
        plural: 'Newsletter Sections',
    },
    fields: [
        {
            name: 'heading',
            type: 'text',
            localized: true,
            defaultValue: 'Đăng Ký Nhận Ưu Đãi Mới',
        },
        {
            name: 'subheading',
            type: 'text',
            localized: true,
            defaultValue: 'Đăng ký email để nhận thông báo sớm nhất về các chương trình khuyến mãi, ưu đãi đặc biệt và mẹo làm đẹp từ IVY Beauty Spa.',
        },
        {
            name: 'benefits',
            type: 'array',
            fields: [
                {
                    name: 'text',
                    type: 'text',
                    localized: true,
                },
            ],
            defaultValue: [
                { text: 'Ưu đãi độc quyền qua email' },
                { text: 'Thông báo flash sale sớm nhất' },
                { text: 'Voucher sinh nhật đặc biệt' },
            ],
        },
        {
            name: 'buttonText',
            type: 'text',
            localized: true,
            defaultValue: 'Đăng Ký',
        },
    ],
};
