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
var triggerAISync_1 = require("@/src/modules/support/hooks/triggerAISync");
var Products = {
    slug: 'products',
    labels: {
        singular: 'Product',
        plural: 'Products',
    },
    admin: {
        useAsTitle: 'name',
        group: 'Content',
        defaultColumns: ['name', 'category', 'brand', 'price', 'inStock'],
        preview: function (doc) {
            return "".concat(process.env.NEXT_PUBLIC_SERVER_URL, "/products/").concat(doc.slug);
        },
    },
    access: {
        read: function (_a) {
            var user = _a.req.user;
            if (user)
                return true; // Authenticated users (staff) can see all
            return {
                isInternal: {
                    not_equals: true,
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
    hooks: {
        afterChange: [triggerAISync_1.triggerAISync],
    },
    indexes: [
        {
            fields: ['category', 'name'],
        },
        {
            fields: ['sku'],
        },
        {
            fields: ['barcode'],
        },
    ],
    fields: [
        {
            name: 'name',
            type: 'text',
            required: true,
            localized: true,
        },
        {
            name: 'type',
            type: 'select',
            options: [
                { label: 'Retail Product', value: 'retail' },
                { label: 'Consumable', value: 'consumable' },
                { label: 'Asset/Equipment', value: 'asset' },
                { label: 'Gift Card', value: 'gift_card' },
            ],
            defaultValue: 'retail',
            required: true,
        },
        {
            name: 'voucherConfig',
            type: 'group',
            label: 'Gift Card Configuration',
            admin: {
                condition: function (data) { return data.type === 'gift_card'; },
            },
            fields: [
                {
                    name: 'value',
                    type: 'number',
                    required: true,
                    label: 'Voucher Value',
                    admin: {
                        description: 'The actual value of the voucher (can be different from price)',
                    },
                },
                {
                    name: 'validityDays',
                    type: 'number',
                    defaultValue: 365,
                    label: 'Validity (Days)',
                },
                {
                    name: 'template',
                    type: 'relationship',
                    relationTo: 'marketing-templates',
                    label: 'Design Template',
                },
            ],
        },
        {
            name: 'slug',
            type: 'text',
            required: true,
            unique: true,
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'isInternal',
            type: 'checkbox',
            label: 'Internal Product (Not Public)',
            defaultValue: false,
            admin: {
                position: 'sidebar',
                description: 'If checked, this product (e.g., Medicine) will NOT appear on the public website.',
            },
        },
        {
            name: 'sku',
            type: 'text',
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'barcode',
            type: 'text',
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'unit',
            type: 'select',
            options: [
                { label: 'Pieces (pcs)', value: 'pcs' },
                { label: 'Milliliters (ml)', value: 'ml' },
                { label: 'Grams (g)', value: 'g' },
                { label: 'Box', value: 'box' },
                { label: 'Set', value: 'set' },
            ],
            defaultValue: 'pcs',
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'costPrice',
            type: 'number',
            label: 'Cost Price (COGS)',
            admin: {
                position: 'sidebar',
                description: 'Cost to purchase this item',
            },
        },
        {
            name: 'category',
            type: 'relationship',
            relationTo: 'categories', // Assuming product categories might share or be separate. For now linking to categories.
            required: true,
        },
        {
            name: 'brand',
            type: 'text',
        },
        {
            type: 'row',
            fields: [
                {
                    name: 'price',
                    type: 'number',
                    required: true,
                },
                {
                    name: 'originalPrice',
                    type: 'number',
                },
                {
                    name: 'currency',
                    type: 'text',
                    defaultValue: 'CAD',
                },
            ],
        },
        /*
        // Legacy field - removed in favor of direct stock management on Product
        {
          name: 'inventoryItem',
          type: 'relationship',
          relationTo: 'inventory-items',
          admin: {
            position: 'sidebar',
            description: 'Link to inventory item for stock tracking',
          },
        },
        */
        {
            name: 'manageStock',
            type: 'checkbox',
            label: 'Manage Stock?',
            defaultValue: true,
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'stockQuantity',
            type: 'number',
            label: 'Stock Quantity',
            admin: {
                condition: function (data) { return data.manageStock; },
            },
        },
        {
            name: 'lowStockThreshold',
            type: 'number',
            label: 'Low Stock Threshold',
            defaultValue: 5,
            admin: {
                condition: function (data) { return data.manageStock; },
            },
        },
        {
            name: 'expiryDate',
            type: 'date',
            label: 'Expiry Date',
            admin: {
                position: 'sidebar',
                description: 'Optional: Track product expiration',
            },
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
        {
            name: 'images',
            type: 'array',
            fields: [
                {
                    name: 'image',
                    type: 'upload',
                    relationTo: 'media',
                },
            ],
        },
        {
            name: 'description',
            type: 'richText',
            localized: true,
        },
        {
            name: 'shortDescription',
            type: 'textarea',
            localized: true,
        },
        {
            name: 'ingredients',
            type: 'textarea',
            localized: true,
        },
        {
            name: 'howToUse',
            type: 'textarea',
            localized: true,
        },
        {
            type: 'row',
            fields: [
                {
                    name: 'volume',
                    type: 'text',
                },
            ],
        },
        {
            type: 'row',
            fields: [
                {
                    name: 'inStock',
                    type: 'checkbox',
                    defaultValue: true,
                },
                {
                    name: 'featured',
                    type: 'checkbox',
                    defaultValue: false,
                },
                {
                    name: 'bestseller',
                    type: 'checkbox',
                    defaultValue: false,
                },
                {
                    name: 'new',
                    type: 'checkbox',
                    defaultValue: false,
                },
            ],
        },
        {
            name: 'tags',
            type: 'array',
            fields: [
                {
                    name: 'tag',
                    type: 'text',
                },
            ],
        },
        {
            name: 'rating',
            type: 'number',
            admin: {
                readOnly: true,
            },
        },
        {
            name: 'reviewCount',
            type: 'number',
            admin: {
                readOnly: true,
            },
        },
    ],
};
exports.default = Products;
