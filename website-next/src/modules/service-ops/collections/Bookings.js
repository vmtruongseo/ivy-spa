"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var sendBookingEmails_1 = require("../hooks/sendBookingEmails");
var sendBookingNotifications_1 = require("../hooks/sendBookingNotifications");
var updateStatusHistory_1 = require("../hooks/updateStatusHistory");
var deductConsumablesOnBooking_1 = require("../hooks/deductConsumablesOnBooking");
var deductPackageSession_1 = require("../hooks/deductPackageSession");
var syncCustomerFromBooking_1 = require("../hooks/syncCustomerFromBooking");
var checkContraindications_1 = require("../hooks/checkContraindications");
var populateAuthors_1 = require("../../core/hooks/populateAuthors");
var access_1 = require("@/lib/access");
var Bookings = {
    slug: 'bookings',
    labels: {
        singular: 'Booking',
        plural: 'Bookings',
    },
    admin: {
        useAsTitle: 'id',
        group: 'Service Ops',
        defaultColumns: ['startTime', 'customer', 'service', 'location', 'status'],
    },
    access: {
        read: access_1.isSelfOrHasLocationAccess,
        create: function () { return true; }, // Public booking allowed (or authenticated)
        update: access_1.isSelfOrHasLocationAccess,
        delete: access_1.isAdmin,
    },
    hooks: {
        beforeChange: [updateStatusHistory_1.updateStatusHistory, populateAuthors_1.populateAuthors, checkContraindications_1.checkContraindications],
        afterChange: [sendBookingEmails_1.sendBookingEmails, sendBookingNotifications_1.sendBookingNotifications, deductConsumablesOnBooking_1.deductConsumablesOnBooking, deductPackageSession_1.deductPackageSession, syncCustomerFromBooking_1.syncCustomerFromBooking],
    },
    indexes: [
        {
            fields: ['location', 'startTime'],
        },
        {
            fields: ['customer.phone', 'startTime'],
        },
        {
            fields: ['customer.user', 'startTime'],
        },
        {
            fields: ['staff', 'startTime'],
        },
        {
            fields: ['status'],
        },
    ],
    fields: [
        {
            name: 'status',
            type: 'select',
            defaultValue: 'pending',
            options: [
                { label: 'Pending', value: 'pending' },
                { label: 'Confirmed', value: 'confirmed' },
                { label: 'Checked In', value: 'checked-in' },
                { label: 'In Service', value: 'in-service' },
                { label: 'Completed', value: 'completed' },
                { label: 'Cancelled', value: 'cancelled' },
                { label: 'No Show', value: 'no-show' },
            ],
            required: true,
        },
        {
            name: 'source',
            type: 'select',
            defaultValue: 'customer',
            options: [
                { label: 'Customer (Online)', value: 'customer' },
                { label: 'POS (Staff)', value: 'pos' },
                { label: 'WebApp (Dashboard)', value: 'webapp' },
                { label: 'Import', value: 'import' },
            ],
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'redemptionMode',
            type: 'checkbox',
            defaultValue: false,
            label: 'Is Package Redemption',
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'package',
            type: 'relationship',
            relationTo: 'treatment-courses',
            label: 'Redeemed Package',
            admin: {
                position: 'sidebar',
                condition: function (data) { return data.redemptionMode; },
            },
        },
        {
            name: 'affiliateCode',
            type: 'text',
            admin: {
                position: 'sidebar',
                description: 'Code of the partner/affiliate who referred this booking',
            },
        },
        {
            name: 'utm',
            type: 'group',
            label: 'Marketing Tracking (UTM)',
            admin: {
                position: 'sidebar',
            },
            fields: [
                { name: 'source', type: 'text', label: 'UTM Source' },
                { name: 'medium', type: 'text', label: 'UTM Medium' },
                { name: 'campaign', type: 'text', label: 'UTM Campaign' },
                { name: 'term', type: 'text', label: 'UTM Term' },
                { name: 'content', type: 'text', label: 'UTM Content' },
            ],
        },
        {
            name: 'createdBy',
            type: 'relationship',
            relationTo: 'users',
            admin: {
                readOnly: true,
                position: 'sidebar',
            },
        },
        {
            name: 'updatedBy',
            type: 'relationship',
            relationTo: 'users',
            admin: {
                readOnly: true,
                position: 'sidebar',
            },
        },
        {
            name: 'service',
            type: 'relationship',
            relationTo: 'services',
            hasMany: true,
            required: true,
        },
        {
            name: 'staff',
            type: 'relationship',
            relationTo: 'staff',
        },
        {
            name: 'location',
            type: 'relationship',
            relationTo: 'locations',
            required: true,
        },
        {
            name: 'meetingLink',
            type: 'text',
            admin: {
                description: 'URL for Online Consultation (Google Meet / Zalo / WebRTC)',
            },
        },
        {
            name: 'meetingPlatform',
            type: 'select',
            options: [
                { label: 'Internal WebRTC', value: 'internal' },
                { label: 'Google Meet', value: 'google-meet' },
                { label: 'Zalo Video', value: 'zalo' },
                { label: 'Zoom', value: 'zoom' },
                { label: 'Jitsi Meet', value: 'jitsi' },
            ],
            admin: {
                description: 'Platform used for the online meeting',
            },
        },
        {
            name: 'startTime',
            type: 'date',
            required: true,
            admin: {
                date: {
                    pickerAppearance: 'dayAndTime',
                },
            },
        },
        {
            name: 'endTime',
            type: 'date',
            required: true,
            admin: {
                date: {
                    pickerAppearance: 'dayAndTime',
                },
            },
        },
        {
            name: 'customer',
            type: 'group',
            fields: [
                { name: 'name', type: 'text', required: true },
                { name: 'phone', type: 'text', required: true },
                { name: 'email', type: 'email' },
                {
                    name: 'user',
                    type: 'relationship',
                    relationTo: 'users',
                    required: false,
                }
            ],
        },
        {
            name: 'notes',
            type: 'textarea',
        },
        {
            name: 'actualStartTime',
            type: 'date',
            admin: {
                date: {
                    pickerAppearance: 'dayAndTime',
                },
            },
        },
        {
            name: 'actualEndTime',
            type: 'date',
            admin: {
                date: {
                    pickerAppearance: 'dayAndTime',
                },
            },
        },
        {
            name: 'serviceNotes',
            type: 'richText',
            label: 'Treatment Notes (Staff Only)',
        },
        {
            name: 'serviceDetails',
            type: 'array',
            label: 'Service Details (Advanced)',
            fields: [
                {
                    name: 'service',
                    type: 'relationship',
                    relationTo: 'services',
                    required: true,
                },
                {
                    name: 'staff',
                    type: 'relationship',
                    relationTo: 'staff',
                },
                {
                    name: 'startTime',
                    type: 'date',
                    admin: {
                        date: {
                            pickerAppearance: 'dayAndTime',
                        },
                    },
                },
                {
                    name: 'endTime',
                    type: 'date',
                    admin: {
                        date: {
                            pickerAppearance: 'dayAndTime',
                        },
                    },
                },
                {
                    name: 'status',
                    type: 'select',
                    options: [
                        { label: 'Pending', value: 'pending' },
                        { label: 'In Progress', value: 'in-progress' },
                        { label: 'Completed', value: 'completed' },
                    ],
                    defaultValue: 'pending',
                },
                {
                    name: 'notes',
                    type: 'text',
                }
            ],
        },
        {
            name: 'statusHistory',
            type: 'array',
            label: 'Status History',
            admin: {
                readOnly: true,
            },
            fields: [
                {
                    name: 'status',
                    type: 'text',
                    required: true,
                },
                {
                    name: 'timestamp',
                    type: 'date',
                    required: true,
                },
                {
                    name: 'updatedBy',
                    type: 'relationship',
                    relationTo: 'users',
                },
                {
                    name: 'notes',
                    type: 'text',
                }
            ],
        },
        {
            name: 'reminder24hSent',
            type: 'checkbox',
            defaultValue: false,
            admin: {
                position: 'sidebar',
                readOnly: true,
            },
        },
        {
            name: 'reminder1hSent',
            type: 'checkbox',
            defaultValue: false,
            admin: {
                position: 'sidebar',
                readOnly: true,
            },
        },
        {
            name: 'rebookingReminderSent',
            type: 'checkbox',
            defaultValue: false,
            admin: {
                position: 'sidebar',
                readOnly: true,
            },
        },
        {
            name: 'overtimeMinutes',
            type: 'number',
            admin: {
                readOnly: true,
                position: 'sidebar',
            },
        },
        {
            name: 'reviewSent',
            type: 'checkbox',
            defaultValue: false,
            admin: {
                readOnly: true,
                position: 'sidebar',
            },
        },
        {
            name: 'preTreatmentSent',
            type: 'checkbox',
            defaultValue: false,
            admin: {
                readOnly: true,
                position: 'sidebar',
            },
        },
        {
            name: 'aftercareSent',
            type: 'checkbox',
            defaultValue: false,
            admin: {
                readOnly: true,
                position: 'sidebar',
            },
        },
    ],
};
exports.default = Bookings;
