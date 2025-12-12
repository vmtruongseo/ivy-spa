"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var ClinicalSettings = {
    slug: 'clinical-settings',
    label: 'Clinical & EMR Settings',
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
            name: 'emrCompliance',
            type: 'group',
            label: 'EMR Compliance Controls',
            fields: [
                {
                    name: 'enableRecordLocking',
                    type: 'checkbox',
                    label: 'Enable Clinical Record Locking',
                    defaultValue: true,
                    admin: {
                        description: 'If enabled, clinical notes cannot be edited by staff after a set period.',
                    },
                },
                {
                    name: 'lockAfterHours',
                    type: 'number',
                    label: 'Lock After (Hours)',
                    defaultValue: 24,
                    min: 1,
                    admin: {
                        description: 'Number of hours after creation when the record becomes read-only for staff.',
                        condition: function (data) { var _a; return Boolean((_a = data === null || data === void 0 ? void 0 : data.emrCompliance) === null || _a === void 0 ? void 0 : _a.enableRecordLocking); },
                    },
                },
                {
                    name: 'enableTherapistSignature',
                    type: 'checkbox',
                    label: 'Require Therapist Signature',
                    defaultValue: false,
                    admin: {
                        description: 'If enabled, therapists must explicitly "Sign" a record to finalize it.',
                    },
                },
            ],
        },
    ],
};
exports.default = ClinicalSettings;
