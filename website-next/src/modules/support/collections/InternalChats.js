"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var InternalChats = {
    slug: 'internal-chats',
    admin: {
        group: 'Support Center',
        useAsTitle: 'id',
    },
    access: {
        read: access_1.isStaff,
        create: access_1.isStaff,
        update: access_1.isStaff,
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'name',
            type: 'text',
            admin: {
                condition: function (data) { return data.type === 'group' || data.type === 'department'; }
            }
        },
        {
            name: 'department',
            type: 'select',
            options: [
                { label: 'General', value: 'general' },
                { label: 'Sales', value: 'sales' },
                { label: 'Support', value: 'support' },
                { label: 'Technical', value: 'technical' },
                { label: 'Management', value: 'management' },
            ],
            admin: {
                condition: function (data) { return data.type === 'department'; }
            }
        },
        {
            name: 'participants',
            type: 'relationship',
            relationTo: 'staff',
            hasMany: true,
            required: true,
            index: true,
        },
        {
            name: 'type',
            type: 'select',
            options: ['direct', 'group', 'department'],
            defaultValue: 'direct',
            required: true,
        },
        {
            name: 'lastMessage',
            type: 'text',
        },
        {
            name: 'lastMessageAt',
            type: 'date',
        }
    ]
};
exports.default = InternalChats;
