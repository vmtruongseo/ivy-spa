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
var Coupons = {
    slug: 'coupons',
    admin: {
        group: 'Marketing',
        useAsTitle: 'code',
    },
    access: {
        read: function (_a) {
            var user = _a.req.user;
            if (user)
                return true; // Staff/Admin can see all
            return {
                isPublic: {
                    equals: true,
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
    indexes: [
        {
            fields: ['endDate'],
        },
    ],
    fields: [
        {
            name: 'code',
            type: 'text',
            required: true,
            unique: true,
            admin: {
                description: 'The code users enter to apply the coupon (e.g., SAVE10)',
            },
        },
        {
            name: 'title',
            type: 'text',
            localized: true,
            admin: {
                description: 'Public title for the coupon (e.g., New Member Offer)',
            },
        },
        {
            name: 'description',
            type: 'textarea',
            localized: true,
            admin: {
                description: 'Public description for the coupon',
            },
        },
        {
            name: 'image',
            type: 'upload',
            relationTo: 'media',
            admin: {
                description: 'Image for marketing purposes (e.g. Home Slider)',
            },
        },
        {
            name: 'type',
            type: 'select',
            options: [
                { label: 'Percentage', value: 'percentage' },
                { label: 'Fixed Amount', value: 'fixed' },
            ],
            required: true,
            defaultValue: 'percentage',
        },
        {
            name: 'value',
            type: 'number',
            required: true,
            admin: {
                description: 'Percentage (0-100) or Fixed Amount',
            },
        },
        {
            name: 'minOrderValue',
            type: 'number',
            admin: {
                description: 'Minimum order total required to use this coupon',
            },
        },
        {
            name: 'startDate',
            type: 'date',
        },
        {
            name: 'endDate',
            type: 'date',
        },
        {
            name: 'usageLimit',
            type: 'number',
            admin: {
                description: 'Total number of times this coupon can be used',
            },
        },
        {
            name: 'usedCount',
            type: 'number',
            defaultValue: 0,
            admin: {
                readOnly: true,
            },
        },
        {
            name: 'isActive',
            type: 'checkbox',
            defaultValue: true,
        },
        {
            name: 'isPublic',
            type: 'checkbox',
            label: 'Public Coupon',
            defaultValue: true,
            admin: {
                description: 'If checked, this coupon will be listed on the public Promotions page.',
            },
        },
        {
            name: 'presentation',
            type: 'group',
            fields: [
                {
                    name: 'template',
                    type: 'relationship',
                    relationTo: 'marketing-templates',
                },
                {
                    name: 'displayLocations',
                    type: 'select',
                    hasMany: true,
                    options: [
                        { label: 'POS', value: 'pos' },
                        { label: 'Website Home', value: 'web_home' },
                        { label: 'Website Checkout', value: 'web_checkout' },
                    ],
                },
                {
                    name: 'isFeatured',
                    type: 'checkbox',
                    defaultValue: false,
                    admin: {
                        description: 'Show in Hero/Carousel sections',
                    },
                },
                {
                    name: 'notificationTrigger',
                    type: 'select',
                    options: [
                        { label: 'None', value: 'none' },
                        { label: 'On Login', value: 'on_login' },
                        { label: 'Near Expiry', value: 'near_expiry' },
                    ],
                    defaultValue: 'none',
                },
            ],
        },
    ],
};
exports.default = Coupons;
