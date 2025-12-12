"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var InventorySettings = {
    slug: 'inventory-settings',
    label: 'Inventory Settings',
    access: {
        read: function () { return true; },
        update: function (_a) {
            var _b, _c;
            var user = _a.req.user;
            return Boolean(((_b = user === null || user === void 0 ? void 0 : user.roles) === null || _b === void 0 ? void 0 : _b.includes('admin')) || ((_c = user === null || user === void 0 ? void 0 : user.roles) === null || _c === void 0 ? void 0 : _c.includes('manager')));
        },
    },
    fields: [
        {
            type: 'tabs',
            tabs: [
                {
                    label: 'Stock Management',
                    fields: [
                        {
                            name: 'lowStockThreshold',
                            type: 'number',
                            label: 'Global Low Stock Threshold',
                            defaultValue: 10,
                            admin: {
                                description: 'Default threshold to trigger low stock alerts if not set on item level.',
                            },
                        },
                        {
                            name: 'enableAutoReorder',
                            type: 'checkbox',
                            label: 'Enable Auto-Reorder Suggestions',
                            defaultValue: true,
                        },
                        {
                            name: 'stockValuationMethod',
                            type: 'select',
                            label: 'Stock Valuation Method',
                            defaultValue: 'fifo',
                            options: [
                                { label: 'FIFO (First In, First Out)', value: 'fifo' },
                                { label: 'LIFO (Last In, First Out)', value: 'lifo' },
                                { label: 'Weighted Average', value: 'weighted-average' },
                            ],
                        },
                    ],
                },
                {
                    label: 'Purchasing',
                    fields: [
                        {
                            name: 'defaultTaxRate',
                            type: 'number',
                            label: 'Default Purchase Tax Rate (%)',
                            defaultValue: 10,
                        },
                        {
                            name: 'requirePOApproval',
                            type: 'checkbox',
                            label: 'Require Approval for Purchase Orders',
                            defaultValue: true,
                        },
                    ],
                },
            ],
        },
    ],
};
exports.default = InventorySettings;
