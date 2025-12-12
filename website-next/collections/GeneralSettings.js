"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var GeneralSettings = {
    slug: 'general-settings',
    label: 'General Settings',
    access: {
        read: function () { return true; },
        update: function (_a) {
            var _b;
            var user = _a.req.user;
            return Boolean((_b = user === null || user === void 0 ? void 0 : user.roles) === null || _b === void 0 ? void 0 : _b.includes('admin'));
        },
    },
    fields: [
        {
            name: 'siteName',
            type: 'text',
            label: 'Site Name',
            defaultValue: 'IVY Beauty & Spa',
            required: true,
        },
        {
            name: 'supportEmail',
            type: 'email',
            label: 'Support Email',
            defaultValue: 'contact@ivyspa.vn',
            required: true,
        },
        {
            name: 'phoneNumber',
            type: 'text',
            label: 'Phone Number',
        },
        {
            name: 'address',
            type: 'textarea',
            label: 'Address',
        },
        {
            name: 'searchSettings',
            type: 'group',
            label: 'Search Configuration',
            fields: [
                {
                    name: 'mode',
                    type: 'select',
                    label: 'Search Mode',
                    defaultValue: 'accuracy',
                    options: [
                        { label: 'Accuracy (Fuzzy Matching)', value: 'accuracy' },
                        { label: 'Performance (Exact/Fast)', value: 'performance' },
                    ],
                    admin: {
                        description: 'Choose "Accuracy" for better Vietnamese handling (slower) or "Performance" for speed.',
                    },
                },
                {
                    name: 'showInHeader',
                    type: 'checkbox',
                    label: 'Show Search in Header',
                    defaultValue: true,
                    admin: {
                        description: 'Display the search bar/button in the WebApp header.',
                    },
                },
            ],
        },
        {
            name: 'imageSettings',
            type: 'group',
            label: 'Image Optimization',
            fields: [
                {
                    name: 'enableHighQuality',
                    type: 'checkbox',
                    label: 'Enable High Quality Images (Retina/4K)',
                    defaultValue: true,
                    admin: {
                        description: 'Serve higher resolution images for Retina and 4K displays (increases bandwidth usage).',
                    },
                },
            ],
        },
        {
            name: 'localization',
            type: 'group',
            label: 'Localization & Formatting',
            fields: [
                {
                    name: 'defaultDateFormat',
                    type: 'select',
                    label: 'Default Date Format',
                    options: [
                        { label: 'Normal (YYYY-MM-DD)', value: 'normal' },
                        { label: 'Human Friendly (e.g. 5 mins ago)', value: 'human' },
                    ],
                    defaultValue: 'normal',
                },
                {
                    name: 'defaultLanguage',
                    type: 'select',
                    label: 'Default Language',
                    options: [
                        { label: 'English', value: 'en' },
                        { label: 'Vietnamese', value: 'vi' },
                    ],
                    defaultValue: 'en',
                },
            ],
        },
        {
            name: 'security',
            type: 'group',
            label: 'Security Settings',
            fields: [
                {
                    name: 'twoFactorEnabled',
                    type: 'checkbox',
                    label: 'Enable Two-Factor Authentication',
                    defaultValue: false,
                },
            ],
        },
        {
            name: 'systemMaintenance',
            type: 'group',
            label: 'System Maintenance',
            fields: [
                {
                    name: 'jobRetentionDays',
                    type: 'select',
                    label: 'Keep Job Logs For',
                    defaultValue: '30',
                    options: [
                        { label: '1 Week', value: '7' },
                        { label: '30 Days', value: '30' },
                        { label: '60 Days', value: '60' },
                        { label: '90 Days', value: '90' },
                    ],
                    admin: {
                        description: 'Automatically delete completed job logs older than this period.',
                    },
                },
            ],
        },
    ],
};
exports.default = GeneralSettings;
