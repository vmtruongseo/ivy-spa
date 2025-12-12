"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var syncCustomerFromUser_1 = require("@/modules/core/hooks/syncCustomerFromUser");
var Users = {
    slug: 'users',
    auth: true,
    labels: {
        singular: 'User',
        plural: 'Users',
    },
    admin: {
        useAsTitle: 'email',
        group: 'System',
    },
    access: {
        read: access_1.canReadUsers,
        create: function () { return true; }, // Public registration allowed
        update: access_1.isSelfOrAdmin, // Only update self or admin can update anyone. (Refine later for Managers)
        delete: access_1.isAdmin,
    },
    hooks: {
        afterChange: [syncCustomerFromUser_1.syncCustomerFromUser],
    },
    indexes: [
        {
            fields: ['roles'],
        },
    ],
    fields: [
        {
            name: 'name',
            type: 'text',
        },
        {
            name: 'phone',
            type: 'text',
        },
        {
            name: 'dob',
            type: 'date',
            label: 'Date of Birth',
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'avatar',
            type: 'upload',
            relationTo: 'media',
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'roles',
            type: 'relationship',
            relationTo: 'roles',
            hasMany: true,
            required: true,
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'preferences',
            type: 'group',
            label: 'User Preferences',
            fields: [
                {
                    name: 'dateFormat',
                    type: 'select',
                    options: [
                        { label: 'Normal (YYYY-MM-DD)', value: 'normal' },
                        { label: 'Human Friendly (e.g. 5 mins ago)', value: 'human' },
                    ],
                    defaultValue: 'human',
                },
                {
                    name: 'language',
                    type: 'select',
                    options: [
                        { label: 'English', value: 'en' },
                        { label: 'Vietnamese', value: 'vi' },
                    ],
                    defaultValue: 'en',
                },
                {
                    name: 'communicationChannel',
                    type: 'select',
                    label: 'Preferred Communication Channel',
                    options: [
                        { label: 'Email', value: 'email' },
                        { label: 'SMS', value: 'sms' },
                        { label: 'Zalo', value: 'zalo' },
                        { label: 'Push Notification', value: 'push' },
                    ],
                },
            ],
        },
        {
            name: 'communicationStats',
            type: 'group',
            admin: {
                readOnly: true,
                description: 'System tracked engagement stats',
            },
            fields: [
                { name: 'lastEmailOpen', type: 'date' },
                { name: 'lastPushClick', type: 'date' },
                { name: 'emailOpenRate', type: 'number' },
                { name: 'pushClickRate', type: 'number' },
            ],
        },
        {
            name: 'location',
            type: 'relationship',
            relationTo: 'locations',
            hasMany: false,
            admin: {
                position: 'sidebar',
                description: 'Assigned location for this user',
            },
        },
        {
            name: 'jobTitle',
            type: 'text',
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'salaryBase',
            type: 'number',
            admin: {
                description: 'Base monthly salary',
                condition: function (data) { return ['staff', 'receptionist', 'branch-manager'].some(function (r) { var _a; return (_a = data.roles) === null || _a === void 0 ? void 0 : _a.includes(r); }); },
            },
        },
        {
            name: 'commissionRate',
            type: 'number',
            min: 0,
            max: 100,
            admin: {
                description: 'Commission rate (%)',
                condition: function (data) { return ['staff', 'branch-manager'].some(function (r) { var _a; return (_a = data.roles) === null || _a === void 0 ? void 0 : _a.includes(r); }); },
            },
        },
        {
            name: 'staffGrade',
            type: 'select',
            options: [
                { label: 'Junior', value: 'junior' },
                { label: 'Senior', value: 'senior' },
                { label: 'Master', value: 'master' },
                { label: 'Expert', value: 'expert' },
            ],
            admin: {
                description: 'Staff seniority level (affects pricing/commission)',
                condition: function (data) { return ['staff', 'doctor', 'nurse'].some(function (r) { var _a; return (_a = data.roles) === null || _a === void 0 ? void 0 : _a.includes(r); }); },
            },
        },
        {
            name: 'certifications',
            type: 'array',
            label: 'Certifications & Licenses',
            admin: {
                condition: function (data) { return ['staff', 'doctor', 'nurse'].some(function (r) { var _a; return (_a = data.roles) === null || _a === void 0 ? void 0 : _a.includes(r); }); },
            },
            fields: [
                {
                    name: 'name',
                    type: 'text',
                    required: true,
                    label: 'Certification Name',
                },
                {
                    name: 'issuingBody',
                    type: 'text',
                    label: 'Issuing Organization',
                },
                {
                    name: 'issueDate',
                    type: 'date',
                    label: 'Issue Date',
                },
                {
                    name: 'expiryDate',
                    type: 'date',
                    label: 'Expiry Date',
                },
                {
                    name: 'document',
                    type: 'upload',
                    relationTo: 'media',
                    label: 'Scan/Photo',
                },
            ],
        },
        {
            name: 'provider',
            type: 'text',
            admin: {
                readOnly: true,
            },
        },
        {
            name: 'providerId',
            type: 'text',
            admin: {
                readOnly: true,
            },
        },
        {
            name: 'lastBirthdayWishSent',
            type: 'date',
            admin: {
                readOnly: true,
                position: 'sidebar',
            },
        },
        {
            name: 'image',
            type: 'upload',
            relationTo: 'media',
            admin: {
                position: 'sidebar',
            },
        },
    ],
};
exports.default = Users;
