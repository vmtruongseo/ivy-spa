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
var payload_1 = require("payload");
var access_1 = require("@/lib/access");
var checkContraindications_1 = require("@/src/modules/service-ops/hooks/checkContraindications");
var TreatmentRecords = {
    slug: 'treatment-records',
    labels: {
        singular: 'Treatment Record',
        plural: 'Treatment Records',
    },
    admin: {
        useAsTitle: 'id',
        group: 'EMR', // Changed group
        defaultColumns: ['booking', 'customerName', 'staff', 'createdAt', 'isLocked'],
    },
    versions: {
        drafts: false,
        maxPerDoc: 50, // Quan trọng: Lưu lịch sử sửa đổi ghi chú lâm sàng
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
    hooks: {
        beforeChange: [
            checkContraindications_1.checkContraindications,
            function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
                var customerId, customer, mh, snapshot, error_1, user, settings, isLockingEnabled, lockHours, createdAt, now, diffInHours, error_2;
                var _c, _d, _e;
                var data = _b.data, req = _b.req, operation = _b.operation, originalDoc = _b.originalDoc;
                return __generator(this, function (_f) {
                    switch (_f.label) {
                        case 0:
                            if (!(operation === 'create' && data.customer)) return [3 /*break*/, 4];
                            _f.label = 1;
                        case 1:
                            _f.trys.push([1, 3, , 4]);
                            customerId = typeof data.customer === 'object' ? data.customer.id : data.customer;
                            return [4 /*yield*/, req.payload.findByID({
                                    collection: 'customers',
                                    id: customerId,
                                })];
                        case 2:
                            customer = _f.sent();
                            if (customer && customer.medicalHistory) {
                                mh = customer.medicalHistory;
                                snapshot = [
                                    mh.allergies ? "Allergies: ".concat(mh.allergies) : null,
                                    mh.medications ? "Meds: ".concat(mh.medications) : null,
                                    mh.conditions ? "Conditions: ".concat(mh.conditions) : null,
                                    mh.contraindications ? "Contraindications: ".concat(Array.isArray(mh.contraindications) ? mh.contraindications.join(', ') : mh.contraindications) : null,
                                    mh.notes ? "Notes: ".concat(mh.notes) : null,
                                ].filter(Boolean).join('\n');
                                data.medicalHistorySnapshot = snapshot || 'No significant medical history recorded.';
                            }
                            return [3 /*break*/, 4];
                        case 3:
                            error_1 = _f.sent();
                            console.error('Error creating medical history snapshot:', error_1);
                            return [3 /*break*/, 4];
                        case 4:
                            if (!(operation === 'update')) return [3 /*break*/, 8];
                            user = req.user;
                            // Allow admins to bypass the lock
                            if ((_c = user === null || user === void 0 ? void 0 : user.roles) === null || _c === void 0 ? void 0 : _c.includes('admin')) {
                                return [2 /*return*/, data];
                            }
                            // Check if record is already locked via signature
                            if (originalDoc === null || originalDoc === void 0 ? void 0 : originalDoc.isLocked) {
                                throw new payload_1.APIError("\uD83D\uDD12 Record Locked: This clinical note has been signed and finalized. It cannot be edited.", 403);
                            }
                            _f.label = 5;
                        case 5:
                            _f.trys.push([5, 7, , 8]);
                            return [4 /*yield*/, req.payload.findGlobal({
                                    slug: 'clinical-settings',
                                })];
                        case 6:
                            settings = _f.sent();
                            isLockingEnabled = (_d = settings === null || settings === void 0 ? void 0 : settings.emrCompliance) === null || _d === void 0 ? void 0 : _d.enableRecordLocking;
                            lockHours = ((_e = settings === null || settings === void 0 ? void 0 : settings.emrCompliance) === null || _e === void 0 ? void 0 : _e.lockAfterHours) || 24;
                            if (!isLockingEnabled)
                                return [2 /*return*/, data];
                            // Check if record is older than lockHours
                            if (originalDoc === null || originalDoc === void 0 ? void 0 : originalDoc.createdAt) {
                                createdAt = new Date(originalDoc.createdAt);
                                now = new Date();
                                diffInHours = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
                                if (diffInHours > lockHours) {
                                    throw new payload_1.APIError("\uD83D\uDD12 Record Locked: This clinical note was created over ".concat(lockHours, " hours ago and is now read-only to ensure medical history integrity. Please contact a manager if you need to make a correction."), 403);
                                }
                            }
                            return [3 /*break*/, 8];
                        case 7:
                            error_2 = _f.sent();
                            // If error is APIError, rethrow it
                            if (error_2 instanceof payload_1.APIError)
                                throw error_2;
                            // Otherwise log and continue (fail safe)
                            console.error('Error checking clinical settings:', error_2);
                            return [3 /*break*/, 8];
                        case 8:
                            // Handle Signature Logic
                            if (data.signedByTherapist && !(originalDoc === null || originalDoc === void 0 ? void 0 : originalDoc.signedByTherapist)) {
                                data.signedAt = new Date().toISOString();
                                data.isLocked = true; // Lock the record upon signature
                            }
                            return [2 /*return*/, data];
                    }
                });
            }); },
        ],
    },
    fields: [
        {
            name: 'booking',
            type: 'relationship',
            relationTo: 'bookings',
            required: true,
            hasMany: false,
        },
        {
            name: 'treatmentCourse',
            type: 'relationship',
            relationTo: 'treatment-courses',
            label: 'Part of Treatment Course',
            index: true,
        },
        {
            name: 'customer',
            type: 'relationship',
            relationTo: 'customers',
            required: false, // Optional for now to support legacy/guest
            index: true,
        },
        {
            name: 'customerName', // Snapshot for history
            type: 'text',
        },
        {
            name: 'staff',
            type: 'relationship',
            relationTo: 'users',
            required: true,
        },
        {
            name: 'staffName', // Snapshot for history
            type: 'text',
        },
        {
            name: 'medicalHistorySnapshot',
            type: 'textarea',
            label: 'Medical History Snapshot',
        },
        {
            name: 'treatmentNotes',
            type: 'textarea',
            label: 'Treatment Notes',
        },
        {
            name: 'parameters',
            type: 'array',
            label: 'Device Parameters',
            fields: [
                {
                    name: 'device',
                    type: 'text',
                },
                {
                    name: 'settings',
                    type: 'text',
                },
                {
                    name: 'area',
                    type: 'text',
                },
            ],
        },
        {
            name: 'diagnosis',
            type: 'textarea',
            label: 'Clinical Diagnosis / Observations',
        },
        {
            name: 'treatmentDetails',
            type: 'richText',
            label: 'Treatment Performed (Dosage, Settings, etc.)',
        },
        {
            name: 'immediateReactions',
            type: 'textarea',
            label: 'Immediate Reactions (Redness, Swelling, etc.)',
        },
        {
            name: 'consumablesUsed',
            type: 'array',
            fields: [
                {
                    name: 'item',
                    type: 'relationship',
                    relationTo: 'products',
                },
                {
                    name: 'quantity',
                    type: 'number',
                },
            ],
        },
        {
            name: 'prescriptions',
            type: 'array',
            label: 'Home Care Prescriptions',
            fields: [
                {
                    name: 'product',
                    type: 'relationship',
                    relationTo: 'products',
                    required: true,
                },
                {
                    name: 'dosage',
                    type: 'text',
                    label: 'Dosage (e.g., Apply twice daily)',
                    required: true,
                },
                {
                    name: 'duration',
                    type: 'text',
                    label: 'Duration (e.g., 7 days)',
                },
                {
                    name: 'notes',
                    type: 'textarea',
                },
            ],
        },
        {
            name: 'images',
            type: 'array',
            label: 'Clinical Photos (Before/After)',
            fields: [
                {
                    name: 'image',
                    type: 'upload',
                    relationTo: 'media',
                },
                {
                    name: 'caption',
                    type: 'text',
                },
            ],
        },
        {
            type: 'row',
            fields: [
                {
                    name: 'signedByTherapist',
                    type: 'checkbox',
                    label: 'I certify this record is accurate (Sign & Lock)',
                    defaultValue: false,
                },
                {
                    name: 'signedAt',
                    type: 'date',
                    admin: {
                        readOnly: true,
                        condition: function (data) { return Boolean(data === null || data === void 0 ? void 0 : data.signedByTherapist); },
                    }
                },
                {
                    name: 'isLocked',
                    type: 'checkbox',
                    defaultValue: false,
                    admin: {
                        readOnly: true,
                        hidden: true, // Hide from UI, used for logic
                    }
                }
            ]
        }
    ],
};
exports.default = TreatmentRecords;
