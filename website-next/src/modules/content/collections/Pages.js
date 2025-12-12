"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Pages = void 0;
var registry_1 = require("../blocks/registry");
var triggerAISync_1 = require("@/src/modules/support/hooks/triggerAISync");
exports.Pages = {
    slug: 'pages',
    labels: {
        singular: 'Page',
        plural: 'Pages',
    },
    admin: {
        useAsTitle: 'title',
        group: 'Content',
        defaultColumns: ['title', 'slug', 'updatedAt'],
    },
    access: {
        read: function () { return true; },
    },
    hooks: {
        afterChange: [triggerAISync_1.triggerAISync],
    },
    fields: [
        {
            name: 'title',
            type: 'text',
            required: true,
            localized: true,
        },
        {
            name: 'slug',
            type: 'text',
            required: true,
            unique: true,
            index: true,
        },
        {
            name: 'blockSelector',
            type: 'ui',
            admin: {
                components: {
                    Field: '/src/modules/content/components/SmartBlockSelector#SmartBlockSelector',
                },
            },
        },
        {
            name: 'layout',
            type: 'blocks',
            blocks: registry_1.contentBlocks,
            localized: true,
        },
    ],
};
