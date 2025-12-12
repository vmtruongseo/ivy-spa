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
var PerformanceReviews = {
    slug: 'performance-reviews',
    admin: {
        useAsTitle: 'id',
        group: 'HR',
        defaultColumns: ['staff', 'reviewer', 'period', 'overallScore'],
    },
    access: {
        read: function (_a) {
            var _b, _c;
            var user = _a.req.user;
            if (!user)
                return false;
            if (((_b = user.roles) === null || _b === void 0 ? void 0 : _b.includes('admin')) || ((_c = user.roles) === null || _c === void 0 ? void 0 : _c.includes('branch-manager')))
                return true;
            // Staff can read their own reviews
            return {
                staff: {
                    equals: user.id,
                },
            };
        },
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
            name: 'staff',
            type: 'relationship',
            relationTo: 'users',
            required: true,
            label: 'Staff Member',
            filterOptions: {
                roles: {
                    in: ['staff', 'doctor', 'nurse', 'receptionist'],
                },
            },
        },
        {
            name: 'reviewer',
            type: 'relationship',
            relationTo: 'users',
            required: true,
            label: 'Reviewer',
            defaultValue: function (_a) {
                var user = _a.user;
                return user === null || user === void 0 ? void 0 : user.id;
            },
        },
        {
            name: 'period',
            type: 'text',
            required: true,
            label: 'Review Period',
            admin: {
                placeholder: 'e.g., Q4 2025, November 2025',
            },
        },
        {
            name: 'reviewDate',
            type: 'date',
            required: true,
            defaultValue: function () { return new Date().toISOString(); },
        },
        {
            name: 'metrics',
            type: 'group',
            label: 'Performance Metrics',
            fields: [
                {
                    name: 'technicalSkill',
                    type: 'number',
                    min: 1,
                    max: 5,
                    label: 'Technical Skill (1-5)',
                    required: true,
                },
                {
                    name: 'customerService',
                    type: 'number',
                    min: 1,
                    max: 5,
                    label: 'Customer Service (1-5)',
                    required: true,
                },
                {
                    name: 'punctuality',
                    type: 'number',
                    min: 1,
                    max: 5,
                    label: 'Punctuality & Attendance (1-5)',
                    required: true,
                },
                {
                    name: 'teamwork',
                    type: 'number',
                    min: 1,
                    max: 5,
                    label: 'Teamwork (1-5)',
                    required: true,
                },
                {
                    name: 'salesPerformance',
                    type: 'number',
                    min: 1,
                    max: 5,
                    label: 'Sales Performance (1-5)',
                    required: true,
                },
            ],
        },
        {
            name: 'kpiData',
            type: 'group',
            label: 'Quantitative Data (Auto-filled if available)',
            fields: [
                {
                    name: 'revenueGenerated',
                    type: 'number',
                    label: 'Revenue Generated',
                },
                {
                    name: 'bookingsCompleted',
                    type: 'number',
                    label: 'Bookings Completed',
                },
                {
                    name: 'averageRating',
                    type: 'number',
                    label: 'Average Customer Rating',
                },
            ],
        },
        {
            name: 'overallScore',
            type: 'number',
            label: 'Overall Score (Calculated)',
            admin: {
                readOnly: true,
            },
            hooks: {
                beforeChange: [
                    function (_a) {
                        var data = _a.data;
                        if (data === null || data === void 0 ? void 0 : data.metrics) {
                            var _b = data.metrics, technicalSkill = _b.technicalSkill, customerService = _b.customerService, punctuality = _b.punctuality, teamwork = _b.teamwork, salesPerformance = _b.salesPerformance;
                            var sum = (technicalSkill || 0) + (customerService || 0) + (punctuality || 0) + (teamwork || 0) + (salesPerformance || 0);
                            return sum / 5;
                        }
                        return data === null || data === void 0 ? void 0 : data.overallScore;
                    },
                ],
            },
        },
        {
            name: 'strengths',
            type: 'textarea',
            label: 'Key Strengths',
        },
        {
            name: 'improvements',
            type: 'textarea',
            label: 'Areas for Improvement',
        },
        {
            name: 'goals',
            type: 'textarea',
            label: 'Goals for Next Period',
        },
        {
            name: 'status',
            type: 'select',
            options: [
                { label: 'Draft', value: 'draft' },
                { label: 'Finalized', value: 'finalized' },
                { label: 'Acknowledged by Staff', value: 'acknowledged' },
            ],
            defaultValue: 'draft',
        },
    ],
};
exports.default = PerformanceReviews;
