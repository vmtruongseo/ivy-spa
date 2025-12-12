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
var TreatmentCourses = {
    slug: 'treatment-courses',
    labels: {
        singular: 'Treatment Course',
        plural: 'Treatment Courses',
    },
    admin: {
        useAsTitle: 'title',
        group: 'EMR', // Changed group
        defaultColumns: ['title', 'customer', 'status', 'progress'],
    },
    versions: {
        drafts: false, // Không cần bản nháp, nhưng cần lưu lịch sử thay đổi
        maxPerDoc: 50, // Lưu 50 phiên bản gần nhất
    },
    access: {
        read: access_1.canReadMedicalRecords,
        create: function (_a) {
            var user = _a.req.user;
            if (!user)
                return false;
            var roles = user.roles || [];
            return roles.some(function (r) { return ['super-admin', 'admin', 'branch-manager', 'staff', 'doctor', 'nurse'].includes(r); });
        },
        update: function (_a) {
            var user = _a.req.user;
            if (!user)
                return false;
            var roles = user.roles || [];
            return roles.some(function (r) { return ['super-admin', 'admin', 'branch-manager', 'staff', 'doctor', 'nurse'].includes(r); });
        },
        delete: access_1.isAdmin,
    },
    endpoints: [
        {
            path: '/:id/redeem',
            method: 'post',
            handler: function (req) { return __awaiter(void 0, void 0, void 0, function () {
                var id, payload, user, itemId_1, body, e_1, course, policy, isUnlimited, updatedItems, itemRemaining, itemName, itemIndex, newCompleted, allFinished, error_1;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            id = req.routeParams.id;
                            payload = req.payload, user = req.user;
                            if (!user)
                                return [2 /*return*/, Response.json({ error: 'Unauthorized' }, { status: 401 })];
                            _a.label = 1;
                        case 1:
                            _a.trys.push([1, 9, , 10]);
                            _a.label = 2;
                        case 2:
                            _a.trys.push([2, 4, , 5]);
                            return [4 /*yield*/, req.json()];
                        case 3:
                            body = _a.sent();
                            itemId_1 = body.itemId;
                            return [3 /*break*/, 5];
                        case 4:
                            e_1 = _a.sent();
                            return [3 /*break*/, 5];
                        case 5: return [4 /*yield*/, payload.findByID({
                                collection: 'treatment-courses',
                                id: id,
                            })];
                        case 6:
                            course = _a.sent();
                            if (!course)
                                return [2 /*return*/, Response.json({ error: 'Course not found' }, { status: 404 })];
                            if (course.status !== 'active')
                                return [2 /*return*/, Response.json({ error: 'Course is not active' }, { status: 400 })];
                            policy = course.policy;
                            isUnlimited = policy === 'unlimited';
                            updatedItems = course.items || [];
                            itemRemaining = 0;
                            itemName = 'Session';
                            if (itemId_1 && updatedItems.length > 0) {
                                itemIndex = updatedItems.findIndex(function (i) { return (typeof i.item === 'object' ? i.item.id : i.item) === itemId_1; });
                                if (itemIndex === -1)
                                    return [2 /*return*/, Response.json({ error: 'Item not found in package' }, { status: 404 })];
                                if (!isUnlimited && updatedItems[itemIndex].remaining <= 0) {
                                    return [2 /*return*/, Response.json({ error: 'No sessions remaining for this item' }, { status: 400 })];
                                }
                                if (!isUnlimited) {
                                    updatedItems[itemIndex].remaining -= 1;
                                    itemRemaining = updatedItems[itemIndex].remaining;
                                }
                                else {
                                    itemRemaining = 9999;
                                }
                                itemName = typeof updatedItems[itemIndex].item === 'object' ? updatedItems[itemIndex].item.name : 'Item';
                            }
                            else {
                                // Fallback to legacy logic
                                if (!isUnlimited && (course.completedSessions || 0) >= (course.totalSessions || 0)) {
                                    return [2 /*return*/, Response.json({ error: 'No sessions remaining' }, { status: 400 })];
                                }
                                itemRemaining = isUnlimited ? 9999 : ((course.totalSessions || 0) - (course.completedSessions || 0) - 1);
                            }
                            newCompleted = (course.completedSessions || 0) + 1;
                            allFinished = false;
                            if (!isUnlimited) {
                                if (updatedItems.length > 0) {
                                    allFinished = updatedItems.every(function (i) { return i.remaining <= 0; });
                                }
                                else {
                                    allFinished = newCompleted >= (course.totalSessions || 0);
                                }
                            }
                            return [4 /*yield*/, payload.update({
                                    collection: 'treatment-courses',
                                    id: id,
                                    data: {
                                        completedSessions: newCompleted,
                                        items: updatedItems,
                                        status: allFinished ? 'completed' : 'active',
                                    },
                                })];
                        case 7:
                            _a.sent();
                            // Create Treatment Record (History)
                            return [4 /*yield*/, payload.create({
                                    collection: 'treatment-records',
                                    data: {
                                        customer: typeof course.customer === 'object' ? course.customer.id : course.customer,
                                        staff: user.id,
                                        date: new Date().toISOString(),
                                        notes: "Redeemed ".concat(itemName, ". Total used: ").concat(newCompleted, ". Remaining: ").concat(itemRemaining),
                                        status: 'completed',
                                        diagnosis: 'Routine Session',
                                        treatment: 'Standard Protocol',
                                    },
                                })];
                        case 8:
                            // Create Treatment Record (History)
                            _a.sent();
                            return [2 /*return*/, Response.json({ success: true, remaining: itemRemaining })];
                        case 9:
                            error_1 = _a.sent();
                            console.error(error_1);
                            return [2 /*return*/, Response.json({ error: 'Internal Server Error' }, { status: 500 })];
                        case 10: return [2 /*return*/];
                    }
                });
            }); },
        },
    ],
    fields: [
        {
            name: 'title',
            type: 'text',
            required: true,
            label: 'Course Title', // e.g., "Acne Treatment Plan - Q4 2025"
        },
        {
            name: 'customer',
            type: 'relationship',
            relationTo: 'customers',
            required: true,
            index: true,
        },
        {
            name: 'service',
            type: 'relationship',
            relationTo: ['services', 'packages'],
            label: 'Related Service/Package',
        },
        {
            name: 'order',
            type: 'relationship',
            relationTo: 'orders',
            label: 'Source Order',
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'classification',
            type: 'select',
            options: [
                { label: 'Wellness', value: 'wellness' },
                { label: 'Clinical', value: 'clinical' },
            ],
            defaultValue: 'clinical',
            required: true,
            admin: {
                description: 'Determines if this is a Medical Record or just a Prepaid Package.',
            },
        },
        {
            name: 'policy',
            type: 'select',
            options: [
                { label: 'Fixed Sessions', value: 'fixed' },
                { label: 'Unlimited / Outcome Based', value: 'unlimited' },
            ],
            defaultValue: 'fixed',
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'isOutcomeBased',
            type: 'checkbox',
            label: 'Is Outcome Based?',
            defaultValue: false,
            admin: {
                position: 'sidebar',
                description: 'If true, payout is held until status is completed.',
            },
        },
        {
            name: 'payoutStatus',
            type: 'select',
            options: [
                { label: 'Held', value: 'held' },
                { label: 'Released', value: 'released' },
            ],
            defaultValue: 'released', // Default to released for normal packages
            admin: {
                position: 'sidebar',
                description: 'Controls commission release.',
            },
        },
        {
            name: 'outcomeGoal',
            type: 'text',
            label: 'Outcome Goal (for Unlimited Packages)',
            admin: {
                condition: function (data, siblingData) { return (siblingData === null || siblingData === void 0 ? void 0 : siblingData.policy) === 'unlimited'; },
                description: 'e.g., "Clear Skin", "Hair Free"',
            },
        },
        {
            name: 'status',
            type: 'select',
            options: [
                { label: 'Planned', value: 'planned' },
                { label: 'Active', value: 'active' },
                { label: 'Completed', value: 'completed' },
                { label: 'Cancelled', value: 'cancelled' },
                { label: 'On Hold', value: 'on-hold' },
            ],
            defaultValue: 'planned',
            required: true,
        },
        {
            name: 'startDate',
            type: 'date',
            required: true,
        },
        {
            name: 'endDate',
            type: 'date',
            label: 'Expected End Date',
        },
        {
            name: 'package',
            type: 'relationship',
            relationTo: 'packages',
            label: 'Source Package',
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'items',
            type: 'array',
            label: 'Package Items',
            fields: [
                {
                    name: 'item',
                    type: 'relationship',
                    relationTo: ['services', 'products'],
                    required: true,
                },
                {
                    name: 'total',
                    type: 'number',
                    required: true,
                    min: 1,
                },
                {
                    name: 'remaining',
                    type: 'number',
                    required: true,
                    min: 0,
                },
            ],
        },
        {
            type: 'row',
            fields: [
                {
                    name: 'totalSessions',
                    type: 'number',
                    required: true,
                    min: 1,
                    defaultValue: 1,
                },
                {
                    name: 'completedSessions',
                    type: 'number',
                    defaultValue: 0,
                    min: 0,
                },
            ],
        },
        {
            name: 'frequency',
            type: 'text',
            label: 'Frequency (e.g., Every 2 weeks)',
        },
        {
            name: 'notes',
            type: 'textarea',
        },
    ],
};
exports.default = TreatmentCourses;
