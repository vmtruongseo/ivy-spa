"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var CannedResponses = {
    slug: 'canned-responses',
    admin: {
        group: 'Support Center',
        useAsTitle: 'shortcut',
    },
    fields: [
        { name: 'shortcut', type: 'text', unique: true }, // e.g., "/price"
        { name: 'content', type: 'textarea' },
        { name: 'category', type: 'select', options: ['greeting', 'closing', 'pricing'] }
    ]
};
exports.default = CannedResponses;
