"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactHeroBlock = void 0;
exports.ContactHeroBlock = {
    slug: 'contactHero',
    labels: {
        singular: 'Contact Hero',
        plural: 'Contact Heroes',
    },
    fields: [
        { name: 'heading', type: 'text', localized: true, defaultValue: 'Chúng Tôi Luôn Sẵn Sàng\nLắng Nghe Bạn' },
        { name: 'subheading', type: 'textarea', localized: true, defaultValue: 'Đội ngũ tư vấn viên chuyên nghiệp của IVY sẽ hỗ trợ bạn 24/7. Liên hệ ngay để được tư vấn miễn phí và đặt lịch hẹn.' },
        { name: 'hotline', type: 'text', defaultValue: '905-232-7899' },
        { name: 'email', type: 'text', defaultValue: 'IvyBeautyAndSpa@gmail.com' },
        { name: 'facebook', type: 'text', defaultValue: 'ivybeautyspainc' },
    ],
};
