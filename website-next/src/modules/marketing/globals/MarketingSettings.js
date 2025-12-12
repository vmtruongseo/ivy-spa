"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var MarketingSettings = {
    slug: 'marketing-settings',
    label: 'Marketing Settings',
    access: {
        read: function () { return true; },
        update: function (_a) {
            var _b, _c;
            var user = _a.req.user;
            return Boolean(((_b = user === null || user === void 0 ? void 0 : user.roles) === null || _b === void 0 ? void 0 : _b.includes('admin')) || ((_c = user === null || user === void 0 ? void 0 : user.roles) === null || _c === void 0 ? void 0 : _c.includes('manager')));
        },
    },
    fields: [
        {
            type: 'tabs',
            tabs: [
                {
                    label: 'Loyalty Program',
                    fields: [
                        {
                            name: 'enableLoyaltyProgram',
                            type: 'checkbox',
                            label: 'Enable Loyalty Program',
                            defaultValue: true,
                        },
                        {
                            name: 'pointsPerCurrencyUnit',
                            type: 'number',
                            label: 'Points Earned per 1000 VND',
                            defaultValue: 1,
                            admin: {
                                condition: function (data, siblingData) { return siblingData === null || siblingData === void 0 ? void 0 : siblingData.enableLoyaltyProgram; },
                            },
                        },
                        {
                            name: 'redemptionRate',
                            type: 'number',
                            label: 'Redemption Value (VND per Point)',
                            defaultValue: 1000,
                            admin: {
                                condition: function (data, siblingData) { return siblingData === null || siblingData === void 0 ? void 0 : siblingData.enableLoyaltyProgram; },
                            },
                        },
                    ],
                },
                {
                    label: 'Communication',
                    fields: [
                        {
                            name: 'defaultEmailSender',
                            type: 'text',
                            label: 'Default Email Sender Name',
                            defaultValue: 'IVY Beauty & Spa',
                        },
                        {
                            name: 'smsProvider',
                            type: 'select',
                            label: 'SMS Provider',
                            defaultValue: 'manual',
                            options: [
                                { label: 'Manual (Log Only)', value: 'manual' },
                                { label: 'Twilio', value: 'twilio' },
                                { label: 'VNPT', value: 'vnpt' },
                                { label: 'Viettel', value: 'viettel' },
                            ],
                        },
                    ],
                },
                {
                    label: 'Tracking & Integrations',
                    fields: [
                        {
                            name: 'fbPixelId',
                            type: 'text',
                            label: 'Facebook Pixel ID',
                        },
                        {
                            name: 'googleAnalyticsId',
                            type: 'text',
                            label: 'Google Analytics ID (G-XXXXXXXXXX)',
                        },
                        {
                            name: 'gtmId',
                            type: 'text',
                            label: 'Google Tag Manager ID (GTM-XXXXXXX)',
                        },
                    ],
                },
            ],
        },
    ],
};
exports.default = MarketingSettings;
