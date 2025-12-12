"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Roles = void 0;
var access_1 = require("@/lib/access");
exports.Roles = {
    slug: 'roles',
    admin: {
        useAsTitle: 'name',
        group: 'System',
    },
    access: {
        read: access_1.isAuthenticated,
        create: access_1.isAdmin,
        update: access_1.isAdmin,
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'name',
            type: 'text',
            required: true,
        },
        {
            name: 'slug',
            type: 'text',
            unique: true,
            required: true,
        },
        {
            name: 'permissions',
            type: 'json',
        },
        {
            name: 'isSystem',
            type: 'checkbox',
            defaultValue: false,
            admin: {
                readOnly: true,
            },
        },
        {
            name: 'description',
            type: 'textarea',
        },
    ],
};
