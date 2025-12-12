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
var date_fns_1 = require("date-fns");
var LeaveRequests = {
    slug: 'leave-requests',
    admin: {
        group: 'Service Ops',
        useAsTitle: 'reason',
        defaultColumns: ['staff', 'type', 'startDate', 'endDate', 'status'],
    },
    hooks: {
        afterChange: [
            function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
                var start, end, days, _i, days_1, day, dateStr, existing, error_1;
                var doc = _b.doc, previousDoc = _b.previousDoc, operation = _b.operation, req = _b.req;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            if (!(operation === 'update' && doc.status === 'approved' && previousDoc.status !== 'approved')) return [3 /*break*/, 8];
                            _c.label = 1;
                        case 1:
                            _c.trys.push([1, 7, , 8]);
                            start = new Date(doc.startDate);
                            end = new Date(doc.endDate);
                            days = (0, date_fns_1.eachDayOfInterval)({ start: start, end: end });
                            _i = 0, days_1 = days;
                            _c.label = 2;
                        case 2:
                            if (!(_i < days_1.length)) return [3 /*break*/, 6];
                            day = days_1[_i];
                            dateStr = (0, date_fns_1.format)(day, 'yyyy-MM-dd');
                            return [4 /*yield*/, req.payload.find({
                                    collection: 'attendance',
                                    where: {
                                        and: [
                                            { staff: { equals: doc.staff } },
                                            { date: { equals: dateStr } },
                                        ],
                                    },
                                })];
                        case 3:
                            existing = _c.sent();
                            if (!(existing.totalDocs === 0)) return [3 /*break*/, 5];
                            return [4 /*yield*/, req.payload.create({
                                    collection: 'attendance',
                                    data: {
                                        staff: doc.staff,
                                        date: dateStr,
                                        status: 'leave',
                                        notes: "Leave Request: ".concat(doc.type, " - ").concat(doc.reason),
                                        checkInTime: new Date(day.setHours(9, 0, 0)).toISOString(), // Dummy time
                                        checkOutTime: new Date(day.setHours(17, 0, 0)).toISOString(), // Dummy time
                                    },
                                })];
                        case 4:
                            _c.sent();
                            _c.label = 5;
                        case 5:
                            _i++;
                            return [3 /*break*/, 2];
                        case 6: return [3 /*break*/, 8];
                        case 7:
                            error_1 = _c.sent();
                            req.payload.logger.error("Failed to auto-create attendance for leave request ".concat(doc.id, ": ").concat(error_1));
                            return [3 /*break*/, 8];
                        case 8: return [2 /*return*/];
                    }
                });
            }); },
        ],
    },
    access: {
        read: access_1.isSelfOrAdmin,
        create: access_1.isSelfOrAdmin,
        update: access_1.isSelfOrAdmin, // Staff can update draft, Managers can update status
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'staff',
            type: 'relationship',
            relationTo: 'users',
            required: true,
            defaultValue: function (_a) {
                var user = _a.user;
                return user === null || user === void 0 ? void 0 : user.id;
            },
        },
        {
            name: 'type',
            type: 'select',
            required: true,
            options: [
                { label: 'Annual Leave', value: 'annual' },
                { label: 'Sick Leave', value: 'sick' },
                { label: 'Unpaid Leave', value: 'unpaid' },
                { label: 'Maternity/Paternity', value: 'parental' },
                { label: 'Other', value: 'other' },
            ],
        },
        {
            name: 'startDate',
            type: 'date',
            required: true,
        },
        {
            name: 'endDate',
            type: 'date',
            required: true,
        },
        {
            name: 'reason',
            type: 'textarea',
            required: true,
        },
        {
            name: 'status',
            type: 'select',
            defaultValue: 'pending',
            options: [
                { label: 'Pending', value: 'pending' },
                { label: 'Approved', value: 'approved' },
                { label: 'Rejected', value: 'rejected' },
                { label: 'Cancelled', value: 'cancelled' },
            ],
            access: {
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
            },
        },
        {
            name: 'approver',
            type: 'relationship',
            relationTo: 'users',
            access: {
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
            },
        },
        {
            name: 'rejectionReason',
            type: 'text',
            admin: {
                condition: function (_, siblingData) { return (siblingData === null || siblingData === void 0 ? void 0 : siblingData.status) === 'rejected'; },
            },
        },
    ],
};
exports.default = LeaveRequests;
