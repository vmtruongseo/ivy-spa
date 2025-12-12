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
var Prescriptions = {
    slug: 'prescriptions',
    labels: {
        singular: {
            en: 'Prescription',
            vi: 'Đơn thuốc',
        },
        plural: {
            en: 'Prescriptions',
            vi: 'Đơn thuốc',
        },
    },
    admin: {
        useAsTitle: 'id',
        group: 'EMR',
        defaultColumns: ['customer', 'doctor', 'createdAt'],
    },
    access: {
        read: function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
            var isManager, isMedical;
            var _c;
            var req = _b.req;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0: return [4 /*yield*/, (0, access_1.isAdminOrManager)({ req: req })];
                    case 1:
                        isManager = _d.sent();
                        return [4 /*yield*/, (0, access_1.isMedicalStaff)({ req: req })];
                    case 2:
                        isMedical = _d.sent();
                        if (isManager || isMedical)
                            return [2 /*return*/, true];
                        return [2 /*return*/, {
                                'customer.id': {
                                    equals: (_c = req.user) === null || _c === void 0 ? void 0 : _c.id,
                                },
                            }];
                }
            });
        }); },
        create: access_1.isMedicalStaff,
        update: access_1.isMedicalStaff,
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'customer',
            type: 'relationship',
            relationTo: 'customers',
            required: true,
            label: {
                en: 'Customer',
                vi: 'Khách hàng',
            },
        },
        {
            name: 'doctor',
            type: 'relationship',
            relationTo: 'users',
            required: true,
            filterOptions: {
                role: { equals: 'doctor' },
            },
            label: {
                en: 'Doctor',
                vi: 'Bác sĩ kê đơn',
            },
        },
        {
            name: 'medications',
            type: 'array',
            label: {
                en: 'Medications',
                vi: 'Thuốc',
            },
            fields: [
                {
                    name: 'name',
                    type: 'text',
                    required: true,
                    label: { en: 'Medication Name', vi: 'Tên thuốc' },
                },
                {
                    name: 'dosage',
                    type: 'text',
                    required: true,
                    label: { en: 'Dosage', vi: 'Liều lượng' },
                },
                {
                    name: 'frequency',
                    type: 'text',
                    required: true,
                    label: { en: 'Frequency', vi: 'Tần suất' },
                },
                {
                    name: 'duration',
                    type: 'text',
                    label: { en: 'Duration', vi: 'Thời gian dùng' },
                },
                {
                    name: 'notes',
                    type: 'text',
                    label: { en: 'Notes', vi: 'Ghi chú' },
                },
            ],
        },
        {
            name: 'diagnosis',
            type: 'textarea',
            label: {
                en: 'Diagnosis',
                vi: 'Chẩn đoán',
            },
        },
        {
            name: 'notes',
            type: 'textarea',
            label: {
                en: 'General Notes',
                vi: 'Lời dặn',
            },
        },
    ],
};
exports.default = Prescriptions;
