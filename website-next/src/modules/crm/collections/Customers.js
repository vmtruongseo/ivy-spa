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
var CustomerProfile360FieldProxy_1 = require("../../../components/admin/CustomerProfile360/CustomerProfile360FieldProxy");
var merge_customers_1 = require("../endpoints/merge-customers");
var find_duplicates_1 = require("../endpoints/find-duplicates");
var Customers = {
    slug: 'customers',
    labels: {
        singular: 'Customer',
        plural: 'Customers',
    },
    admin: {
        useAsTitle: 'fullName',
        group: 'CRM',
        defaultColumns: ['fullName', 'phone', 'email', 'loyaltyPoints'],
    },
    access: {
        read: access_1.isSelfCustomer,
        create: function () { return true; }, // Allow public creation for booking flow
        update: function (_a) {
            var user = _a.req.user;
            if (!user)
                return false;
            var roles = user.roles || [];
            return roles.some(function (r) { return ['super-admin', 'admin', 'branch-manager', 'staff', 'doctor', 'nurse', 'receptionist'].includes(r); });
        },
        delete: access_1.isAdmin,
    },
    endpoints: [
        {
            path: '/merge',
            method: 'post',
            handler: merge_customers_1.mergeCustomersHandler,
        },
        {
            path: '/duplicates',
            method: 'get',
            handler: find_duplicates_1.findDuplicatesHandler,
        },
    ],
    indexes: [
        {
            fields: ['email'],
        },
        {
            fields: ['fullName', 'phone'],
        },
    ],
    fields: [
        {
            name: 'profile360',
            type: 'ui',
            admin: {
                position: 'sidebar',
                components: {
                    Field: CustomerProfile360FieldProxy_1.default,
                },
            },
        },
        {
            name: 'fullName',
            type: 'text',
            required: true,
        },
        {
            name: 'phone',
            type: 'text',
            required: true,
            unique: true,
        },
        {
            name: 'email',
            type: 'email',
        },
        {
            name: 'dob',
            type: 'date',
            label: 'Date of Birth',
        },
        {
            name: 'gender',
            type: 'select',
            options: [
                { label: 'Female', value: 'female' },
                { label: 'Male', value: 'male' },
                { label: 'Other', value: 'other' },
            ],
        },
        {
            name: 'avatar',
            type: 'upload',
            relationTo: 'media',
        },
        {
            name: 'address',
            type: 'textarea',
        },
        {
            name: 'loyaltyPoints',
            type: 'number',
            defaultValue: 0,
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'user',
            type: 'relationship',
            relationTo: 'users',
            label: 'Linked User Account',
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'notes',
            type: 'textarea',
        },
        {
            name: 'medicalHistory',
            type: 'group',
            label: 'Medical History (Sensitive)',
            access: {
                read: function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
                    var config, e_1, user;
                    var _c;
                    var req = _b.req;
                    return __generator(this, function (_d) {
                        switch (_d.label) {
                            case 0:
                                _d.trys.push([0, 2, , 3]);
                                return [4 /*yield*/, req.payload.findGlobal({ slug: 'module-config' })];
                            case 1:
                                config = _d.sent();
                                if (!config.enableEmr)
                                    return [2 /*return*/, false];
                                return [3 /*break*/, 3];
                            case 2:
                                e_1 = _d.sent();
                                return [2 /*return*/, false];
                            case 3:
                                user = req.user;
                                if (!user)
                                    return [2 /*return*/, false];
                                // Added doctor/nurse to allowed roles
                                if ((_c = user.roles) === null || _c === void 0 ? void 0 : _c.some(function (r) {
                                    var slug = typeof r === 'string' ? r : r.slug;
                                    return ['super-admin', 'admin', 'manager', 'branch-manager', 'staff', 'doctor', 'nurse'].includes(slug);
                                }))
                                    return [2 /*return*/, true];
                                return [2 /*return*/, false];
                        }
                    });
                }); },
                update: function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
                    var config, e_2, user;
                    var _c;
                    var req = _b.req;
                    return __generator(this, function (_d) {
                        switch (_d.label) {
                            case 0:
                                _d.trys.push([0, 2, , 3]);
                                return [4 /*yield*/, req.payload.findGlobal({ slug: 'module-config' })];
                            case 1:
                                config = _d.sent();
                                if (!config.enableEmr)
                                    return [2 /*return*/, false];
                                return [3 /*break*/, 3];
                            case 2:
                                e_2 = _d.sent();
                                return [2 /*return*/, false];
                            case 3:
                                user = req.user;
                                if (!user)
                                    return [2 /*return*/, false];
                                // Added doctor/nurse to allowed roles
                                if ((_c = user.roles) === null || _c === void 0 ? void 0 : _c.some(function (r) {
                                    var slug = typeof r === 'string' ? r : r.slug;
                                    return ['super-admin', 'admin', 'manager', 'branch-manager', 'staff', 'doctor', 'nurse'].includes(slug);
                                }))
                                    return [2 /*return*/, true];
                                return [2 /*return*/, false];
                        }
                    });
                }); },
            },
            fields: [
                {
                    name: 'allergies',
                    type: 'textarea',
                    label: 'Allergies',
                },
                {
                    name: 'medications',
                    type: 'textarea',
                    label: 'Current Medications',
                },
                {
                    name: 'conditions',
                    type: 'textarea',
                    label: 'Chronic Conditions / Medical Issues',
                },
                {
                    name: 'surgeries',
                    type: 'textarea',
                    label: 'Past Surgeries / Procedures',
                },
                {
                    name: 'skincareRoutine',
                    type: 'textarea',
                    label: 'Current Skincare Routine',
                },
                {
                    name: 'lifestyle',
                    type: 'textarea',
                    label: 'Lifestyle (Diet, Water, Sleep, Stress)',
                },
                {
                    name: 'contraindications',
                    type: 'select',
                    hasMany: true,
                    options: [
                        { label: 'Pregnancy', value: 'pregnancy' },
                        { label: 'Breastfeeding', value: 'breastfeeding' },
                        { label: 'Pacemaker', value: 'pacemaker' },
                        { label: 'Metal Implants', value: 'metal_implants' },
                        { label: 'Keloid Scarring', value: 'keloid_scarring' },
                        { label: 'Accutane (Last 6 months)', value: 'accutane' },
                        { label: 'Retin-A/Retinol (Last 7 days)', value: 'retin_a' },
                        { label: 'Recent Surgery', value: 'recent_surgery' },
                    ]
                },
                {
                    name: 'skinType',
                    type: 'select',
                    label: 'Fitzpatrick Skin Type',
                    options: [
                        { label: 'Type I (Pale white; always burns, never tans)', value: 'I' },
                        { label: 'Type II (White; usually burns, tans with difficulty)', value: 'II' },
                        { label: 'Type III (White; sometimes mild burn, tans average)', value: 'III' },
                        { label: 'Type IV (Moderate brown; rarely burns, tans with ease)', value: 'IV' },
                        { label: 'Type V (Dark brown; very rarely burns, tans very easily)', value: 'V' },
                        { label: 'Type VI (Deeply pigmented dark brown to black; never burns, tans very easily)', value: 'VI' },
                    ]
                },
                {
                    name: 'notes',
                    type: 'textarea',
                    label: 'Additional Medical Notes',
                }
            ]
        }
    ],
};
exports.default = Customers;
