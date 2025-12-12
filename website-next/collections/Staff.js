"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var Staff = {
    slug: 'staff',
    labels: {
        singular: 'Staff',
        plural: 'Staff',
    },
    admin: {
        useAsTitle: 'name',
        group: 'Operations',
        defaultColumns: ['name', 'roles', 'email'],
    },
    access: {
        read: function () { return true; },
        create: function (args) { return __awaiter(void 0, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, (0, access_1.isAdmin)(args)];
                case 1:
                    _a = (_b.sent());
                    if (_a) return [3 /*break*/, 3];
                    return [4 /*yield*/, (0, access_1.isBranchManager)(args)];
                case 2:
                    _a = (_b.sent());
                    _b.label = 3;
                case 3: return [2 /*return*/, _a];
            }
        }); }); },
        update: function (args) { return __awaiter(void 0, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, (0, access_1.isAdmin)(args)];
                case 1:
                    _a = (_b.sent());
                    if (_a) return [3 /*break*/, 3];
                    return [4 /*yield*/, (0, access_1.isBranchManager)(args)];
                case 2:
                    _a = (_b.sent());
                    _b.label = 3;
                case 3: return [2 /*return*/, _a];
            }
        }); }); },
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'name',
            type: 'text',
            required: true,
            localized: true,
        },
        {
            name: 'title',
            type: 'text',
            localized: true,
            admin: {
                description: 'Public job title (e.g. Founder & CEO, Senior Therapist)',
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
            name: 'department',
            type: 'select',
            options: [
                { label: 'General', value: 'general' },
                { label: 'Sales', value: 'sales' },
                { label: 'Support', value: 'support' },
                { label: 'Technical', value: 'technical' },
                { label: 'Management', value: 'management' },
            ],
            admin: {
                position: 'sidebar',
                description: 'Department this staff member belongs to',
            },
        },
        {
            name: 'group',
            type: 'select',
            options: [
                { label: 'Founder', value: 'founder' },
                { label: 'Board of Directors (BOD)', value: 'bod' },
                { label: 'Staff', value: 'staff' },
            ],
            defaultValue: 'staff',
            admin: {
                position: 'sidebar',
                description: 'Group for website display (Team Block)',
            },
        },
        {
            name: 'isHighlight',
            type: 'checkbox',
            label: 'Highlight Staff Member',
            defaultValue: false,
            admin: {
                position: 'sidebar',
                description: 'Highlight this member in lists',
            },
        },
        {
            name: 'bio',
            type: 'richText',
            localized: true,
        },
        {
            name: 'experience',
            type: 'text',
            localized: true,
        },
        {
            name: 'education',
            type: 'text',
            localized: true,
        },
        {
            name: 'languages',
            type: 'array',
            fields: [
                {
                    name: 'language',
                    type: 'text',
                    localized: true,
                },
            ],
        },
        {
            name: 'certifications',
            type: 'array',
            fields: [
                {
                    name: 'certification',
                    type: 'text',
                    localized: true,
                },
            ],
        },
        {
            name: 'achievements',
            type: 'array',
            fields: [
                {
                    name: 'achievement',
                    type: 'text',
                    localized: true,
                },
            ],
        },
        {
            name: 'image',
            type: 'upload',
            relationTo: 'media',
        },
        {
            name: 'imageUrl',
            type: 'text',
        },
        // Support Center Fields
        {
            name: 'chatStatus',
            type: 'select',
            options: [
                { label: 'Online', value: 'online' },
                { label: 'Away', value: 'away' },
                { label: 'Offline', value: 'offline' }
            ],
            defaultValue: 'offline',
            admin: {
                position: 'sidebar',
                description: 'Current availability for chat support'
            }
        },
        {
            name: 'activeChats',
            type: 'number',
            defaultValue: 0,
            admin: {
                position: 'sidebar',
                readOnly: true,
                description: 'Number of currently assigned active chats'
            }
        },
        {
            name: 'commissionConfig',
            type: 'group',
            label: 'Commission Configuration',
            admin: {
                description: 'Configure commission rates for this staff member',
            },
            fields: [
                {
                    name: 'grade',
                    type: 'select',
                    options: [
                        { label: 'Junior', value: 'junior' },
                        { label: 'Senior', value: 'senior' },
                        { label: 'Master', value: 'master' },
                        { label: 'Director', value: 'director' },
                    ],
                    label: 'Staff Grade',
                    admin: {
                        description: 'Used for calculating grade-based commissions',
                    }
                },
                {
                    name: 'serviceRate',
                    type: 'number',
                    min: 0,
                    max: 100,
                    label: 'Service Commission Rate (%)',
                    defaultValue: 10,
                },
                {
                    name: 'productRate',
                    type: 'number',
                    min: 0,
                    max: 100,
                    label: 'Product Commission Rate (%)',
                    defaultValue: 5,
                },
                {
                    name: 'useGradeRate',
                    type: 'checkbox',
                    label: 'Use Grade-based Rate',
                    defaultValue: false,
                    admin: {
                        description: 'If checked, system will use rates defined by staff grade instead of custom rates above',
                    }
                },
            ]
        },
        {
            name: 'payrollConfig',
            type: 'group',
            label: 'Payroll Configuration',
            admin: {
                description: 'Salary and banking information',
            },
            fields: [
                {
                    name: 'baseSalary',
                    type: 'number',
                    label: 'Base Monthly Salary',
                    min: 0,
                },
                {
                    name: 'hourlyRate',
                    type: 'number',
                    label: 'Hourly Rate (for Part-time)',
                    min: 0,
                },
                {
                    name: 'bankInfo',
                    type: 'group',
                    label: 'Bank Details',
                    fields: [
                        { name: 'bankName', type: 'text', label: 'Bank Name' },
                        { name: 'accountNumber', type: 'text', label: 'Account Number' },
                        { name: 'accountHolder', type: 'text', label: 'Account Holder Name' },
                    ]
                }
            ]
        },
        {
            name: 'specialties',
            type: 'array',
            fields: [
                {
                    name: 'specialty',
                    type: 'text',
                    localized: true,
                },
            ],
        },
        {
            name: 'allowedCategories',
            type: 'relationship',
            relationTo: 'categories',
            hasMany: true,
            label: 'Allowed Categories',
            admin: {
                description: 'Categories this staff member is qualified to perform',
            },
        },
        {
            name: 'allowedServices',
            type: 'relationship',
            relationTo: 'services',
            hasMany: true,
            label: 'Allowed Services',
            admin: {
                description: 'Specific services this staff member is qualified to perform',
            },
        },
        {
            name: 'location',
            type: 'relationship',
            relationTo: 'locations',
            hasMany: false,
            admin: {
                position: 'sidebar',
                description: 'Primary location where this staff member works',
            },
        },
        {
            name: 'email',
            type: 'email',
        },
        {
            name: 'phone',
            type: 'text',
            label: 'Phone Number',
        },
        {
            name: 'bankInfo',
            type: 'group',
            label: 'Bank Details (Private)',
            admin: {
                position: 'sidebar',
                description: 'Banking information for payroll',
            },
            fields: [
                { name: 'bankName', type: 'text', label: 'Bank Name' },
                { name: 'accountName', type: 'text', label: 'Account Name' },
                { name: 'accountNumber', type: 'text', label: 'Account Number' },
                { name: 'branchCode', type: 'text', label: 'Branch/Swift Code' },
            ]
        },
        {
            name: 'socialLinks',
            type: 'group',
            fields: [
                { name: 'instagram', type: 'text' },
                { name: 'facebook', type: 'text' },
                { name: 'linkedin', type: 'text' },
            ],
        },
        {
            name: 'order',
            type: 'number',
            admin: {
                description: 'Order of appearance on the Team page',
            },
        },
    ],
};
exports.default = Staff;
