"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var Popups = {
    slug: 'popups',
    labels: {
        singular: 'Popup',
        plural: 'Popups',
    },
    admin: {
        useAsTitle: 'title',
        group: 'Marketing',
    },
    access: {
        read: function () { return true; },
        create: access_1.isAdmin,
        update: access_1.isAdmin,
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'title',
            type: 'text',
            required: true,
        },
        {
            name: 'image',
            type: 'upload',
            relationTo: 'media',
            required: true,
        },
        {
            name: 'link',
            type: 'text',
        },
        {
            name: 'startDate',
            type: 'date',
        },
        {
            name: 'endDate',
            type: 'date',
        },
        {
            name: 'isActive',
            type: 'checkbox',
            defaultValue: true,
        },
    ],
};
exports.default = Popups;
