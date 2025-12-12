"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReviewsHubBlock = void 0;
exports.ReviewsHubBlock = {
    slug: 'reviewsHub',
    labels: {
        singular: 'Reviews Hub',
        plural: 'Reviews Hubs',
    },
    fields: [
        {
            name: 'heading',
            type: 'text',
            localized: true,
            defaultValue: 'Khách Hàng Đánh Giá',
        },
        {
            name: 'subheading',
            type: 'text',
            localized: true,
            defaultValue: '4.9/5 sao từ 2,450+ khách hàng đã trải nghiệm dịch vụ tại IVY Beauty & Spa',
        },
        {
            name: 'tabs',
            type: 'group',
            fields: [
                {
                    name: 'reviewsLabel',
                    type: 'text',
                    localized: true,
                    defaultValue: 'Đánh Giá & Nhận Xét',
                },
                {
                    name: 'galleryLabel',
                    type: 'text',
                    localized: true,
                    defaultValue: 'Thư Viện Before/After',
                },
                {
                    name: 'storiesLabel',
                    type: 'text',
                    localized: true,
                    defaultValue: 'Hành Trình Làm Đẹp',
                },
                {
                    name: 'testimonialsLabel',
                    type: 'text',
                    localized: true,
                    defaultValue: 'Câu Chuyện Khách Hàng',
                },
            ],
        },
    ],
};
