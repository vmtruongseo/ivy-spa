"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AICostMetrics = void 0;
var access_1 = require("@/lib/access");
/**
 * AICostMetrics Collection - Track AI usage and costs per provider
 *
 * Purpose: Monitor AI query costs across all providers (OpenAI, Gemini, DeepSeek, Qwen, Kimi, Local LLM)
 * Features:
 * - Per-provider cost tracking
 * - Token usage monitoring
 * - Thinking mode vs standard mode analytics
 * - Budget alerts and cost optimization insights
 *
 * @module Support/Collections
 */
exports.AICostMetrics = {
    slug: 'ai-cost-metrics',
    labels: {
        singular: 'AI Cost Metric',
        plural: 'AI Cost Metrics',
    },
    admin: {
        group: 'AI Chatbot',
        useAsTitle: 'timestamp',
        defaultColumns: ['timestamp', 'provider', 'model', 'estimatedCost', 'tokensTotal', 'thinkingMode'],
        description: 'Track AI usage costs and token consumption across all providers',
    },
    access: {
        read: access_1.isAdmin,
        create: access_1.isAdmin, // API creates records
        update: access_1.isAdmin,
        delete: access_1.isAdmin,
    },
    fields: [
        // === Query Metadata ===
        {
            name: 'timestamp',
            type: 'date',
            label: 'Timestamp',
            required: true,
            admin: {
                date: {
                    displayFormat: 'dd/MM/yyyy HH:mm:ss',
                },
                description: 'When the query was executed',
            },
        },
        {
            name: 'provider',
            type: 'select',
            label: 'AI Provider',
            options: [
                { label: 'OpenAI', value: 'openai' },
                { label: 'Google Gemini', value: 'gemini' },
                { label: 'DeepSeek', value: 'custom-deepseek' },
                { label: 'Qwen', value: 'custom-qwen' },
                { label: 'Kimi', value: 'custom-kimi' },
                { label: 'Local LLM', value: 'custom-local' },
                { label: 'Custom API', value: 'custom' },
            ],
            required: true,
            admin: {
                description: 'Which AI provider handled this query',
            },
        },
        {
            name: 'model',
            type: 'text',
            label: 'Model Name',
            required: true,
            admin: {
                description: 'Specific model used (e.g., gpt-4o, gemini-2.0-flash, deepseek-chat)',
                placeholder: 'gpt-4o',
            },
        },
        {
            name: 'thinkingMode',
            type: 'checkbox',
            label: 'Thinking Mode Enabled',
            defaultValue: false,
            admin: {
                description: 'Was multi-step thinking enabled for this query?',
            },
        },
        // === Token Usage ===
        {
            name: 'tokensInput',
            type: 'number',
            label: 'Input Tokens',
            min: 0,
            admin: {
                description: 'Number of tokens in the prompt (user message + system prompt)',
            },
        },
        {
            name: 'tokensOutput',
            type: 'number',
            label: 'Output Tokens',
            min: 0,
            admin: {
                description: 'Number of tokens in the AI response',
            },
        },
        {
            name: 'tokensTotal',
            type: 'number',
            label: 'Total Tokens',
            min: 0,
            required: true,
            admin: {
                description: 'Total tokens (input + output)',
            },
        },
        // === Cost Calculation ===
        {
            name: 'estimatedCost',
            type: 'number',
            label: 'Estimated Cost (USD)',
            min: 0,
            required: true,
            admin: {
                description: 'Estimated cost in USD for this query',
                step: 0.000001, // Micro-cents precision
            },
        },
        {
            name: 'pricingRate',
            type: 'text',
            label: 'Pricing Rate Used',
            admin: {
                description: 'Pricing rate used for calculation (e.g., $0.004/1K tokens)',
                placeholder: '$0.004/1K tokens',
            },
        },
        // === Performance Metrics ===
        {
            name: 'responseTime',
            type: 'number',
            label: 'Response Time (ms)',
            min: 0,
            admin: {
                description: 'Time taken to generate response in milliseconds',
            },
        },
        {
            name: 'success',
            type: 'checkbox',
            label: 'Success',
            defaultValue: true,
            admin: {
                description: 'Did the query succeed or fail?',
            },
        },
        {
            name: 'errorMessage',
            type: 'textarea',
            label: 'Error Message',
            admin: {
                description: 'Error details if query failed',
                condition: function (data) { return !data.success; },
            },
        },
        // === User Context ===
        {
            name: 'userId',
            type: 'text',
            label: 'User ID',
            admin: {
                description: 'ID of the user who made the query (for cost attribution)',
            },
        },
        {
            name: 'userRole',
            type: 'text',
            label: 'User Role',
            admin: {
                description: 'Role of the user (staff, admin, branch-manager)',
            },
        },
        {
            name: 'userLocation',
            type: 'text',
            label: 'User Location',
            admin: {
                description: 'Location/branch of the user',
            },
        },
        // === Query Details (Sanitized) ===
        {
            name: 'queryLength',
            type: 'number',
            label: 'Query Length',
            min: 0,
            admin: {
                description: 'Length of user query in characters',
            },
        },
        {
            name: 'queryCategory',
            type: 'select',
            label: 'Query Category',
            options: [
                { label: 'Bookings', value: 'bookings' },
                { label: 'Orders', value: 'orders' },
                { label: 'Services', value: 'services' },
                { label: 'Products', value: 'products' },
                { label: 'Customer', value: 'customer' },
                { label: 'Reports', value: 'reports' },
                { label: 'Other', value: 'other' },
            ],
            admin: {
                description: 'Category of the query (for usage analytics)',
            },
        },
        // === Failover Tracking ===
        {
            name: 'wasFailover',
            type: 'checkbox',
            label: 'Was Failover',
            defaultValue: false,
            admin: {
                description: 'Did this query use a fallback provider?',
            },
        },
        {
            name: 'primaryProviderFailed',
            type: 'text',
            label: 'Primary Provider Failed',
            admin: {
                description: 'Which provider failed before failover (if applicable)',
                condition: function (data) { return data.wasFailover; },
            },
        },
        // === Daily Aggregation Helper ===
        {
            name: 'date',
            type: 'text',
            label: 'Date (YYYY-MM-DD)',
            required: true,
            admin: {
                description: 'Date in YYYY-MM-DD format for aggregation queries',
                placeholder: '2025-12-04',
            },
        },
    ],
};
