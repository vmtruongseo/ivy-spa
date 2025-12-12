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
exports.CommissionRecords = void 0;
var access_1 = require("@/lib/access");
var permissions_1 = require("../permissions");
var canReadOwnCommission = function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
    var hasExplicitPermission, admin, manager, staff, error_1;
    var _c = _b.req, user = _c.user, payload = _c.payload;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                if (!user) {
                    return [2 /*return*/, false];
                }
                return [4 /*yield*/, (0, access_1.hasPermission)(permissions_1.SERVICE_OPS_PERMISSIONS.COMMISSION_READ)({ req: { user: user, payload: payload } })];
            case 1:
                hasExplicitPermission = _d.sent();
                if (hasExplicitPermission)
                    return [2 /*return*/, true];
                return [4 /*yield*/, (0, access_1.isAdmin)({ req: { user: user, payload: payload } })];
            case 2:
                admin = _d.sent();
                return [4 /*yield*/, (0, access_1.isBranchManager)({ req: { user: user, payload: payload } })];
            case 3:
                manager = _d.sent();
                if (admin || manager)
                    return [2 /*return*/, true];
                _d.label = 4;
            case 4:
                _d.trys.push([4, 6, , 7]);
                return [4 /*yield*/, payload.find({
                        collection: 'staff',
                        where: {
                            email: {
                                equals: user.email,
                            },
                        },
                        limit: 1,
                        overrideAccess: true,
                    })];
            case 5:
                staff = _d.sent();
                if (staff.docs.length > 0) {
                    return [2 /*return*/, {
                            staff: {
                                equals: staff.docs[0].id,
                            },
                        }];
                }
                else {
                    // Return empty result if no staff found
                    return [2 /*return*/, {
                            id: {
                                equals: '000000000000000000000000',
                            },
                        }];
                }
                return [3 /*break*/, 7];
            case 6:
                error_1 = _d.sent();
                console.error('Error in canReadOwnCommission access control:', error_1);
                return [2 /*return*/, {
                        id: {
                            equals: '000000000000000000000000',
                        },
                    }];
            case 7: return [2 /*return*/];
        }
    });
}); };
exports.CommissionRecords = {
    slug: 'commission-records',
    admin: {
        group: 'Finance',
        useAsTitle: 'id',
    },
    access: {
        read: canReadOwnCommission,
        create: access_1.isAdmin,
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
            relationTo: 'staff',
            required: true
        },
        {
            name: 'order',
            type: 'relationship',
            relationTo: 'orders',
            required: true
        },
        {
            name: 'orderItemIndex',
            type: 'number',
            admin: {
                description: 'Index of the item in the order items array'
            }
        },
        {
            name: 'type',
            type: 'select',
            options: [
                { label: 'Service', value: 'service' },
                { label: 'Product', value: 'product' },
                { label: 'Course Sale', value: 'course_sale' }
            ]
        },
        {
            name: 'amount',
            type: 'number',
            required: true
        },
        {
            name: 'rateUsed',
            type: 'number',
            admin: {
                description: 'Commission rate used at the time of sale (%)'
            }
        },
        {
            name: 'saleValue',
            type: 'number',
            admin: {
                description: 'Value of the item sold'
            }
        },
        {
            name: 'status',
            type: 'select',
            options: [
                { label: 'Pending', value: 'pending' },
                { label: 'Approved', value: 'approved' },
                { label: 'Paid', value: 'paid' },
                { label: 'Voided', value: 'voided' }
            ],
            defaultValue: 'pending'
        },
        {
            name: 'payoutDate',
            type: 'date'
        }
    ]
};
