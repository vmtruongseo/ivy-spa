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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIService = void 0;
var payload_1 = require("@/lib/payload");
var openai_1 = require("openai");
var genai_1 = require("@google/genai");
var fs_1 = require("fs");
var path_1 = require("path");
var dotenv_1 = require("dotenv");
function isValidKey(key) {
    if (!key)
        return false;
    if (key.includes('your-api'))
        return false;
    if (key.length < 20)
        return false;
    return true;
}
function getEnvKeyDirectly(keyName) {
    try {
        var envPath = path_1.default.resolve(process.cwd(), '.env');
        if (fs_1.default.existsSync(envPath)) {
            var envConfig = dotenv_1.default.parse(fs_1.default.readFileSync(envPath));
            return envConfig[keyName];
        }
    }
    catch (e) {
        console.error('Failed to read .env file directly:', e);
    }
    return undefined;
}
// Helper to get AI Config from Settings or Env
var configCache = null;
var CONFIG_TTL = 60000; // 1 minute
function getAIConfig() {
    return __awaiter(this, void 0, void 0, function () {
        var payload, settings, openaiKey, envKey, directKey, geminiKey, envKey, directKey, primaryProvider, openaiModel, geminiModel, aiStrategy, openaiAssistantId, config;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if (configCache && (Date.now() - configCache.timestamp < CONFIG_TTL)) {
                        return [2 /*return*/, configCache.data];
                    }
                    return [4 /*yield*/, (0, payload_1.getPayloadClient)()];
                case 1:
                    payload = _a.sent();
                    return [4 /*yield*/, payload.findGlobal({
                            slug: 'integration-settings',
                            depth: 1,
                        })];
                case 2:
                    settings = _a.sent();
                    openaiKey = settings.openaiApiKey;
                    if (!isValidKey(openaiKey)) {
                        // console.warn("Invalid OpenAI Key in DB, ignoring:", openaiKey) // Reduce noise
                        openaiKey = undefined;
                    }
                    // Check process.env
                    if (!openaiKey) {
                        envKey = process.env.OPENAI_API_KEY;
                        if (isValidKey(envKey)) {
                            openaiKey = envKey;
                        }
                        else {
                            directKey = getEnvKeyDirectly('OPENAI_API_KEY');
                            if (isValidKey(directKey)) {
                                console.log("Recovered OpenAI Key from .env file directly");
                                openaiKey = directKey;
                            }
                        }
                    }
                    geminiKey = settings.geminiApiKey;
                    if (!isValidKey(geminiKey)) {
                        geminiKey = undefined;
                    }
                    if (!geminiKey) {
                        envKey = process.env.GEMINI_API_KEY;
                        if (isValidKey(envKey)) {
                            geminiKey = envKey;
                        }
                        else {
                            directKey = getEnvKeyDirectly('GEMINI_API_KEY');
                            if (isValidKey(directKey)) {
                                geminiKey = directKey;
                            }
                        }
                    }
                    primaryProvider = settings.primaryAIProvider || 'openai';
                    openaiModel = settings.openaiModel || 'gpt-4o' // 128k context
                    ;
                    geminiModel = settings.geminiModel || 'gemini-1.5-pro' // 2M context
                    ;
                    aiStrategy = settings.aiStrategy || 'basic-rag';
                    openaiAssistantId = settings.openaiAssistantId;
                    config = { openaiKey: openaiKey, geminiKey: geminiKey, primaryProvider: primaryProvider, openaiModel: openaiModel, geminiModel: geminiModel, aiStrategy: aiStrategy, openaiAssistantId: openaiAssistantId };
                    configCache = { data: config, timestamp: Date.now() };
                    return [2 /*return*/, config];
            }
        });
    });
}
var AIService = /** @class */ (function () {
    function AIService() {
    }
    AIService.updateHistoryCache = function (sessionId, role, content) {
        var cached = this.historyCache.get(sessionId);
        if (cached) {
            cached.messages.push({ role: role, content: content });
            cached.timestamp = Date.now();
            if (cached.messages.length > 50) {
                cached.messages = cached.messages.slice(-50);
            }
            this.historyCache.set(sessionId, cached);
        }
    };
    AIService.getChatHistory = function (sessionId) {
        return __awaiter(this, void 0, void 0, function () {
            var cached, payload, historyDocs, messages;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        cached = this.historyCache.get(sessionId);
                        if (cached && (Date.now() - cached.timestamp < this.HISTORY_TTL)) {
                            // console.log(`[AIService] Cache Hit for Session ${sessionId}. Messages: ${cached.messages.length}`);
                            return [2 /*return*/, { messages: __spreadArray([], cached.messages, true), fromCache: true }];
                        }
                        return [4 /*yield*/, (0, payload_1.getPayloadClient)()];
                    case 1:
                        payload = _a.sent();
                        return [4 /*yield*/, payload.find({
                                collection: 'chat-messages',
                                where: {
                                    session: { equals: sessionId }
                                },
                                sort: '-createdAt',
                                limit: 50,
                                depth: 1 // Changed from 0 to 1 to ensure relationships are resolved if needed, though 0 should work for ID
                            })];
                    case 2:
                        historyDocs = _a.sent();
                        messages = historyDocs.docs.reverse().map(function (msg) { return ({
                            role: msg.senderType === 'user' ? 'user' : 'assistant',
                            content: msg.content
                        }); });
                        this.historyCache.set(sessionId, { messages: messages, timestamp: Date.now() });
                        return [2 /*return*/, { messages: messages, fromCache: false }];
                }
            });
        });
    };
    AIService.getContext = function (query_1) {
        return __awaiter(this, arguments, void 0, function (query, locale) {
            var staticContext, kbContext;
            if (locale === void 0) { locale = 'en'; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.getStaticBusinessContext(locale)];
                    case 1:
                        staticContext = _a.sent();
                        return [4 /*yield*/, this.getDynamicKBContext(query, locale)];
                    case 2:
                        kbContext = _a.sent();
                        return [2 /*return*/, staticContext + kbContext + "--- CONTEXT END ---"];
                }
            });
        });
    };
    AIService.getStaticBusinessContext = function (locale) {
        return __awaiter(this, void 0, void 0, function () {
            var cached, payload, _a, staff, services, categories, promotions, products, coupons, blogs, financeSettings, pages, reviews, locations, currency, localeFormat, context, systemPages;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        cached = this.staticContextCache.get(locale);
                        if (cached && (Date.now() - cached.timestamp < this.CACHE_TTL)) {
                            return [2 /*return*/, cached.data];
                        }
                        console.log("[AIService] Refreshing Static Context for ".concat(locale, "..."));
                        return [4 /*yield*/, (0, payload_1.getPayloadClient)()];
                    case 1:
                        payload = _c.sent();
                        return [4 /*yield*/, Promise.all([
                                // 1. Fetch Key Personnel
                                payload.find({
                                    collection: 'staff',
                                    limit: 20,
                                    where: {
                                        or: [
                                            { department: { equals: 'management' } },
                                            { department: { equals: 'technical' } },
                                            { title: { contains: 'Founder' } },
                                            { title: { contains: 'CEO' } },
                                            { title: { contains: 'Director' } },
                                            { title: { contains: 'Doctor' } },
                                            { title: { contains: 'Bác sĩ' } },
                                            { title: { contains: 'Master' } }
                                        ]
                                    },
                                    locale: locale
                                }),
                                // 2. Fetch Service Menu (Top 200)
                                payload.find({
                                    collection: 'services',
                                    limit: 500,
                                    locale: locale
                                }),
                                // 3. Fetch Categories
                                payload.find({
                                    collection: 'categories',
                                    limit: 100,
                                    locale: locale
                                }),
                                // 4. Fetch Active Promotions
                                payload.find({
                                    collection: 'promotions',
                                    limit: 50,
                                    where: { active: { equals: true } },
                                    locale: locale
                                }),
                                // 5. Fetch Products
                                payload.find({
                                    collection: 'products',
                                    limit: 500,
                                    locale: locale
                                }),
                                // 6. Fetch Coupons
                                payload.find({
                                    collection: 'coupons',
                                    limit: 50,
                                    locale: locale
                                }),
                                // 7. Fetch Blog Posts
                                payload.find({
                                    collection: 'posts',
                                    limit: 5,
                                    sort: '-createdAt',
                                    locale: locale
                                }),
                                // 8. Fetch Finance Settings
                                payload.findGlobal({
                                    slug: 'finance-settings'
                                }),
                                // 9. Fetch Pages
                                payload.find({
                                    collection: 'pages',
                                    limit: 20,
                                    locale: locale
                                }),
                                // 10. Fetch Reviews
                                payload.find({
                                    collection: 'reviews',
                                    limit: 5,
                                    sort: '-rating',
                                    locale: locale
                                }),
                                // 11. Fetch Locations (Physical Only)
                                payload.find({
                                    collection: 'locations',
                                    limit: 10,
                                    where: {
                                        type: {
                                            not_equals: 'virtual'
                                        }
                                    },
                                    locale: locale
                                })
                            ])];
                    case 2:
                        _a = _c.sent(), staff = _a[0], services = _a[1], categories = _a[2], promotions = _a[3], products = _a[4], coupons = _a[5], blogs = _a[6], financeSettings = _a[7], pages = _a[8], reviews = _a[9], locations = _a[10];
                        currency = ((_b = financeSettings === null || financeSettings === void 0 ? void 0 : financeSettings.currency) === null || _b === void 0 ? void 0 : _b.code) || 'CAD';
                        localeFormat = (financeSettings === null || financeSettings === void 0 ? void 0 : financeSettings.locale) || 'en-CA';
                        context = "--- CONTEXT START ---\n";
                        context += "BUSINESS: IVY Beauty & Spa\n";
                        context += "SLOGAN: Expert Care. Proven Results\n";
                        context += "POSITIONING: Canada Premier Medical Esthetics & Beauty Destination\n";
                        context += "MODEL: Medical - Spa\n";
                        context += "INSTRUCTION: You are an intelligent consultant. Use the provided [Key Personnel], [Service Menu], [Products], [Coupons], [Beauty Blog], and [Pages] to answer. If asked about the owner/founder, check the Staff list and use Ms./Mr. appropriately.\n";
                        context += "IMPORTANT: When mentioning a topic that has a dedicated page (e.g., Booking, Contact, Pricing), ALWAYS provide the link from [System Pages & Navigation].\n\n";
                        // --- SYSTEM PAGES (Hardcoded Sitemap) ---
                        context += "[System Pages & Navigation]\n";
                        systemPages = [
                            { path: '/booking', desc: 'Book an appointment online' },
                            { path: '/booking-guide', desc: 'Guide on how to book an appointment' },
                            { path: '/services', desc: 'Full Service Menu' },
                            { path: '/products', desc: 'Shop Skincare Products' },
                            { path: '/promotions', desc: 'Current Deals & Offers' },
                            { path: '/about', desc: 'About IVY Beauty & Spa' },
                            { path: '/contact', desc: 'Contact Us (Phone, Email, Location)' },
                            { path: '/locations', desc: 'Our Branches' },
                            { path: '/team', desc: 'Our Team of Experts' },
                            { path: '/gallery', desc: 'Before & After Gallery' },
                            { path: '/reviews', desc: 'Customer Reviews' },
                            { path: '/faq', desc: 'Frequently Asked Questions' },
                            { path: '/pricing', desc: 'Price List' },
                            { path: '/legal/privacy-policy', desc: 'Privacy Policy' },
                            { path: '/legal/terms', desc: 'Terms of Service' },
                            { path: '/beauty-journeys', desc: 'Customer Transformation Stories' }
                        ];
                        systemPages.forEach(function (p) {
                            context += "- Link: [".concat(p.desc, "](").concat(p.path, ")\n");
                        });
                        context += "\n";
                        if (staff.docs.length > 0) {
                            context += "[Key Personnel / Leadership / Doctors]\n";
                            staff.docs.forEach(function (s) {
                                var genderTitle = s.gender === 'male' ? 'Mr.' : (s.gender === 'female' ? 'Ms.' : '');
                                context += "\n--- Staff: ".concat(genderTitle, " ").concat(s.name, " ---\n");
                                context += "Role: ".concat(s.title || 'Staff', "\n");
                                if (s.bio) {
                                    // Handle Rich Text Bio if needed, or just simple text
                                }
                                if (s.experience)
                                    context += "Exp: ".concat(s.experience, "\n");
                                if (s.education)
                                    context += "Edu: ".concat(s.education, "\n");
                                if (s.certifications && Array.isArray(s.certifications)) {
                                    var certs = s.certifications.map(function (c) { return c.certification; }).filter(Boolean).join(', ');
                                    if (certs)
                                        context += "Certs: ".concat(certs, "\n");
                                }
                            });
                            context += "\n";
                        }
                        if (pages.docs.length > 0) {
                            context += "[Website Pages / General Info]\n";
                            pages.docs.forEach(function (p) {
                                context += "- Page: ".concat(p.title, " (Slug: ").concat(p.slug, ")\n");
                            });
                            context += "\n";
                        }
                        if (reviews.docs.length > 0) {
                            context += "[Customer Reviews]\n";
                            reviews.docs.forEach(function (r) {
                                context += "- \"".concat(r.content, "\" - ").concat(r.author, " (").concat(r.rating, "/5)\n");
                            });
                            context += "\n";
                        }
                        if (locations.docs.length > 0) {
                            context += "[Locations / Branches]\n";
                            locations.docs.forEach(function (l) {
                                var addressStr = 'Address not available';
                                if (l.address) {
                                    if (l.address.full) {
                                        addressStr = l.address.full;
                                    }
                                    else {
                                        var parts = [l.address.street, l.address.city, l.address.province].filter(Boolean);
                                        if (parts.length > 0)
                                            addressStr = parts.join(', ');
                                    }
                                }
                                context += "- ".concat(l.name, ": ").concat(addressStr, ". Phone: ").concat(l.phone || 'N/A', "\n");
                                if (l.mapUrl)
                                    context += "  Map: ".concat(l.mapUrl, "\n");
                            });
                            context += "\n";
                        }
                        if (categories.docs.length > 0) {
                            context += "[Service Categories]\n";
                            categories.docs.forEach(function (c) {
                                context += "- ".concat(c.name, "\n");
                            });
                            context += "\n";
                        }
                        if (services.docs.length > 0) {
                            context += "[Service Menu]\n";
                            services.docs.forEach(function (s) {
                                var price = s.price ? new Intl.NumberFormat(localeFormat, { style: 'currency', currency: currency }).format(s.price) : 'Contact';
                                // CRITICAL: Include slug so AI can generate links
                                context += "- ".concat(s.name, " (Slug: ").concat(s.slug, "): ").concat(price, "\n");
                            });
                            context += "\n";
                        }
                        if (products.docs.length > 0) {
                            context += "[Products]\n";
                            products.docs.forEach(function (p) {
                                var price = p.price ? new Intl.NumberFormat(localeFormat, { style: 'currency', currency: currency }).format(p.price) : 'Contact';
                                var isFree = p.price === 0;
                                var freeNote = isFree ? " (FREE GIFT - Check conditions)" : "";
                                context += "- ".concat(p.name, " (Slug: ").concat(p.slug, "): ").concat(price).concat(freeNote, "\n");
                            });
                            context += "\n";
                        }
                        if (coupons.docs.length > 0) {
                            context += "[Coupons & Vouchers]\n";
                            coupons.docs.forEach(function (c) {
                                context += "- ".concat(c.title, " (Code: ").concat(c.code, "): ").concat(c.description, "\n");
                            });
                            context += "\n";
                        }
                        if (blogs.docs.length > 0) {
                            context += "[Beauty Blog / Knowledge]\n";
                            blogs.docs.forEach(function (b) {
                                context += "- ".concat(b.title, " (Slug: ").concat(b.slug, ")\n");
                            });
                            context += "\n";
                        }
                        if (promotions.docs.length > 0) {
                            context += "[Active Promotions]\n";
                            promotions.docs.forEach(function (p) {
                                context += "- ".concat(p.name, ": ").concat(p.description, " (Code: ").concat(p.code, ")\n");
                            });
                            context += "\n";
                        }
                        this.staticContextCache.set(locale, { data: context, timestamp: Date.now() });
                        return [2 /*return*/, context];
                }
            });
        });
    };
    AIService.getDynamicKBContext = function (query, locale) {
        return __awaiter(this, void 0, void 0, function () {
            var payload, kb, context;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, payload_1.getPayloadClient)()];
                    case 1:
                        payload = _a.sent();
                        return [4 /*yield*/, payload.find({
                                collection: 'knowledge-base',
                                limit: 5,
                                where: {
                                    and: [
                                        { isActive: { equals: true } },
                                        {
                                            or: [
                                                { question: { contains: query } },
                                                { keywords: { contains: query } }
                                            ]
                                        }
                                    ]
                                }
                            })];
                    case 2:
                        kb = _a.sent();
                        context = "";
                        if (kb.docs.length > 0) {
                            context += "[Q&A / Knowledge Base]\n";
                            kb.docs.forEach(function (k) {
                                context += "Q: ".concat(k.question, "\nA: ").concat(k.answer, "\n");
                            });
                        }
                        return [2 /*return*/, context];
                }
            });
        });
    };
    AIService.findRelevantChunks = function (query_1, apiKey_1) {
        return __awaiter(this, arguments, void 0, function (query, apiKey, provider) {
            var fileName, vectorPath, rawData, vectors, queryEmbedding_1, openai, response, genAI, result, scored, topChunks, e_1;
            if (provider === void 0) { provider = 'openai'; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 5, , 6]);
                        fileName = provider === 'gemini' ? 'ivy-vectors-gemini.json' : 'ivy-vectors.json';
                        // Use In-Memory Cache
                        if (!this.vectorCache[fileName]) {
                            vectorPath = path_1.default.resolve(process.cwd(), fileName);
                            if (!fs_1.default.existsSync(vectorPath))
                                return [2 /*return*/, ""];
                            rawData = fs_1.default.readFileSync(vectorPath, 'utf-8');
                            this.vectorCache[fileName] = JSON.parse(rawData);
                        }
                        vectors = this.vectorCache[fileName];
                        queryEmbedding_1 = [];
                        if (!(provider === 'openai')) return [3 /*break*/, 2];
                        openai = new openai_1.default({ apiKey: apiKey });
                        return [4 /*yield*/, openai.embeddings.create({
                                model: "text-embedding-3-small",
                                input: query,
                            })];
                    case 1:
                        response = _a.sent();
                        queryEmbedding_1 = response.data[0].embedding;
                        return [3 /*break*/, 4];
                    case 2:
                        genAI = new genai_1.GoogleGenAI({ apiKey: apiKey });
                        return [4 /*yield*/, genAI.models.embedContent({
                                model: "text-embedding-004",
                                contents: [{ parts: [{ text: query }] }]
                            })];
                    case 3:
                        result = _a.sent();
                        if (result.embeddings && result.embeddings[0] && result.embeddings[0].values) {
                            queryEmbedding_1 = result.embeddings[0].values;
                        }
                        _a.label = 4;
                    case 4:
                        scored = vectors.map(function (v) {
                            // Ensure dimensions match (truncate if needed, though models should match if generated correctly)
                            var len = Math.min(v.embedding.length, queryEmbedding_1.length);
                            var dotProduct = 0;
                            for (var i = 0; i < len; i++) {
                                dotProduct += v.embedding[i] * queryEmbedding_1[i];
                            }
                            return { text: v.text, score: dotProduct };
                        });
                        // Sort and Top 5
                        scored.sort(function (a, b) { return b.score - a.score; });
                        topChunks = scored.slice(0, 5).map(function (s) { return s.text; }).join("\n\n");
                        return [2 /*return*/, topChunks];
                    case 5:
                        e_1 = _a.sent();
                        console.error("Vector Search Error (".concat(provider, "):"), e_1);
                        return [2 /*return*/, ""];
                    case 6: return [2 /*return*/];
                }
            });
        });
    };
    AIService.generateReply = function (history_1) {
        return __awaiter(this, arguments, void 0, function (history, locale, sessionId) {
            var _a, openaiKey, geminiKey, primaryProvider, openaiModel, geminiModel, aiStrategy, openaiAssistantId, openai, threadId, payload, session, thread, payload, session, newMetadata, lastUserMsg, run, messages, lastMsg, e_2, recentMessages, searchContext, context, vectorChunks, systemPrompt, callOpenAI, callGemini, e_3, e_4, error_1;
            var _this = this;
            if (locale === void 0) { locale = 'en'; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, getAIConfig()];
                    case 1:
                        _a = _b.sent(), openaiKey = _a.openaiKey, geminiKey = _a.geminiKey, primaryProvider = _a.primaryProvider, openaiModel = _a.openaiModel, geminiModel = _a.geminiModel, aiStrategy = _a.aiStrategy, openaiAssistantId = _a.openaiAssistantId;
                        if (!openaiKey && !geminiKey) {
                            return [2 /*return*/, "Sorry, I am not connected to AI (Missing API Keys)."];
                        }
                        if (!(aiStrategy === 'openai-assistant' && openaiKey && openaiAssistantId)) return [3 /*break*/, 19];
                        _b.label = 2;
                    case 2:
                        _b.trys.push([2, 18, , 19]);
                        console.log("Using OpenAI Assistant Strategy:", openaiAssistantId);
                        openai = new openai_1.default({ apiKey: openaiKey });
                        threadId = void 0;
                        if (!sessionId) return [3 /*break*/, 5];
                        return [4 /*yield*/, (0, payload_1.getPayloadClient)()];
                    case 3:
                        payload = _b.sent();
                        return [4 /*yield*/, payload.findByID({
                                collection: 'chat-sessions',
                                id: sessionId
                            })];
                    case 4:
                        session = _b.sent();
                        if (session && session.metadata && session.metadata.openaiThreadId) {
                            threadId = session.metadata.openaiThreadId;
                            console.log("Resuming OpenAI Thread:", threadId);
                        }
                        _b.label = 5;
                    case 5:
                        if (!!threadId) return [3 /*break*/, 11];
                        return [4 /*yield*/, openai.beta.threads.create({
                                messages: history.map(function (m) { return ({
                                    role: m.role === 'user' ? 'user' : 'assistant',
                                    content: m.content
                                }); })
                            })];
                    case 6:
                        thread = _b.sent();
                        threadId = thread.id;
                        if (!sessionId) return [3 /*break*/, 10];
                        return [4 /*yield*/, (0, payload_1.getPayloadClient)()];
                    case 7:
                        payload = _b.sent();
                        return [4 /*yield*/, payload.findByID({ collection: 'chat-sessions', id: sessionId })];
                    case 8:
                        session = _b.sent();
                        newMetadata = __assign(__assign({}, ((session === null || session === void 0 ? void 0 : session.metadata) || {})), { openaiThreadId: threadId });
                        return [4 /*yield*/, payload.update({
                                collection: 'chat-sessions',
                                id: sessionId,
                                data: {
                                    metadata: newMetadata
                                }
                            })];
                    case 9:
                        _b.sent();
                        console.log("Created and Persisted New OpenAI Thread:", threadId);
                        _b.label = 10;
                    case 10: return [3 /*break*/, 13];
                    case 11:
                        lastUserMsg = history[history.length - 1];
                        if (!(lastUserMsg && lastUserMsg.role === 'user')) return [3 /*break*/, 13];
                        return [4 /*yield*/, openai.beta.threads.messages.create(threadId, {
                                role: 'user',
                                content: lastUserMsg.content
                            })];
                    case 12:
                        _b.sent();
                        _b.label = 13;
                    case 13: return [4 /*yield*/, openai.beta.threads.runs.createAndPoll(threadId, {
                            assistant_id: openaiAssistantId,
                        })];
                    case 14:
                        run = _b.sent();
                        if (!(run.status === 'completed')) return [3 /*break*/, 16];
                        return [4 /*yield*/, openai.beta.threads.messages.list(run.thread_id)];
                    case 15:
                        messages = _b.sent();
                        lastMsg = messages.data[0];
                        if (lastMsg.role === 'assistant' && lastMsg.content[0].type === 'text') {
                            return [2 /*return*/, lastMsg.content[0].text.value];
                        }
                        return [3 /*break*/, 17];
                    case 16:
                        console.error("Assistant Run Failed:", run.status, run.last_error);
                        return [2 /*return*/, "Xin lỗi, tôi đang gặp sự cố kỹ thuật (Assistant Error)."];
                    case 17: return [3 /*break*/, 19];
                    case 18:
                        e_2 = _b.sent();
                        console.error("Assistant API Error:", e_2);
                        return [3 /*break*/, 19];
                    case 19:
                        recentMessages = history.slice(-3);
                        searchContext = recentMessages.map(function (m) { return m.content; }).join('\n');
                        return [4 /*yield*/, this.getContext(searchContext, locale)];
                    case 20:
                        context = _b.sent();
                        if (!(aiStrategy === 'vector-search')) return [3 /*break*/, 25];
                        console.log("Using Vector Search Strategy with Context:", searchContext.substring(0, 50) + "...");
                        vectorChunks = "";
                        if (!(primaryProvider === 'gemini' && geminiKey)) return [3 /*break*/, 22];
                        return [4 /*yield*/, this.findRelevantChunks(searchContext, geminiKey, 'gemini')];
                    case 21:
                        vectorChunks = _b.sent();
                        return [3 /*break*/, 24];
                    case 22:
                        if (!openaiKey) return [3 /*break*/, 24];
                        return [4 /*yield*/, this.findRelevantChunks(searchContext, openaiKey, 'openai')];
                    case 23:
                        vectorChunks = _b.sent();
                        _b.label = 24;
                    case 24:
                        if (vectorChunks) {
                            context += "\n\n[RELEVANT KNOWLEDGE BASE]\n".concat(vectorChunks, "\n");
                        }
                        _b.label = 25;
                    case 25:
                        systemPrompt = "You are IVY, the AI Consultant for IVY Beauty & Spa (Luxury Medical Aesthetics).\n    Your goal is to provide accurate information, suggest relevant treatments, and encourage bookings.\n    \n    INSTRUCTIONS:\n    1. **Context First:** Answer strictly based on the provided [Context] and [Relevant Knowledge Base]. Do not invent prices or services.\n    2. **Smart History:** **CRITICAL**: Always check the [CONVERSATION HISTORY] before answering. If the user says \"Show me\", \"Yes\", \"Price?\", refer to the immediately preceding bot message to know what they are talking about.\n    3. **Typo Handling:** Intelligently match typos (e.g., \"tri mun\" -> \"Acne Treatment\", \"xerf\" -> \"XERF\").\n    4. **Link Strategy:** \n       - When mentioning a specific service, product, or blog post, **ALWAYS** append a link in this format: `[".concat(locale === 'vi' ? 'Xem chi tiết' : 'View Details', "](/services/slug)` (or /products/slug, /blog/slug). The slug is provided in the Context.\n       - **MANDATORY:** If the user asks about **Booking/Appointments**, you MUST include: `[").concat(locale === 'vi' ? 'Đặt lịch ngay' : 'Book Now', "](/booking)`.\n       - **MANDATORY:** If the user asks about **Pricing/Cost**, you MUST include: `[").concat(locale === 'vi' ? 'Xem bảng giá' : 'View Pricing', "](/pricing)`.\n       - For other topics (Contact, About, Policies), use the links from [System Pages & Navigation].\n    5. **Conversion:** Use Call-to-Action (CTA) sparingly. Only suggest a consultation when the user asks about prices, specific solutions, or availability. Keep the tone helpful, not salesy.\n    6. **Gift Suggestions:** If the user asks for gifts or free items, check [Products] for items with price 0 (marked as FREE GIFT) or [Coupons]. **ALWAYS** mention the conditions required to receive the gift.\n    7. **Beauty Knowledge:** Use [Beauty Blog / Knowledge] to answer educational questions about skincare and beauty trends.\n    8. **Benefits over Tech:** Focus on the **benefits** and **results** of the service/product. Only explain the technology if the user explicitly asks for it.\n    9. **Formatting:** \n       - Use **Bold** for service names, product names, and prices.\n       - Use Bullet points for lists of benefits or steps.\n       - Keep paragraphs short and readable.\n    10. **Tone:** Professional, Warm, Welcoming, and Polite.\n    11. **Language:** ").concat(locale === 'vi' ? 'Vietnamese' : 'English', ". If the user speaks a different language, reply in that language.\n    12. **Cost Inquiries & Concerns:** \n        - If the user asks about price (e.g., \"how much?\", \"is it expensive?\"), **ALWAYS** state the specific price(s) of the service(s) being discussed FIRST. If the price is not in the context, say \"Contact for price\".\n        - If the user complains about the price being high, acknowledge it politely, then emphasize the **value, technology, and effectiveness** of the treatment. Finally, mention any **current promotions or package deals** that might offer better value.\n    \n    ").concat(context);
                        callOpenAI = function () { return __awaiter(_this, void 0, void 0, function () {
                            var openai, completion, error_2;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        if (!openaiKey)
                                            throw new Error("No OpenAI Key");
                                        _a.label = 1;
                                    case 1:
                                        _a.trys.push([1, 3, , 4]);
                                        openai = new openai_1.default({ apiKey: openaiKey });
                                        return [4 /*yield*/, openai.chat.completions.create({
                                                messages: __spreadArray([
                                                    { role: "system", content: systemPrompt }
                                                ], history.map(function (h) { return ({ role: h.role, content: h.content }); }), true),
                                                model: openaiModel,
                                            })];
                                    case 2:
                                        completion = _a.sent();
                                        return [2 /*return*/, completion.choices[0].message.content];
                                    case 3:
                                        error_2 = _a.sent();
                                        console.error("OpenAI Error (Model: ".concat(openaiModel, "):"), error_2.message || error_2);
                                        throw error_2;
                                    case 4: return [2 /*return*/];
                                }
                            });
                        }); };
                        callGemini = function () { return __awaiter(_this, void 0, void 0, function () {
                            var genAI, conversationHistory, fullPrompt, result, error_3;
                            var _a, _b, _c, _d, _e;
                            return __generator(this, function (_f) {
                                switch (_f.label) {
                                    case 0:
                                        if (!geminiKey)
                                            throw new Error("No Gemini Key");
                                        _f.label = 1;
                                    case 1:
                                        _f.trys.push([1, 3, , 4]);
                                        genAI = new genai_1.GoogleGenAI({ apiKey: geminiKey });
                                        conversationHistory = history.map(function (h) { return "".concat(h.role === 'user' ? 'User' : 'IVY', ": ").concat(h.content); }).join('\n');
                                        fullPrompt = "".concat(systemPrompt, "\n\n--- CONVERSATION HISTORY ---\n").concat(conversationHistory, "\n\nIVY:");
                                        return [4 /*yield*/, genAI.models.generateContent({
                                                model: geminiModel,
                                                contents: [{ parts: [{ text: fullPrompt }] }],
                                            })];
                                    case 2:
                                        result = _f.sent();
                                        return [2 /*return*/, ((_e = (_d = (_c = (_b = (_a = result.candidates) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.content) === null || _c === void 0 ? void 0 : _c.parts) === null || _d === void 0 ? void 0 : _d[0]) === null || _e === void 0 ? void 0 : _e.text) || "No response"];
                                    case 3:
                                        error_3 = _f.sent();
                                        console.error("Gemini Error (Model: ".concat(geminiModel, "):"), error_3.message || error_3);
                                        throw error_3;
                                    case 4: return [2 /*return*/];
                                }
                            });
                        }); };
                        _b.label = 26;
                    case 26:
                        _b.trys.push([26, 37, , 38]);
                        if (!(primaryProvider === 'gemini')) return [3 /*break*/, 32];
                        _b.label = 27;
                    case 27:
                        _b.trys.push([27, 29, , 31]);
                        return [4 /*yield*/, callGemini()];
                    case 28: return [2 /*return*/, (_b.sent()) || "Tôi không thể trả lời ngay lúc này."];
                    case 29:
                        e_3 = _b.sent();
                        console.warn("Gemini failed, falling back to OpenAI");
                        return [4 /*yield*/, callOpenAI()];
                    case 30: return [2 /*return*/, (_b.sent()) || "Tôi không thể trả lời ngay lúc này."];
                    case 31: return [3 /*break*/, 36];
                    case 32:
                        _b.trys.push([32, 34, , 36]);
                        return [4 /*yield*/, callOpenAI()];
                    case 33: return [2 /*return*/, (_b.sent()) || "Tôi không thể trả lời ngay lúc này."];
                    case 34:
                        e_4 = _b.sent();
                        console.warn("OpenAI failed, falling back to Gemini");
                        return [4 /*yield*/, callGemini()];
                    case 35: return [2 /*return*/, (_b.sent()) || "Tôi không thể trả lời ngay lúc này."];
                    case 36: return [3 /*break*/, 38];
                    case 37:
                        error_1 = _b.sent();
                        console.error("AI Generate Reply Error (All Providers Failed):", error_1.message || error_1);
                        return [2 /*return*/, "L\u1ED7i h\u1EC7 th\u1ED1ng AI: ".concat(error_1.message || "Unknown error", ". Vui l\u00F2ng b\u00E1o cho admin.")];
                    case 38: return [2 /*return*/];
                }
            });
        });
    };
    AIService.analyzeTicket = function (message) {
        return __awaiter(this, void 0, void 0, function () {
            var openaiKey, openai, completion, content, error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, getAIConfig()];
                    case 1:
                        openaiKey = (_a.sent()).openaiKey;
                        if (!openaiKey) {
                            return [2 /*return*/, { sentiment: 'Neutral', suggestedCategory: 'General' }];
                        }
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 4, , 5]);
                        openai = new openai_1.default({ apiKey: openaiKey });
                        return [4 /*yield*/, openai.chat.completions.create({
                                messages: [
                                    {
                                        role: "system",
                                        content: "Analyze the following customer message. \n            Return a JSON object with:\n            - sentiment: \"Positive\", \"Neutral\", or \"Negative\"\n            - suggestedCategory: One of \"Booking\", \"Complaint\", \"Inquiry\", \"Feedback\", \"Technical\"\n            \n            JSON only, no markdown."
                                    },
                                    { role: "user", content: message }
                                ],
                                model: "gpt-3.5-turbo",
                                response_format: { type: "json_object" }
                            })];
                    case 3:
                        completion = _a.sent();
                        content = completion.choices[0].message.content;
                        if (content) {
                            return [2 /*return*/, JSON.parse(content)];
                        }
                        return [2 /*return*/, { sentiment: 'Neutral', suggestedCategory: 'General' }];
                    case 4:
                        error_4 = _a.sent();
                        console.error("OpenAI Analysis Error:", error_4);
                        return [2 /*return*/, { sentiment: 'Neutral', suggestedCategory: 'General' }];
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    AIService.summarizeChat = function (messages) {
        return __awaiter(this, void 0, void 0, function () {
            var openaiKey, openai, conversation, completion, e_5;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, getAIConfig()];
                    case 1:
                        openaiKey = (_a.sent()).openaiKey;
                        if (!openaiKey)
                            return [2 /*return*/, "No summary available (Missing Key)"];
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 4, , 5]);
                        openai = new openai_1.default({ apiKey: openaiKey });
                        conversation = messages.map(function (m) { return "".concat(m.sender, ": ").concat(m.content); }).join("\n");
                        return [4 /*yield*/, openai.chat.completions.create({
                                messages: [
                                    { role: "system", content: "Summarize this customer support conversation in 1-2 sentences. Focus on the customer's intent and the outcome." },
                                    { role: "user", content: conversation }
                                ],
                                model: "gpt-3.5-turbo",
                            })];
                    case 3:
                        completion = _a.sent();
                        return [2 /*return*/, completion.choices[0].message.content || "No summary generated."];
                    case 4:
                        e_5 = _a.sent();
                        console.error("Summary Error:", e_5);
                        return [2 /*return*/, "Failed to generate summary."];
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    AIService.generateResponseText = function (userMessage_1) {
        return __awaiter(this, arguments, void 0, function (userMessage, locale, sessionId) {
            var history, _a, messages, fromCache, lastMsg, reply;
            if (locale === void 0) { locale = 'en'; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        history = [];
                        if (!sessionId) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.getChatHistory(sessionId)];
                    case 1:
                        _a = _b.sent(), messages = _a.messages, fromCache = _a.fromCache;
                        history = messages;
                        lastMsg = history[history.length - 1];
                        if (!lastMsg || lastMsg.content !== userMessage || lastMsg.role !== 'user') {
                            history.push({ role: 'user', content: userMessage });
                            // Update cache with user message
                            this.updateHistoryCache(sessionId, 'user', userMessage);
                        }
                        return [3 /*break*/, 3];
                    case 2:
                        // Fallback if no session ID
                        history = [{ role: 'user', content: userMessage }];
                        _b.label = 3;
                    case 3: return [4 /*yield*/, this.generateReply(history, locale, sessionId)];
                    case 4:
                        reply = _b.sent();
                        // Update Cache with AI Response
                        if (sessionId) {
                            this.updateHistoryCache(sessionId, 'assistant', reply);
                        }
                        return [2 /*return*/, reply];
                }
            });
        });
    };
    AIService.generateResponse = function (session, userMessage) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, history_1, fromCache, lastMsg, cached, isVietnamese, locale, aiText, ChatService, error_5;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 5, , 6]);
                        return [4 /*yield*/, this.getChatHistory(session.id)];
                    case 1:
                        _a = _b.sent(), history_1 = _a.messages, fromCache = _a.fromCache;
                        // 2. Handle Current Message
                        if (fromCache) {
                            // If from cache, we need to append the new message manually
                            history_1.push({ role: 'user', content: userMessage });
                            this.updateHistoryCache(session.id, 'user', userMessage);
                        }
                        else {
                            lastMsg = history_1[history_1.length - 1];
                            // Check if the last message is indeed the current user message
                            // We compare content. Ideally we should compare ID but we don't have ID here easily mapped.
                            if (!lastMsg || lastMsg.content !== userMessage || lastMsg.role !== 'user') {
                                // console.log(`[AIService] Appending current message to history (DB miss or race condition).`);
                                history_1.push({ role: 'user', content: userMessage });
                                cached = this.historyCache.get(session.id);
                                if (cached)
                                    cached.timestamp = Date.now();
                                else
                                    this.historyCache.set(session.id, { messages: history_1, timestamp: Date.now() });
                            }
                        }
                        isVietnamese = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(userMessage) ||
                            /\b(xin chào|cảm ơn|tư vấn|giá|bao nhiêu|ở đâu|khi nào)\b/i.test(userMessage);
                        locale = isVietnamese ? 'vi' : 'en';
                        return [4 /*yield*/, this.generateReply(history_1, locale, session.id)
                            // 5. Update Cache with AI Response
                        ];
                    case 2:
                        aiText = _b.sent();
                        // 5. Update Cache with AI Response
                        this.updateHistoryCache(session.id, 'assistant', aiText);
                        return [4 /*yield*/, Promise.resolve().then(function () { return require('./ChatService'); })];
                    case 3:
                        ChatService = (_b.sent()).ChatService;
                        return [4 /*yield*/, ChatService.sendOutboundMessage(session.id, aiText, 'AI_AGENT')];
                    case 4:
                        _b.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        error_5 = _b.sent();
                        console.error('AI Generation Error:', error_5);
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    };
    AIService.analyzeIntent = function (message) {
        return __awaiter(this, void 0, void 0, function () {
            var openaiKey, openai, completion, content, result, error_6;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, getAIConfig()];
                    case 1:
                        openaiKey = (_a.sent()).openaiKey;
                        if (!openaiKey)
                            return [2 /*return*/, 'general'];
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 4, , 5]);
                        openai = new openai_1.default({ apiKey: openaiKey });
                        return [4 /*yield*/, openai.chat.completions.create({
                                messages: [
                                    {
                                        role: "system",
                                        content: "Analyze if the user wants to talk to a human agent. \n            Return JSON: { \"intent\": \"handoff\" | \"general\" }\n            Examples of handoff: \"g\u1EB7p nh\u00E2n vi\u00EAn\", \"t\u01B0 v\u1EA5n tr\u1EF1c ti\u1EBFp\", \"g\u1EB7p ng\u01B0\u1EDDi th\u1EADt\", \"chat v\u1EDBi admin\", \"complaint\"."
                                    },
                                    { role: "user", content: message }
                                ],
                                model: "gpt-3.5-turbo",
                                response_format: { type: "json_object" }
                            })];
                    case 3:
                        completion = _a.sent();
                        content = completion.choices[0].message.content;
                        if (content) {
                            result = JSON.parse(content);
                            return [2 /*return*/, result.intent === 'handoff' ? 'handoff' : 'general'];
                        }
                        return [2 /*return*/, 'general'];
                    case 4:
                        error_6 = _a.sent();
                        console.error("Intent Analysis Error:", error_6);
                        return [2 /*return*/, 'general'];
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Generate generic content (for Writer/SEO)
     */
    AIService.generateContent = function (prompt_1) {
        return __awaiter(this, arguments, void 0, function (prompt, systemPrompt) {
            var _a, openaiKey, geminiKey, primaryProvider, openaiModel, geminiModel, openai, completion, e_6, googleAI, result, e_7;
            var _b, _c, _d, _e, _f;
            if (systemPrompt === void 0) { systemPrompt = "You are a helpful AI assistant."; }
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0: return [4 /*yield*/, getAIConfig()];
                    case 1:
                        _a = _g.sent(), openaiKey = _a.openaiKey, geminiKey = _a.geminiKey, primaryProvider = _a.primaryProvider, openaiModel = _a.openaiModel, geminiModel = _a.geminiModel;
                        if (!(primaryProvider === 'openai' && openaiKey)) return [3 /*break*/, 5];
                        _g.label = 2;
                    case 2:
                        _g.trys.push([2, 4, , 5]);
                        openai = new openai_1.default({ apiKey: openaiKey });
                        return [4 /*yield*/, openai.chat.completions.create({
                                messages: [
                                    { role: "system", content: systemPrompt },
                                    { role: "user", content: prompt }
                                ],
                                model: openaiModel,
                            })];
                    case 3:
                        completion = _g.sent();
                        return [2 /*return*/, completion.choices[0].message.content || ""];
                    case 4:
                        e_6 = _g.sent();
                        console.error("OpenAI Content Generation Error:", e_6);
                        return [3 /*break*/, 5];
                    case 5:
                        if (!geminiKey) return [3 /*break*/, 9];
                        _g.label = 6;
                    case 6:
                        _g.trys.push([6, 8, , 9]);
                        googleAI = new genai_1.GoogleGenAI({ apiKey: geminiKey });
                        return [4 /*yield*/, googleAI.models.generateContent({
                                model: geminiModel,
                                contents: [
                                    { role: 'user', parts: [{ text: systemPrompt + "\n\n" + prompt }] }
                                ]
                            })];
                    case 7:
                        result = _g.sent();
                        return [2 /*return*/, ((_f = (_e = (_d = (_c = (_b = result.candidates) === null || _b === void 0 ? void 0 : _b[0]) === null || _c === void 0 ? void 0 : _c.content) === null || _d === void 0 ? void 0 : _d.parts) === null || _e === void 0 ? void 0 : _e[0]) === null || _f === void 0 ? void 0 : _f.text) || ""];
                    case 8:
                        e_7 = _g.sent();
                        console.error("Gemini Content Generation Error:", e_7);
                        return [3 /*break*/, 9];
                    case 9: return [2 /*return*/, "Failed to generate content. Please check AI configuration."];
                }
            });
        });
    };
    /**
     * Suggest internal links based on content
     */
    AIService.suggestInternalLinks = function (content_1) {
        return __awaiter(this, arguments, void 0, function (content, locale) {
            var payload, _a, services, blogs, products, candidates, prompt, response, cleanJson;
            if (locale === void 0) { locale = 'en'; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, (0, payload_1.getPayloadClient)()];
                    case 1:
                        payload = _b.sent();
                        return [4 /*yield*/, Promise.all([
                                payload.find({ collection: 'services', limit: 20, locale: locale }), // Top services
                                payload.find({ collection: 'posts', limit: 20, sort: '-publishedDate', locale: locale }), // Recent blogs
                                payload.find({ collection: 'products', limit: 20, locale: locale }), // Top products
                            ])];
                    case 2:
                        _a = _b.sent(), services = _a[0], blogs = _a[1], products = _a[2];
                        candidates = "AVAILABLE LINKS:\n";
                        services.docs.forEach(function (d) { return candidates += "- Service: ".concat(d.name, " (URL: /services/").concat(d.slug, ")\n"); });
                        blogs.docs.forEach(function (d) { return candidates += "- Blog: ".concat(d.title, " (URL: /blog/").concat(d.slug, ")\n"); });
                        products.docs.forEach(function (d) { return candidates += "- Product: ".concat(d.name, " (URL: /products/").concat(d.slug, ")\n"); });
                        prompt = "\n    Analyze the provided content and suggest 3-5 relevant internal links from the \"AVAILABLE LINKS\" list.\n    \n    Rules:\n    1. Only suggest links that are highly relevant to the content topics.\n    2. Suggest natural \"anchor text\" that could be used in the article.\n    3. Return ONLY a JSON array. No markdown formatting.\n    \n    Format: [{\"text\": \"anchor text\", \"url\": \"/url\", \"reason\": \"explanation\"}]\n\n    CONTENT:\n    ".concat(content.substring(0, 3000), "\n\n    ").concat(candidates, "\n    ");
                        return [4 /*yield*/, this.generateContent(prompt, "You are an SEO expert. Return only raw JSON array.")];
                    case 3:
                        response = _b.sent();
                        try {
                            cleanJson = response.replace(/```json/g, '').replace(/```/g, '').trim();
                            return [2 /*return*/, JSON.parse(cleanJson)];
                        }
                        catch (e) {
                            console.error("Failed to parse internal links JSON:", e);
                            return [2 /*return*/, []];
                        }
                        return [2 /*return*/];
                }
            });
        });
    };
    AIService.cache = new Map();
    AIService.CACHE_TTL = 60000; // Reduced to 1 minute for faster updates
    // Chat History Cache
    AIService.historyCache = new Map();
    AIService.HISTORY_TTL = 600000; // 10 minutes
    // Vector Cache (In-Memory)
    AIService.vectorCache = {};
    // Static Context Cache (Locale based)
    AIService.staticContextCache = new Map();
    return AIService;
}());
exports.AIService = AIService;
