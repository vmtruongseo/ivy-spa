"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AISettings = void 0;
var access_1 = require("@/lib/access");
exports.AISettings = {
    slug: 'ai-settings',
    label: 'AI Assistant Settings',
    admin: {
        group: 'AI Chatbot',
    },
    access: {
        read: function () { return true; },
        update: access_1.isAdmin,
    },
    fields: [
        // === AI Provider Configuration ===
        {
            type: 'collapsible',
            label: 'AI Provider Configuration',
            fields: [
                {
                    name: 'primaryProvider',
                    type: 'select',
                    label: 'Primary AI Provider',
                    options: [
                        { label: 'OpenAI (GPT-4)', value: 'openai' },
                        { label: 'Google Gemini', value: 'gemini' },
                        { label: 'Custom API (DeepSeek/Qwen/Kimi)', value: 'custom' },
                    ],
                    defaultValue: 'openai',
                    required: true,
                    admin: {
                        description: 'Primary AI provider for assistant responses',
                    },
                },
                {
                    name: 'fallbackProvider',
                    type: 'select',
                    label: 'Fallback Provider',
                    options: [
                        { label: 'OpenAI (GPT-4)', value: 'openai' },
                        { label: 'Google Gemini', value: 'gemini' },
                        { label: 'Custom API (DeepSeek/Qwen/Kimi)', value: 'custom' },
                    ],
                    defaultValue: 'gemini',
                    required: true,
                    admin: {
                        description: 'Backup provider if primary fails',
                    },
                },
                {
                    name: 'enableFallback',
                    type: 'checkbox',
                    label: 'Enable Automatic Failover',
                    defaultValue: true,
                    admin: {
                        description: 'Automatically switch to fallback provider if primary fails',
                    },
                },
                {
                    name: 'openaiModel',
                    type: 'select',
                    label: 'OpenAI Model',
                    options: [
                        { label: 'GPT-4o (Latest Flagship)', value: 'gpt-4o' },
                        { label: 'GPT-4o Mini (Faster)', value: 'gpt-4o-mini' },
                        { label: 'GPT-4 Turbo', value: 'gpt-4-turbo' },
                        { label: 'GPT-3.5 Turbo', value: 'gpt-3.5-turbo' },
                    ],
                    defaultValue: 'gpt-4o',
                    required: true,
                    admin: {
                        description: 'Model to use when OpenAI is selected',
                    },
                },
                {
                    name: 'geminiModel',
                    type: 'select',
                    label: 'Gemini Model',
                    options: [
                        { label: 'Gemini 2.5 Flash (Best Price/Performance)', value: 'gemini-2.5-flash' },
                        { label: 'Gemini 2.5 Pro (Advanced)', value: 'gemini-2.5-pro' },
                        { label: 'Gemini 2.0 Flash', value: 'gemini-2.0-flash' },
                    ],
                    defaultValue: 'gemini-2.5-flash',
                    required: true,
                    admin: {
                        description: 'Model to use when Gemini is selected',
                    },
                },
                {
                    name: 'openaiTemperature',
                    type: 'number',
                    label: 'OpenAI Temperature',
                    defaultValue: 0.7,
                    min: 0,
                    max: 2,
                    admin: {
                        description: 'Controls randomness (0=deterministic, 2=creative)',
                        step: 0.1,
                    },
                },
                {
                    name: 'openaiMaxTokens',
                    type: 'number',
                    label: 'OpenAI Max Tokens',
                    defaultValue: 1500,
                    min: 100,
                    max: 4000,
                    admin: {
                        description: 'Maximum response length',
                    },
                },
                {
                    name: 'geminiTemperature',
                    type: 'number',
                    label: 'Gemini Temperature',
                    defaultValue: 0.7,
                    min: 0,
                    max: 2,
                    admin: {
                        description: 'Controls randomness',
                        step: 0.1,
                    },
                },
                {
                    name: 'geminiMaxTokens',
                    type: 'number',
                    label: 'Gemini Max Tokens',
                    defaultValue: 1500,
                    min: 100,
                    max: 8000,
                    admin: {
                        description: 'Maximum response length',
                    },
                },
            ],
        },
        // === Advanced AI Features (Phase 5) ===
        {
            type: 'collapsible',
            label: '🧠 Advanced AI Features',
            fields: [
                {
                    name: 'enableThinkingByDefault',
                    type: 'checkbox',
                    label: 'Enable Multi-Step Thinking by Default',
                    defaultValue: false,
                    admin: {
                        description: '🤔 Use OpenAI o1-preview or enhanced Gemini mode for complex reasoning. ⚠️ Cost: 3-5x more expensive per query.',
                    },
                },
                {
                    name: 'autoDetectComplexQueries',
                    type: 'checkbox',
                    label: 'Auto-Detect Complex Queries',
                    defaultValue: false,
                    admin: {
                        description: 'Automatically enable thinking mode for queries containing: "analyze", "why", "should we", "compare", etc.',
                    },
                },
            ],
        },
        // === Custom API Configuration (OpenAI-Compatible) ===
        {
            type: 'collapsible',
            label: '🔌 Custom API Provider (DeepSeek/Qwen/Kimi)',
            admin: {
                description: 'Connect to OpenAI-compatible APIs (DeepSeek, Qwen, Kimi, local LLMs)',
            },
            fields: [
                {
                    name: 'customApiEnabled',
                    type: 'checkbox',
                    label: 'Enable Custom API',
                    defaultValue: false,
                    admin: {
                        description: '✅ Enable to use custom OpenAI-compatible API providers',
                    },
                },
                {
                    name: 'customApiName',
                    type: 'select',
                    label: 'Provider Type',
                    options: [
                        { label: 'DeepSeek (deepseek-ai/DeepSeek-V3)', value: 'deepseek' },
                        { label: 'Qwen (Alibaba Qwen3)', value: 'qwen' },
                        { label: 'Kimi (Moonshot Kimi-K2)', value: 'kimi' },
                        { label: 'Custom/Local LLM', value: 'custom' },
                    ],
                    defaultValue: 'deepseek',
                    admin: {
                        condition: function (data) { return data.customApiEnabled; },
                        description: 'Select pre-configured provider or use custom',
                    },
                },
                {
                    name: 'customBaseURL',
                    type: 'text',
                    label: 'API Base URL',
                    defaultValue: 'https://api.deepseek.com/v1',
                    admin: {
                        condition: function (data) { return data.customApiEnabled; },
                        description: 'OpenAI-compatible API endpoint. Examples:\n• DeepSeek: https://api.deepseek.com/v1\n• Qwen: https://dashscope.aliyuncs.com/compatible-mode/v1\n• Kimi: https://api.moonshot.cn/v1\n• Local: http://localhost:1234/v1',
                        placeholder: 'https://api.deepseek.com/v1',
                    },
                },
                {
                    name: 'customApiKey',
                    type: 'text',
                    label: 'API Key',
                    admin: {
                        condition: function (data) { return data.customApiEnabled; },
                        description: '🔑 Your API key for the custom provider (stored securely)',
                        placeholder: 'sk-xxxxxxxxxxxxx',
                    },
                },
                {
                    name: 'customModel',
                    type: 'text',
                    label: 'Model Name',
                    defaultValue: 'deepseek-chat',
                    admin: {
                        condition: function (data) { return data.customApiEnabled; },
                        description: 'Model identifier. Examples:\n• DeepSeek: deepseek-chat, deepseek-reasoner\n• Qwen: qwen-max, qwen-plus, qwen-turbo\n• Kimi: moonshot-v1-8k, moonshot-v1-32k\n• Local: model name from your LLM server',
                        placeholder: 'deepseek-chat',
                    },
                },
                {
                    name: 'customTemperature',
                    type: 'number',
                    label: 'Temperature',
                    defaultValue: 0.7,
                    min: 0,
                    max: 2,
                    admin: {
                        condition: function (data) { return data.customApiEnabled; },
                        description: 'Controls randomness (0=deterministic, 2=creative)',
                        step: 0.1,
                    },
                },
                {
                    name: 'customMaxTokens',
                    type: 'number',
                    label: 'Max Tokens',
                    defaultValue: 1000,
                    min: 100,
                    max: 32000,
                    admin: {
                        condition: function (data) { return data.customApiEnabled; },
                        description: 'Maximum response length in tokens',
                    },
                },
            ],
        },
        // === RAG (Retrieval-Augmented Generation) ===
        {
            type: 'collapsible',
            label: 'RAG Settings',
            fields: [
                {
                    name: 'ragEnabled',
                    type: 'checkbox',
                    label: 'Enable RAG',
                    defaultValue: true,
                    admin: {
                        description: 'Use knowledge base for context-aware responses',
                    },
                },
                {
                    name: 'ragTopK',
                    type: 'number',
                    label: 'Top K Results',
                    defaultValue: 5,
                    min: 1,
                    max: 20,
                    admin: {
                        description: 'Number of most relevant chunks to retrieve',
                    },
                },
                {
                    name: 'ragMinSimilarity',
                    type: 'number',
                    label: 'Minimum Similarity Score',
                    defaultValue: 0.5,
                    min: 0,
                    max: 1,
                    admin: {
                        description: 'Minimum relevance threshold (0-1)',
                        step: 0.05,
                    },
                },
                {
                    name: 'ragContextWindow',
                    type: 'number',
                    label: 'Context Window',
                    defaultValue: 3,
                    min: 1,
                    max: 10,
                    admin: {
                        description: 'Number of previous messages to include',
                    },
                },
            ],
        },
        // === System Prompt & Behavior ===
        {
            type: 'collapsible',
            label: 'System Prompt',
            fields: [
                {
                    name: 'systemPrompt',
                    type: 'textarea',
                    label: 'Custom System Prompt',
                    defaultValue: 'Bạn là trợ lý AI chuyên nghiệp của IVY Beauty & Spa. Hãy trả lời câu hỏi một cách thân thiện, chuyên nghiệp và chính xác dựa trên thông tin được cung cấp.',
                    admin: {
                        description: 'Base instructions for AI behavior (can be overridden by context)',
                    },
                },
            ],
        },
        // === Performance & Logging ===
        {
            type: 'collapsible',
            label: 'Performance & Logging',
            fields: [
                {
                    name: 'enableCaching',
                    type: 'checkbox',
                    label: 'Enable Response Caching',
                    defaultValue: true,
                    admin: {
                        description: 'Cache similar queries to improve speed',
                    },
                },
                {
                    name: 'cacheExpiry',
                    type: 'number',
                    label: 'Cache Expiry (hours)',
                    defaultValue: 24,
                    min: 1,
                    max: 168,
                    admin: {
                        description: 'How long to keep cached responses',
                    },
                },
                {
                    name: 'enableLogging',
                    type: 'checkbox',
                    label: 'Enable Detailed Logging',
                    defaultValue: true,
                    admin: {
                        description: 'Log all AI interactions for debugging',
                    },
                },
                {
                    name: 'logLevel',
                    type: 'select',
                    label: 'Log Level',
                    options: [
                        { label: 'Error Only', value: 'error' },
                        { label: 'Warning', value: 'warning' },
                        { label: 'Info', value: 'info' },
                        { label: 'Debug', value: 'debug' },
                    ],
                    defaultValue: 'info',
                    admin: {
                        description: 'Verbosity of logging',
                    },
                },
            ],
        },
        // === Knowledge Base Sync ===
        {
            type: 'collapsible',
            label: 'Knowledge Base Sync',
            fields: [
                {
                    name: 'syncAIKnowledgeTask',
                    type: 'ui',
                    admin: {
                        components: {
                            Field: '/src/modules/support/components/SyncAIButton#default',
                        },
                    },
                },
                {
                    name: 'syncFrequency',
                    type: 'select',
                    label: 'Knowledge Base Sync Frequency',
                    options: [
                        { label: 'Manual Only', value: 'manual' },
                        { label: 'On Change (Real-time)', value: 'on_change' },
                        { label: 'Daily (Midnight)', value: 'daily' },
                        { label: 'Weekly (Sunday)', value: 'weekly' },
                    ],
                    defaultValue: 'manual',
                    required: true,
                },
                {
                    name: 'lastSyncedAt',
                    type: 'date',
                    label: 'Last Synced At',
                    admin: {
                        readOnly: true,
                    },
                },
                {
                    name: 'isSyncing',
                    type: 'checkbox',
                    label: 'Sync in Progress',
                    admin: {
                        readOnly: true,
                    },
                },
                {
                    name: 'syncStatus',
                    type: 'text',
                    label: 'Last Sync Status',
                    admin: {
                        readOnly: true,
                    },
                },
                {
                    name: 'includedCollections',
                    type: 'select',
                    hasMany: true,
                    label: 'Collections to Sync',
                    options: [
                        { label: 'Services', value: 'services' },
                        { label: 'Products', value: 'products' },
                        { label: 'Blogs', value: 'blogs' },
                        { label: 'Pages', value: 'pages' },
                        { label: 'Locations', value: 'locations' },
                        { label: 'Staff', value: 'staff' },
                        { label: 'Promotions', value: 'promotions' },
                        { label: 'Policies (Knowledge Base)', value: 'knowledge-base' },
                    ],
                    defaultValue: ['services', 'products', 'blogs', 'pages', 'locations', 'staff', 'promotions', 'knowledge-base'],
                },
            ],
        },
    ],
};
