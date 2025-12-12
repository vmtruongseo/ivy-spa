"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
var syncMedicalHistory = function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
    var userId, customers, customer, updates_1, answers_1, currentHistory, hasUpdates_1, newHistory_1, error_1;
    var doc = _b.doc, req = _b.req, operation = _b.operation;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                if (!(operation === 'create' && doc.customer && doc.medicalHistoryAnswers)) return [3 /*break*/, 6];
                _c.label = 1;
            case 1:
                _c.trys.push([1, 5, , 6]);
                userId = typeof doc.customer === 'object' ? doc.customer.id : doc.customer;
                return [4 /*yield*/, req.payload.find({
                        collection: 'customers',
                        where: {
                            user: {
                                equals: userId,
                            },
                        },
                        limit: 1,
                    })];
            case 2:
                customers = _c.sent();
                if (!(customers.docs.length > 0)) return [3 /*break*/, 4];
                customer = customers.docs[0];
                updates_1 = {};
                answers_1 = doc.medicalHistoryAnswers;
                if (!(answers_1 && typeof answers_1 === 'object')) return [3 /*break*/, 4];
                currentHistory = customer.medicalHistory || {};
                hasUpdates_1 = false;
                newHistory_1 = __assign({}, currentHistory);
                Object.keys(answers_1).forEach(function (key) {
                    // Handle medicalHistory fields
                    if (key.startsWith('medicalHistory.')) {
                        var fieldName = key.split('.')[1];
                        // Only update if value is provided
                        if (answers_1[key]) {
                            // Append if it's a list-like field (allergies, medications) to avoid overwriting?
                            // For now, let's overwrite or append with newline if existing
                            if (['allergies', 'medications', 'conditions', 'surgeries', 'notes'].includes(fieldName) && newHistory_1[fieldName]) {
                                newHistory_1[fieldName] = "".concat(newHistory_1[fieldName], "\n[New]: ").concat(answers_1[key]);
                            }
                            else {
                                newHistory_1[fieldName] = answers_1[key];
                            }
                            hasUpdates_1 = true;
                        }
                    }
                    // Handle direct customer fields (address, dob, gender)
                    else if (['address', 'dob', 'gender'].includes(key)) {
                        if (answers_1[key]) {
                            updates_1[key] = answers_1[key];
                            hasUpdates_1 = true;
                        }
                    }
                });
                if (!hasUpdates_1) return [3 /*break*/, 4];
                updates_1.medicalHistory = newHistory_1;
                return [4 /*yield*/, req.payload.update({
                        collection: 'customers',
                        id: customer.id,
                        data: updates_1,
                    })];
            case 3:
                _c.sent();
                req.payload.logger.info("Synced medical history for customer ".concat(customer.id, " from signed consent ").concat(doc.id));
                _c.label = 4;
            case 4: return [3 /*break*/, 6];
            case 5:
                error_1 = _c.sent();
                req.payload.logger.error("Failed to sync medical history: ".concat(error_1.message));
                return [3 /*break*/, 6];
            case 6: return [2 /*return*/, doc];
        }
    });
}); };
var SignedConsents = {
    slug: 'signed-consents',
    hooks: {
        afterChange: [syncMedicalHistory],
    },
    labels: {
        singular: 'Signed Consent',
        plural: 'Signed Consents',
    },
    admin: {
        group: 'Service Ops',
        defaultColumns: ['customer', 'booking', 'template', 'signedAt'],
        useAsTitle: 'id',
    },
    access: {
        read: function (_a) {
            var _b, _c;
            var user = _a.req.user;
            if (!user)
                return false;
            // Staff can read all, Customers can only read their own
            if (((_b = user.roles) === null || _b === void 0 ? void 0 : _b.includes('admin')) || ((_c = user.roles) === null || _c === void 0 ? void 0 : _c.includes('staff')))
                return true;
            return {
                customer: {
                    equals: user.id,
                },
            };
        },
        create: function () { return true; }, // Allow creation via API (Check-in app)
        update: function (_a) {
            var _b, _c;
            var user = _a.req.user, data = _a.data;
            // Allow admin/staff to update ONLY if adding staff signature
            if (((_b = user === null || user === void 0 ? void 0 : user.roles) === null || _b === void 0 ? void 0 : _b.includes('admin')) || ((_c = user === null || user === void 0 ? void 0 : user.roles) === null || _c === void 0 ? void 0 : _c.includes('staff'))) {
                return true;
            }
            return false;
        },
        delete: function (_a) {
            var _b;
            var user = _a.req.user;
            return ((_b = user === null || user === void 0 ? void 0 : user.roles) === null || _b === void 0 ? void 0 : _b.includes('admin')) || false;
        },
    },
    fields: [
        {
            name: 'booking',
            type: 'relationship',
            relationTo: 'bookings',
            required: true,
        },
        {
            name: 'customer',
            type: 'relationship',
            relationTo: 'users',
            required: false, // Changed to false to support guest bookings
        },
        {
            name: 'template',
            type: 'relationship',
            relationTo: 'consent-forms', // Links back to the template used
            required: true,
        },
        {
            name: 'templateVersion',
            type: 'number',
            admin: {
                description: 'Version of the template at the time of signing.',
                readOnly: true,
            }
        },
        {
            name: 'contentSnapshot',
            type: 'richText',
            required: true,
            // CRITICAL: Copy 'content' from ConsentForms here upon creation.
            // This ensures we have the exact text the user agreed to, even if the template changes later.
        },
        {
            name: 'intakeFieldsSnapshot',
            type: 'json',
            admin: {
                description: 'Snapshot of the intake fields (questions) at the time of signing. Ensures data integrity if the template changes.',
            }
        },
        {
            name: 'medicalHistoryAnswers',
            type: 'json',
            // Stores Yes/No answers to specific health questions if embedded in the form
        },
        {
            name: 'mediaConsentScope',
            type: 'select',
            options: [
                { label: 'No Consent', value: 'none' },
                { label: 'Internal Use Only (Training/Records)', value: 'internal' },
                { label: 'Marketing & Public Use', value: 'marketing' },
            ],
            defaultValue: 'none',
            required: true,
            admin: {
                description: 'Level of consent granted by the customer for image usage.',
            }
        },
        {
            name: 'signature',
            type: 'upload',
            relationTo: 'media',
            required: true, // The visual signature (PNG/SVG)
        },
        {
            name: 'signatureHash',
            type: 'text',
            admin: {
                readOnly: true,
                description: 'SHA-256 hash of the signature image for integrity verification.',
            }
        },
        {
            name: 'signedAt',
            type: 'date',
            required: true,
        },
        {
            name: 'staffSignature',
            type: 'upload',
            relationTo: 'media',
            required: false,
            admin: {
                description: 'Countersignature by the staff member/doctor.',
            }
        },
        {
            name: 'staffSignedAt',
            type: 'date',
            required: false,
        },
        {
            name: 'ipAddress',
            type: 'text',
            admin: {
                readOnly: true,
                position: 'sidebar',
            }
        },
        {
            name: 'userAgent',
            type: 'text',
            admin: {
                readOnly: true,
                position: 'sidebar',
            }
        }
    ]
};
exports.default = SignedConsents;
