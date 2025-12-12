"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var KnowledgeBase = {
    slug: 'knowledge-base',
    admin: {
        group: 'AI Chatbot',
        useAsTitle: 'question',
    },
    access: {
        read: function () { return true; },
        create: access_1.isAdmin,
        update: access_1.isAdmin,
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'question',
            type: 'text',
            required: true,
            label: 'Question / Topic',
        },
        {
            name: 'answer',
            type: 'textarea',
            required: true,
            label: 'Answer / Content',
        },
        {
            name: 'category',
            type: 'select',
            options: [
                { label: 'Service Info', value: 'service' },
                { label: 'Pricing', value: 'pricing' },
                { label: 'Booking Policy', value: 'policy' },
                { label: 'General', value: 'general' },
            ],
            defaultValue: 'general',
        },
        {
            name: 'keywords',
            type: 'text',
            label: 'Keywords (comma separated)',
        },
        {
            name: 'isActive',
            type: 'checkbox',
            defaultValue: true,
        }
    ],
};
exports.default = KnowledgeBase;
