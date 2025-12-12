"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var Surveys = {
    slug: 'surveys',
    labels: {
        singular: 'Survey',
        plural: 'Surveys',
    },
    admin: {
        useAsTitle: 'id',
        group: 'CRM',
    },
    access: {
        read: access_1.isStaff,
        create: function () { return true; }, // Allow public creation (e.g. via email link)
        update: access_1.isAdmin,
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'booking',
            type: 'relationship',
            relationTo: 'bookings',
            required: true,
        },
        {
            name: 'rating',
            type: 'number',
            required: true,
            min: 1,
            max: 5,
        },
        {
            name: 'comments',
            type: 'textarea',
        },
        {
            name: 'isInternalOnly',
            type: 'checkbox',
            defaultValue: true,
            label: 'Internal Feedback (Not for public display)',
        },
    ],
};
exports.default = Surveys;
