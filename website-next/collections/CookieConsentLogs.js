"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CookieConsentLogs = void 0;
exports.CookieConsentLogs = {
    slug: 'cookie-consent-logs',
    admin: {
        useAsTitle: 'ipAddress',
        group: 'Audit Logs',
        defaultColumns: ['ipAddress', 'consentType', 'createdAt'],
    },
    access: {
        read: function (_a) {
            var _b;
            var user = _a.req.user;
            if ((_b = user === null || user === void 0 ? void 0 : user.roles) === null || _b === void 0 ? void 0 : _b.includes('admin'))
                return true;
            return false;
        },
        create: function () { return true; }, // Allow public creation (for logging from client)
        update: function () { return false; }, // Logs should be immutable
        delete: function (_a) {
            var _b;
            var user = _a.req.user;
            return Boolean((_b = user === null || user === void 0 ? void 0 : user.roles) === null || _b === void 0 ? void 0 : _b.includes('admin'));
        },
    },
    fields: [
        {
            name: 'ipAddress',
            type: 'text',
            label: 'IP Address',
            admin: {
                readOnly: true,
            },
        },
        {
            name: 'userAgent',
            type: 'text',
            label: 'User Agent',
            admin: {
                readOnly: true,
            },
        },
        {
            name: 'consentType',
            type: 'select',
            options: [
                { label: 'All Accepted', value: 'all' },
                { label: 'Necessary Only', value: 'necessary' },
                { label: 'Custom', value: 'custom' },
                { label: 'Rejected', value: 'rejected' },
            ],
            required: true,
        },
        {
            name: 'preferences',
            type: 'json',
            label: 'Detailed Preferences',
            admin: {
                readOnly: true,
            },
        },
        {
            name: 'triggerAction',
            type: 'text',
            label: 'Trigger Action', // e.g., "banner_accept", "settings_save"
        },
        {
            name: 'sessionId',
            type: 'text',
            label: 'Session ID',
        },
    ],
};
