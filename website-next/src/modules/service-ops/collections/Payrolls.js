"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var Payrolls = {
    slug: 'payrolls',
    admin: {
        group: 'HR',
        useAsTitle: 'period',
    },
    fields: [
        {
            name: 'period',
            type: 'text',
            required: true,
            admin: {
                placeholder: 'YYYY-MM',
                description: 'e.g., 2025-11',
            },
        },
        {
            name: 'staff',
            type: 'relationship',
            relationTo: 'users',
            required: true,
        },
        {
            name: 'baseSalary',
            type: 'number',
            required: true,
            defaultValue: 0,
        },
        {
            name: 'hourlyRate',
            type: 'number',
            defaultValue: 0,
            admin: {
                description: 'Hourly rate for part-time staff',
            },
        },
        {
            name: 'totalHours',
            type: 'number',
            defaultValue: 0,
            admin: {
                readOnly: true,
                description: 'Total hours worked from Attendance',
            },
        },
        {
            name: 'commissionAmount',
            type: 'number',
            defaultValue: 0,
        },
        {
            name: 'tipsAmount',
            type: 'number',
            defaultValue: 0,
        },
        {
            name: 'deductions',
            type: 'array',
            fields: [
                {
                    name: 'reason',
                    type: 'text',
                },
                {
                    name: 'amount',
                    type: 'number',
                },
            ],
        },
        {
            name: 'bonus',
            type: 'number',
            defaultValue: 0,
        },
        {
            name: 'totalSalary',
            type: 'number',
            label: 'Net Salary',
            admin: {
                readOnly: true,
            },
            hooks: {
                beforeChange: [
                    function (_a) {
                        var siblingData = _a.siblingData;
                        var base = siblingData.baseSalary || 0;
                        var comm = siblingData.commissionAmount || 0;
                        var tips = siblingData.tipsAmount || 0;
                        var bonus = siblingData.bonus || 0;
                        var deductions = Array.isArray(siblingData.deductions)
                            ? siblingData.deductions.reduce(function (acc, curr) { return acc + (curr.amount || 0); }, 0)
                            : 0;
                        return base + comm + tips + bonus - deductions;
                    }
                ]
            }
        },
        {
            name: 'status',
            type: 'select',
            options: [
                { label: 'Draft', value: 'draft' },
                { label: 'Approved', value: 'approved' },
                { label: 'Paid', value: 'paid' },
            ],
            defaultValue: 'draft',
        },
    ],
};
exports.default = Payrolls;
