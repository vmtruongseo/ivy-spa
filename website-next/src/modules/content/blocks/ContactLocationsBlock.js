"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactLocationsBlock = void 0;
exports.ContactLocationsBlock = {
    slug: 'contactLocations',
    labels: {
        singular: 'Contact Locations',
        plural: 'Contact Locations',
    },
    fields: [
        {
            name: 'title',
            type: 'text',
            localized: true,
            defaultValue: '{count} Chi Nhánh Tại Canada'
        },
        {
            name: 'description',
            type: 'textarea',
            localized: true,
            defaultValue: 'Tất cả chi nhánh đều được trang bị cơ sở vật chất hiện đại và đội ngũ chuyên gia giàu kinh nghiệm.'
        }
    ],
};
