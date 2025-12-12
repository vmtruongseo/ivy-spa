"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssistantSyncHistory = void 0;
var access_1 = require("@/lib/access");
exports.AssistantSyncHistory = {
    slug: 'assistant-sync-history',
    labels: {
        singular: 'Sync History',
        plural: 'Sync History',
    },
    admin: {
        group: 'AI Chatbot',
        useAsTitle: 'syncedAt',
        defaultColumns: ['syncedAt', 'status', 'provider', 'totalChunks'],
    },
    access: {
        read: access_1.isAdmin,
        create: access_1.isAdmin,
        update: access_1.isAdmin,
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'syncedAt',
            type: 'date',
            label: 'Synced At',
            required: true,
            admin: {
                date: {
                    displayFormat: 'dd/MM/yyyy HH:mm:ss',
                },
            },
        },
        {
            name: 'status',
            type: 'select',
            label: 'Status',
            options: [
                { label: 'Success', value: 'success' },
                { label: 'Failed', value: 'failed' },
                { label: 'Running', value: 'running' },
                { label: 'Partial', value: 'partial' },
            ],
            required: true,
        },
        {
            name: 'provider',
            type: 'select',
            label: 'AI Provider',
            options: [
                { label: 'OpenAI', value: 'openai' },
                { label: 'Google Gemini', value: 'gemini' },
            ],
            required: true,
        },
        {
            name: 'message',
            type: 'textarea',
            label: 'Message',
        },
        {
            name: 'error',
            type: 'textarea',
            label: 'Error Details',
        },
        {
            name: 'totalChunks',
            type: 'number',
            label: 'Total Chunks Synced',
            min: 0,
        },
        {
            name: 'vectorStoreId',
            type: 'text',
            label: 'Vector Store ID',
        },
        {
            name: 'assistantId',
            type: 'text',
            label: 'Assistant ID',
        },
        {
            name: 'duration',
            type: 'number',
            label: 'Duration (seconds)',
            min: 0,
        },
        {
            name: 'collectionsIncluded',
            type: 'array',
            label: 'Collections Included',
            fields: [
                {
                    name: 'collectionName',
                    type: 'text',
                    required: true,
                    admin: {
                        description: 'Name of the synced collection (renamed from "collection" to avoid Mongoose warning)',
                    },
                },
            ],
        },
    ],
};
