"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var HrSettings = {
    slug: 'hr-settings',
    label: 'HR Settings',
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
                    label: 'Attendance',
                    fields: [
                        {
                            name: 'standardWorkHours',
                            type: 'number',
                            label: 'Standard Work Hours per Day',
                            defaultValue: 8,
                            min: 1,
                            max: 24,
                        },
                        {
                            name: 'allowRemoteCheckin',
                            type: 'checkbox',
                            label: 'Allow Remote Check-in',
                            defaultValue: false,
                            admin: {
                                description: 'If enabled, staff can check in from outside the facility location.',
                            },
                        },
                        {
                            name: 'checkinGracePeriod',
                            type: 'number',
                            label: 'Check-in Grace Period (minutes)',
                            defaultValue: 15,
                            admin: {
                                description: 'Time allowed after shift start before marked as late.',
                            },
                        },
                    ],
                },
                {
                    label: 'Payroll',
                    fields: [
                        {
                            name: 'overtimeMultiplier',
                            type: 'number',
                            label: 'Overtime Pay Multiplier',
                            defaultValue: 1.5,
                            min: 1.0,
                        },
                        {
                            name: 'defaultHourlyRate',
                            type: 'number',
                            label: 'Default Hourly Rate (VND)',
                            defaultValue: 25000,
                            admin: {
                                description: 'Fallback rate if not set on staff profile.',
                            },
                        },
                        {
                            name: 'insuranceDeductionPercent',
                            type: 'number',
                            label: 'Social Insurance Deduction (%)',
                            defaultValue: 10.5,
                            min: 0,
                            max: 100,
                        },
                        {
                            name: 'payDay',
                            type: 'number',
                            label: 'Monthly Pay Day',
                            defaultValue: 5,
                            min: 1,
                            max: 31,
                            admin: {
                                description: 'Day of the month when salaries are paid.',
                            },
                        },
                        {
                            name: 'payPeriod',
                            type: 'select',
                            label: 'Pay Period',
                            defaultValue: 'monthly',
                            options: [
                                { label: 'Weekly', value: 'weekly' },
                                { label: 'Bi-Weekly', value: 'bi-weekly' },
                                { label: 'Monthly', value: 'monthly' },
                            ],
                        },
                        {
                            name: 'currency',
                            type: 'text',
                            label: 'Payroll Currency',
                            defaultValue: 'VND',
                        },
                    ],
                },
                {
                    label: 'Leave Management',
                    fields: [
                        {
                            name: 'requireApprovalForLeave',
                            type: 'checkbox',
                            label: 'Require Approval for Leave Requests',
                            defaultValue: true,
                        },
                        {
                            name: 'annualLeaveDays',
                            type: 'number',
                            label: 'Default Annual Leave Days',
                            defaultValue: 12,
                        },
                    ],
                },
            ],
        },
    ],
};
exports.default = HrSettings;
