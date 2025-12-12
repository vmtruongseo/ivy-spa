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
Object.defineProperty(exports, "__esModule", { value: true });
var db_mongodb_1 = require("@payloadcms/db-mongodb");
var richtext_lexical_1 = require("@payloadcms/richtext-lexical");
// import { slateEditor } from '@payloadcms/richtext-slate'
var plugin_seo_1 = require("@payloadcms/plugin-seo");
var payload_1 = require("payload");
var email_nodemailer_1 = require("@payloadcms/email-nodemailer");
var path_1 = require("path");
var url_1 = require("url");
var Users_1 = require("./collections/Users");
var Media_1 = require("./src/modules/content/collections/Media");
// import Services from './collections/Services' // Moved to Modular
var Services_1 = require("./src/modules/service-ops/collections/Services");
var Packages_1 = require("./src/modules/service-ops/collections/Packages");
var Categories_1 = require("./src/modules/content/collections/Categories");
var Products_1 = require("./src/modules/sales/collections/Products");
var Reviews_1 = require("./src/modules/content/collections/Reviews");
var Staff_1 = require("./collections/Staff");
var Locations_1 = require("./src/modules/core/collections/Locations");
var Posts_1 = require("./src/modules/content/collections/Posts");
// import BlogCategories from './collections/BlogCategories' // Replaced by Categories
var Videos_1 = require("./src/modules/content/collections/Videos");
var Galleries_1 = require("./src/modules/content/collections/Galleries");
var Promotions_1 = require("./src/modules/marketing/collections/Promotions");
// import BeautyJourneys from './collections/BeautyJourneys' // Replaced by Modular BeautyJourneys
var BeautyJourneys_1 = require("./src/modules/crm/collections/BeautyJourneys");
var Customers_1 = require("./src/modules/crm/collections/Customers");
var Surveys_1 = require("./src/modules/crm/collections/Surveys");
// import Aftercare from './collections/Aftercare' // Replaced by TreatmentInstructions
var Instructions_1 = require("./src/modules/content/collections/Instructions");
var ConsentForms_1 = require("./src/modules/service-ops/collections/ConsentForms");
var FAQs_1 = require("./src/modules/content/collections/FAQs");
// import Orders from './collections/Orders' // Replaced by Modular Orders
var Orders_1 = require("./src/modules/sales/collections/Orders");
var PurchaseOrders_1 = require("./src/modules/sales/collections/PurchaseOrders");
var Coupons_1 = require("./src/modules/marketing/collections/Coupons");
var Vouchers_1 = require("./src/modules/marketing/collections/Vouchers");
var Campaigns_1 = require("./src/modules/marketing/collections/Campaigns");
var CampaignLogs_1 = require("./src/modules/marketing/collections/CampaignLogs");
var Popups_1 = require("./src/modules/marketing/collections/Popups");
var MarketingTemplates_1 = require("./src/modules/marketing/collections/MarketingTemplates");
var Bookings_1 = require("./src/modules/service-ops/collections/Bookings");
var Attendance_1 = require("./src/modules/service-ops/collections/Attendance");
var Payrolls_1 = require("./src/modules/service-ops/collections/Payrolls");
var LeaveRequests_1 = require("./src/modules/service-ops/collections/LeaveRequests");
var PaymentMethods_1 = require("./src/modules/sales/collections/PaymentMethods");
var ShippingMethods_1 = require("./src/modules/sales/collections/ShippingMethods");
var KnowledgeBase_1 = require("./src/modules/support/collections/KnowledgeBase");
var ChatSessions_1 = require("./src/modules/support/collections/ChatSessions");
var ChatMessages_1 = require("./src/modules/support/collections/ChatMessages");
var CookieConsentLogs_1 = require("./collections/CookieConsentLogs");
var InternalChats_1 = require("./src/modules/support/collections/InternalChats");
var ChannelConfigs_1 = require("./src/modules/support/collections/ChannelConfigs");
var CannedResponses_1 = require("./src/modules/support/collections/CannedResponses");
var SupportSettings_1 = require("./src/modules/support/globals/SupportSettings");
var TreatmentRecords_1 = require("./src/modules/emr/collections/TreatmentRecords");
var TreatmentCourses_1 = require("./src/modules/emr/collections/TreatmentCourses");
var SignedConsents_1 = require("./src/modules/service-ops/collections/SignedConsents");
var CommissionRecords_1 = require("./src/modules/service-ops/collections/CommissionRecords");
var TipRecords_1 = require("./src/modules/sales/collections/TipRecords");
var CommissionSettings_1 = require("./src/modules/service-ops/globals/CommissionSettings");
var TipSettings_1 = require("./src/modules/sales/globals/TipSettings");
var PushSubscriptions_1 = require("./src/modules/core/collections/PushSubscriptions");
var ContactSubmissions_1 = require("./collections/ContactSubmissions");
var Pages_1 = require("./src/modules/content/collections/Pages");
var Blocks_1 = require("./src/modules/content/collections/Blocks");
var Notifications_1 = require("./src/modules/core/collections/Notifications");
var ConsentLogs_1 = require("./src/modules/core/collections/ConsentLogs");
var Navigation_1 = require("./src/modules/core/collections/Navigation");
var Roles_1 = require("./src/modules/core/collections/Roles");
var NotificationSettings_1 = require("./collections/NotificationSettings");
var GeneralSettings_1 = require("./collections/GeneralSettings");
var Suppliers_1 = require("./src/modules/sales/collections/Suppliers");
// import InventoryItems from './collections/InventoryItems'
var StockLevels_1 = require("./src/modules/sales/collections/StockLevels");
var StockMovements_1 = require("./src/modules/sales/collections/StockMovements");
var Partners_1 = require("./collections/Partners");
var Expenses_1 = require("./src/modules/analytics/collections/Expenses");
var CashDrawers_1 = require("./src/modules/sales/collections/CashDrawers");
var Rosters_1 = require("./src/modules/service-ops/collections/Rosters");
var PerformanceReviews_1 = require("./collections/PerformanceReviews");
var sendBookingEmailTask_1 = require("./src/modules/service-ops/tasks/sendBookingEmailTask");
var archiveNotificationsTask_1 = require("./src/modules/core/tasks/archiveNotificationsTask");
var cleanupOrphanedMediaTask_1 = require("./src/modules/core/tasks/cleanupOrphanedMediaTask");
var sendOrderConfirmationTask_1 = require("./src/modules/sales/tasks/sendOrderConfirmationTask");
var sendLowStockEmailTask_1 = require("./src/modules/sales/tasks/sendLowStockEmailTask");
var backupDatabaseTask_1 = require("./src/modules/core/tasks/backupDatabaseTask");
var syncAIKnowledgeTask_1 = require("./src/modules/core/tasks/syncAIKnowledgeTask");
var cleanupOldJobsTask_1 = require("./src/modules/core/tasks/cleanupOldJobsTask");
// import BeforeDashboard from './components/payload/BeforeDashboard'
// import Login from './components/payload/Login'
var sharp_1 = require("sharp");
var ClinicalSettings_1 = require("./src/modules/emr/globals/ClinicalSettings");
var FinanceSettings_1 = require("./src/modules/core/globals/FinanceSettings");
var IntegrationSettings_1 = require("./src/modules/integrations/globals/IntegrationSettings");
var ModuleConfig_1 = require("./src/modules/core/globals/ModuleConfig");
var HrSettings_1 = require("./src/modules/service-ops/globals/HrSettings");
var InventorySettings_1 = require("./src/modules/sales/globals/InventorySettings");
var MarketingSettings_1 = require("./src/modules/marketing/globals/MarketingSettings");
var HomePage_1 = require("./src/modules/content/globals/HomePage");
var AISettings_1 = require("./src/modules/support/globals/AISettings");
var AssistantSyncHistory_1 = require("./src/modules/support/collections/AssistantSyncHistory");
var AICostMetrics_1 = require("./src/modules/support/collections/AICostMetrics");
var AuditLog_1 = require("./src/modules/support/collections/AuditLog");
// New Collections
var Rooms_1 = require("./src/modules/service-ops/collections/Rooms");
var Memberships_1 = require("./src/modules/crm/collections/Memberships");
var LoyaltyPoints_1 = require("./src/modules/crm/collections/LoyaltyPoints");
var Prescriptions_1 = require("./src/modules/emr/collections/Prescriptions");
var Invoices_1 = require("./src/modules/sales/collections/Invoices");
var Payments_1 = require("./src/modules/sales/collections/Payments");
var Transactions_1 = require("./src/modules/sales/collections/Transactions");
var Tickets_1 = require("./src/modules/support/collections/Tickets");
var filename = (0, url_1.fileURLToPath)(import.meta.url);
var dirname = path_1.default.dirname(filename);
exports.default = (0, payload_1.buildConfig)({
    cookiePrefix: 'ivy-spa',
    admin: {
        user: Users_1.default.slug,
        importMap: {
            baseDir: path_1.default.resolve(dirname),
        },
        components: {
            afterNavLinks: [
                '/src/modules/support/components/SyncAIButton#default'
            ],
            views: {
                PackageBuilder: {
                    Component: '/src/modules/service-ops/components/PackageBuilder#default',
                    path: '/packages/create',
                },
            },
            // graphics: {
            //   Icon: Icon as any,
            //   Logo: Logo as any,
            // },
        },
    },
    collections: [
        Users_1.default,
        Roles_1.Roles,
        Media_1.default,
        Services_1.default,
        Packages_1.default,
        Categories_1.default,
        Products_1.default,
        Reviews_1.default,
        Staff_1.default,
        Locations_1.default,
        Posts_1.default,
        Videos_1.default,
        Galleries_1.default,
        Promotions_1.default,
        BeautyJourneys_1.default,
        Customers_1.default,
        Surveys_1.default,
        // Aftercare,
        Instructions_1.default, // Updated 2025-12-09
        ConsentForms_1.default,
        ContactSubmissions_1.ContactSubmissions,
        Pages_1.Pages,
        Blocks_1.Blocks,
        FAQs_1.default,
        Navigation_1.Navigation,
        Orders_1.default,
        PurchaseOrders_1.default,
        Coupons_1.default,
        Vouchers_1.default,
        Campaigns_1.default,
        CampaignLogs_1.default,
        Popups_1.default,
        MarketingTemplates_1.default,
        Bookings_1.default,
        Attendance_1.default,
        Payrolls_1.default,
        LeaveRequests_1.default,
        PaymentMethods_1.default,
        ShippingMethods_1.default,
        CommissionRecords_1.CommissionRecords,
        TipRecords_1.TipRecords,
        KnowledgeBase_1.default,
        ChatSessions_1.default,
        ChatMessages_1.default,
        CookieConsentLogs_1.CookieConsentLogs,
        InternalChats_1.default,
        ChannelConfigs_1.default,
        CannedResponses_1.default,
        AssistantSyncHistory_1.AssistantSyncHistory, // Phase 2: AI Configuration Management
        AICostMetrics_1.AICostMetrics, // Phase 6: AI Cost Tracking & Analytics
        AuditLog_1.AuditLog, // Phase 6: Audit Logging (Replaced old AuditLogs collection)
        TreatmentRecords_1.default,
        TreatmentCourses_1.default,
        SignedConsents_1.default,
        PushSubscriptions_1.PushSubscriptions,
        Notifications_1.Notifications,
        ConsentLogs_1.ConsentLogs,
        Suppliers_1.default,
        // InventoryItems, // Removed
        StockLevels_1.default,
        StockMovements_1.default,
        Partners_1.default,
        Expenses_1.default,
        CashDrawers_1.default,
        Rosters_1.default,
        PerformanceReviews_1.default,
        // New Collections
        Rooms_1.default,
        Memberships_1.default,
        LoyaltyPoints_1.default,
        Prescriptions_1.default,
        Invoices_1.default,
        Payments_1.default,
        Transactions_1.default,
        Tickets_1.default,
    ],
    globals: [
        GeneralSettings_1.default,
        NotificationSettings_1.default,
        ClinicalSettings_1.default,
        FinanceSettings_1.default,
        IntegrationSettings_1.default,
        ModuleConfig_1.default,
        CommissionSettings_1.CommissionSettings,
        TipSettings_1.TipSettings,
        HrSettings_1.default,
        InventorySettings_1.default,
        MarketingSettings_1.default,
        SupportSettings_1.default,
        HomePage_1.HomePage,
        AISettings_1.AISettings,
    ],
    jobs: {
        access: {
            run: function (_a) {
                var req = _a.req;
                // Allow logged in users to run jobs
                if (req.user)
                    return true;
                return false;
            },
        },
        tasks: [
            sendBookingEmailTask_1.sendBookingEmailTask,
            sendOrderConfirmationTask_1.sendOrderConfirmationTask,
            sendLowStockEmailTask_1.sendLowStockEmailTask,
            archiveNotificationsTask_1.archiveNotificationsTask,
            cleanupOrphanedMediaTask_1.cleanupOrphanedMediaTask,
            backupDatabaseTask_1.backupDatabaseTask,
            syncAIKnowledgeTask_1.syncAIKnowledgeTask,
            cleanupOldJobsTask_1.cleanupOldJobsTask,
        ],
        deleteJobOnComplete: false, // Keep jobs history for debugging
        jobsCollectionOverrides: function (_a) {
            var defaultJobsCollection = _a.defaultJobsCollection;
            return __assign(__assign({}, defaultJobsCollection), { admin: __assign(__assign({}, defaultJobsCollection.admin), { group: 'Admin', hidden: false }) });
        },
    },
    graphQL: {
        disable: true,
    },
    plugins: [
        (0, plugin_seo_1.seoPlugin)({
            collections: ['services', 'products', 'posts', 'promotions', 'beauty-journeys'],
            uploadsCollection: 'media',
            generateTitle: function (_a) {
                var _b, _c;
                var doc = _a.doc;
                return "IVY Beauty & Spa - ".concat(((_b = doc === null || doc === void 0 ? void 0 : doc.title) === null || _b === void 0 ? void 0 : _b.value) || ((_c = doc === null || doc === void 0 ? void 0 : doc.name) === null || _c === void 0 ? void 0 : _c.value) || (doc === null || doc === void 0 ? void 0 : doc.title) || (doc === null || doc === void 0 ? void 0 : doc.name) || 'Page');
            },
            generateDescription: function (_a) {
                var _b, _c;
                var doc = _a.doc;
                return ((_b = doc === null || doc === void 0 ? void 0 : doc.excerpt) === null || _b === void 0 ? void 0 : _b.value) || ((_c = doc === null || doc === void 0 ? void 0 : doc.description) === null || _c === void 0 ? void 0 : _c.value) || (doc === null || doc === void 0 ? void 0 : doc.excerpt) || (doc === null || doc === void 0 ? void 0 : doc.description) || '';
            },
        }),
    ],
    editor: (0, richtext_lexical_1.lexicalEditor)({}),
    localization: {
        locales: ['en', 'vi'],
        defaultLocale: 'en',
        fallback: true,
    },
    secret: process.env.PAYLOAD_SECRET || 'ivyspa_secret_key_2025',
    typescript: {
        outputFile: path_1.default.resolve(dirname, 'payload-types.ts'),
    },
    db: (0, db_mongodb_1.mongooseAdapter)({
        url: (function () {
            var connectionString = process.env.MONGODB_URI || process.env.DATABASE_URI;
            console.log('--- DB CONNECTION DEBUG ---');
            console.log('NODE_ENV:', process.env.NODE_ENV);
            console.log('DATABASE_URI present:', !!process.env.DATABASE_URI);
            console.log('MONGODB_URI present:', !!process.env.MONGODB_URI);
            console.log('Available Env Keys:', Object.keys(process.env).filter(function (k) { return !k.includes('SECRET') && !k.includes('KEY') && !k.includes('TOKEN'); }));
            console.log('---------------------------');
            if (connectionString) {
                return connectionString;
            }
            if (process.env.NODE_ENV === 'production') {
                console.error('❌ ERROR: Database connection string is missing in Production build.');
                console.error('   Please add MONGODB_URI to your Vercel Environment Variables.');
                console.error('   Current NODE_ENV:', process.env.NODE_ENV);
                console.error('   Available Env Keys:', Object.keys(process.env).filter(function (k) { return !k.includes('SECRET') && !k.includes('KEY') && !k.includes('TOKEN'); }));
                // Fallback to prevent build crash if possible, but it will likely fail connection
                // Throwing error is better to stop bad deployment
                throw new Error('❌ DATABASE_URI or MONGODB_URI is missing in Vercel Environment Variables');
            }
            return 'mongodb://localhost:27017/ivyspa-cms';
        })(),
        connectOptions: {
            family: 4, // Force IPv4 to avoid issues with IPv6 in some environments (Railway/Atlas)
        },
    }),
    email: (0, email_nodemailer_1.nodemailerAdapter)({
        defaultFromAddress: 'no-reply@ivybeautyspa.com',
        defaultFromName: 'IVY Beauty & Spa',
        // Explicitly configure transport to avoid automatic Ethereal account creation
        skipVerify: true,
        transport: {
            host: 'smtp.example.com',
            port: 587,
            secure: false,
            auth: {
                user: 'user',
                pass: 'pass',
            },
        },
    }),
    sharp: sharp_1.default,
});
