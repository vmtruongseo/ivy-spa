"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PushSubscriptions = void 0;
var access_1 = require("@/lib/access");
exports.PushSubscriptions = {
    slug: 'push-subscriptions',
    admin: {
        group: 'Core',
        useAsTitle: 'endpoint',
    },
    access: {
        create: function (_a) {
            var user = _a.req.user;
            return !!user;
        }, // Logged in users can subscribe
        read: access_1.canManageOwnSubscriptions,
        update: access_1.canManageOwnSubscriptions,
        delete: access_1.canManageOwnSubscriptions,
    },
    fields: [
        {
            name: 'user',
            type: 'relationship',
            relationTo: 'users',
            required: true,
            index: true,
        },
        {
            name: 'endpoint',
            type: 'text',
            required: true,
            unique: true,
        },
        {
            name: 'keys',
            type: 'json',
            required: true,
        },
        {
            name: 'userAgent',
            type: 'text',
        },
        {
            name: 'platform',
            type: 'select',
            options: [
                { label: 'Mobile', value: 'mobile' },
                { label: 'Desktop', value: 'desktop' },
            ],
        },
        {
            name: 'active',
            type: 'checkbox',
            defaultValue: true,
        },
        {
            name: 'lastSentAt',
            type: 'date',
            admin: {
                readOnly: true,
            },
        },
    ],
};
