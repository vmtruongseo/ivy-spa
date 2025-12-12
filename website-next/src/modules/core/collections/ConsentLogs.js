"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConsentLogs = void 0;
var access_1 = require("@/lib/access");
exports.ConsentLogs = {
    slug: 'consent-logs',
    admin: {
        group: 'System',
        useAsTitle: 'ip',
        defaultColumns: ['ip', 'user', 'preferences', 'createdAt'],
    },
    access: {
        read: access_1.isAdmin,
        create: function () { return true; }, // Allow public creation via API/Action
        update: function () { return false; }, // Logs should be immutable
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'ip',
            type: 'text',
            label: 'IP Address',
            admin: {
                readOnly: true,
            },
        },
        {
            name: 'userAgent',
            type: 'text',
            admin: {
                readOnly: true,
            },
        },
        {
            name: 'user',
            type: 'relationship',
            relationTo: 'users',
            required: false,
            admin: {
                readOnly: true,
            },
        },
        {
            name: 'preferences',
            type: 'group',
            fields: [
                {
                    name: 'essential',
                    type: 'checkbox',
                    defaultValue: true,
                    admin: {
                        readOnly: true,
                    },
                },
                {
                    name: 'analytics',
                    type: 'checkbox',
                    admin: {
                        readOnly: true,
                    },
                },
                {
                    name: 'marketing',
                    type: 'checkbox',
                    admin: {
                        readOnly: true,
                    },
                },
            ],
        },
        {
            name: 'consentId',
            type: 'text',
            label: 'Consent ID',
            admin: {
                description: 'Unique ID for this consent session (from cookie)',
                readOnly: true,
            },
        },
    ],
};
