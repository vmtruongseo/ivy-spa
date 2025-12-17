import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
// import { slateEditor } from '@payloadcms/richtext-slate'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { buildConfig } from 'payload'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import path from 'path'
import { fileURLToPath } from 'url'

import Users from './collections/Users'
import Media from './src/modules/content/collections/Media'
// import Services from './collections/Services' // Moved to Modular
import Services from './src/modules/service-ops/collections/Services'
import Packages from './src/modules/service-ops/collections/Packages'
import Categories from './src/modules/content/collections/Categories'
import Products from './src/modules/sales/collections/Products'
import Reviews from './src/modules/content/collections/Reviews'
import Staff from './collections/Staff'
import Locations from './src/modules/core/collections/Locations'
import Posts from './src/modules/content/collections/Posts'
// import BlogCategories from './collections/BlogCategories' // Replaced by Categories
import Videos from './src/modules/content/collections/Videos'
import Galleries from './src/modules/content/collections/Galleries'
import Promotions from './src/modules/marketing/collections/Promotions'
// import BeautyJourneys from './collections/BeautyJourneys' // Replaced by Modular BeautyJourneys
import BeautyJourneys from './src/modules/crm/collections/BeautyJourneys'
import Customers from './src/modules/crm/collections/Customers'
import Segments from './src/modules/crm/collections/Segments'
import CommunicationChannels from './src/modules/crm/collections/CommunicationChannels'
import Surveys from './src/modules/crm/collections/Surveys'
// import Aftercare from './collections/Aftercare' // Replaced by TreatmentInstructions
import Instructions from './src/modules/content/collections/Instructions'
import ConsentForms from './src/modules/service-ops/collections/ConsentForms'
import FAQs from './src/modules/content/collections/FAQs'
// import Orders from './collections/Orders' // Replaced by Modular Orders
import Orders from './src/modules/sales/collections/Orders'
import PurchaseOrders from './src/modules/sales/collections/PurchaseOrders'
import Coupons from './src/modules/marketing/collections/Coupons'
import Vouchers from './src/modules/marketing/collections/Vouchers'
import Campaigns from './src/modules/marketing/collections/Campaigns'
import CampaignLogs from './src/modules/marketing/collections/CampaignLogs'
import Popups from './src/modules/marketing/collections/Popups'
import MarketingTemplates from './src/modules/marketing/collections/MarketingTemplates'
import NotificationTemplates from './src/modules/core/collections/NotificationTemplates'
import ReputationLogs from './src/modules/marketing/collections/ReputationLogs'
import SocialFeeds from './src/modules/marketing/collections/SocialFeeds'
import Bookings from './src/modules/service-ops/collections/Bookings'
import Attendance from './src/modules/service-ops/collections/Attendance'
import Payrolls from './src/modules/service-ops/collections/Payrolls'
import LeaveRequests from './src/modules/service-ops/collections/LeaveRequests'
import PaymentMethods from './src/modules/sales/collections/PaymentMethods'
import ShippingMethods from './src/modules/sales/collections/ShippingMethods'
import KnowledgeBase from './src/modules/support/collections/KnowledgeBase'
import ChatSessions from './src/modules/support/collections/ChatSessions'
import ChatMessages from './src/modules/support/collections/ChatMessages'
import { CookieConsentLogs } from './collections/CookieConsentLogs'
import InternalChats from './src/modules/support/collections/InternalChats'
import ChannelConfigs from './src/modules/support/collections/ChannelConfigs'
import CannedResponses from './src/modules/support/collections/CannedResponses'
import SupportSettings from './src/modules/support/globals/SupportSettings'
import TreatmentRecords from './src/modules/emr/collections/TreatmentRecords'
import TreatmentCourses from './src/modules/emr/collections/TreatmentCourses'
import SignedConsents from './src/modules/service-ops/collections/SignedConsents'
import { CommissionRecords } from './src/modules/service-ops/collections/CommissionRecords'
import { TipRecords } from './src/modules/sales/collections/TipRecords'
import { CommissionSettings } from './src/modules/service-ops/globals/CommissionSettings'
import { TipSettings } from './src/modules/sales/globals/TipSettings'
import { PushSubscriptions } from './src/modules/core/collections/PushSubscriptions'
import { ContactSubmissions } from './collections/ContactSubmissions'
import { Pages } from './src/modules/content/collections/Pages'
import { Blocks } from './src/modules/content/collections/Blocks'
import { Notifications } from './src/modules/core/collections/Notifications'
import { Announcements } from './src/modules/core/collections/Announcements'
import { ConsentLogs } from './src/modules/core/collections/ConsentLogs'
import { Navigation } from './src/modules/core/collections/Navigation'
import { Roles } from './src/modules/core/collections/Roles'
import NotificationSettings from './collections/NotificationSettings'
import GeneralSettings from './collections/GeneralSettings'
import Suppliers from './src/modules/sales/collections/Suppliers'
// import InventoryItems from './collections/InventoryItems'
import StockLevels from './src/modules/sales/collections/StockLevels'
import StockMovements from './src/modules/sales/collections/StockMovements'
import Partners from './collections/Partners'
import Expenses from './src/modules/analytics/collections/Expenses'
import CashDrawers from './src/modules/sales/collections/CashDrawers'
import Rosters from './src/modules/service-ops/collections/Rosters'
import PerformanceReviews from './collections/PerformanceReviews'
import { sendBookingEmailTask } from './src/modules/service-ops/tasks/sendBookingEmailTask'
import { archiveNotificationsTask } from './src/modules/core/tasks/archiveNotificationsTask'
import { cleanupOrphanedMediaTask } from './src/modules/core/tasks/cleanupOrphanedMediaTask'
import { sendOrderConfirmationTask } from './src/modules/sales/tasks/sendOrderConfirmationTask'
import { sendLowStockEmailTask } from './src/modules/sales/tasks/sendLowStockEmailTask'
import { backupDatabaseTask } from './src/modules/core/tasks/backupDatabaseTask'
import { syncAIKnowledgeTask } from './src/modules/core/tasks/syncAIKnowledgeTask'
import { cleanupOldJobsTask } from './src/modules/core/tasks/cleanupOldJobsTask'
import { syncAudienceTask } from './src/modules/marketing/tasks/syncAudienceTask'
import { addToAudienceTask } from './src/modules/marketing/tasks/addToAudienceTask'
import { syncAudiencesCron } from './src/modules/marketing/cron/syncAudiencesCron'
import { sendBookingRemindersCron } from './src/modules/service-ops/cron/sendBookingRemindersCron'
import { checkCapacityAndTriggerAds, publishSocialPosts, sendCsatSurveys, syncSocialFeeds, syncSocialMentions } from './src/modules/marketing/cron'
import { initializeCronService } from './src/modules/automation/cron/CronService'
// import { Icon } from './components/payload/Icon'
import { Logo } from './components/payload/Logo'
// import BeforeDashboard from './components/payload/BeforeDashboard'
// import Login from './components/payload/Login'

import sharp from 'sharp'
import ClinicalSettings from './src/modules/emr/globals/ClinicalSettings'
import FinanceSettings from './src/modules/core/globals/FinanceSettings'
import NFCSettings from './src/modules/nfc/globals/NFCSettings'
import IntegrationSettings from './src/modules/integrations/globals/IntegrationSettings'
import ModuleConfig from './src/modules/core/globals/ModuleConfig'
import HrSettings from './src/modules/service-ops/globals/HrSettings'
import InventorySettings from './src/modules/sales/globals/InventorySettings'
import MarketingSettings from './src/modules/marketing/globals/MarketingSettings'
import { HomePage } from './src/modules/content/globals/HomePage'
import { AISettings } from './src/modules/support/globals/AISettings'
import WebAppMenu from './src/modules/core/globals/WebAppMenu'
import { AssistantSyncHistory } from './src/modules/support/collections/AssistantSyncHistory'
import { AICostMetrics } from './src/modules/support/collections/AICostMetrics'
import { AuditLog } from './src/modules/support/collections/AuditLog'

// NFC Module
import { NFCCards } from './src/modules/nfc/collections/NFCCards'
import { NFCTemplates } from './src/modules/nfc/collections/NFCTemplates'
import { NFCLogs } from './src/modules/nfc/collections/NFCLogs'
import { NFCCardRequests } from './src/modules/nfc/collections/NFCCardRequests'
import { NFCShortLinks } from './src/modules/nfc/collections/NFCShortLinks'

// New Collections
import Rooms from './src/modules/service-ops/collections/Rooms'
import Memberships from './src/modules/crm/collections/Memberships'
import LoyaltyPoints from './src/modules/crm/collections/LoyaltyPoints'
import Prescriptions from './src/modules/emr/collections/Prescriptions'
import Invoices from './src/modules/sales/collections/Invoices'
import Payments from './src/modules/sales/collections/Payments'
import Transactions from './src/modules/sales/collections/Transactions'
import Tickets from './src/modules/support/collections/Tickets'

// Automation Module
import Workflows from './src/modules/automation/collections/Workflows'
import WorkflowExecutions from './src/modules/automation/collections/WorkflowExecutions'
import { WorkflowTemplates } from './src/modules/automation/collections/WorkflowTemplates'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  cookiePrefix: 'ivy-spa',
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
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
    Users,
    Roles,
    Media,
    Services,
    Packages,
    Categories,
    Products,
    Reviews,
    Staff,
    Locations,
    Posts,
    Videos,
    Galleries,
    Promotions,
    BeautyJourneys,
    Customers,
    Segments,
    CommunicationChannels,
    Surveys,
    // Aftercare,
    Instructions, // Updated 2025-12-09
    ConsentForms,
    ContactSubmissions,
    Pages,
    Blocks,
    FAQs,
    Navigation,
    Orders,
    PurchaseOrders,
    Coupons,
    Vouchers,
    Campaigns,
    CampaignLogs,
    Popups,
    MarketingTemplates,
    NotificationTemplates,
    ReputationLogs,
    SocialFeeds,
    Bookings,
    Attendance,
    Payrolls,
    LeaveRequests,
    PaymentMethods,
    ShippingMethods,
    CommissionRecords,
    TipRecords,
    KnowledgeBase,
    ChatSessions,
    ChatMessages,
    CookieConsentLogs,
    InternalChats,
    ChannelConfigs,
    CannedResponses,
    AssistantSyncHistory, // Phase 2: AI Configuration Management
    AICostMetrics, // Phase 6: AI Cost Tracking & Analytics
    NFCCards,
    NFCTemplates,
    NFCLogs,
    NFCCardRequests,
    NFCShortLinks,
    AuditLog, // Phase 6: Audit Logging (Replaced old AuditLogs collection)
    TreatmentRecords,
    TreatmentCourses,
    SignedConsents,
    PushSubscriptions,
    Notifications,
    Announcements,
    ConsentLogs,
    Suppliers,
    // InventoryItems, // Removed
    StockLevels,
    StockMovements,
    Partners,
    Expenses,
    CashDrawers,
    Rosters,
    PerformanceReviews,
    // New Collections
    Rooms,
    Memberships,
    LoyaltyPoints,
    Prescriptions,
    Invoices,
    Payments,
    Transactions,
    Tickets,
    // Automation
    Workflows,
    WorkflowExecutions,
    WorkflowTemplates,
  ],
  globals: [
    GeneralSettings,
    NotificationSettings,
    ClinicalSettings,
    FinanceSettings,
    IntegrationSettings,
    ModuleConfig,
    CommissionSettings,
    TipSettings,
    HrSettings,
    InventorySettings,
    MarketingSettings,
    SupportSettings,
    HomePage,
    AISettings,
    NFCSettings,
    WebAppMenu,
  ],
  jobs: {
    access: {
      run: ({ req }: { req: any }) => {
        // Allow logged in users to run jobs
        if (req.user) return true
        return false
      },
    },
    tasks: [
      sendBookingEmailTask,
      sendOrderConfirmationTask,
      sendLowStockEmailTask,
      archiveNotificationsTask,
      cleanupOrphanedMediaTask,
      backupDatabaseTask,
      syncAIKnowledgeTask,
      cleanupOldJobsTask,
      syncAudienceTask,
      addToAudienceTask,
    ],
    deleteJobOnComplete: false, // Keep jobs history for debugging
    jobsCollectionOverrides: ({ defaultJobsCollection }) => {
      return {
        ...defaultJobsCollection,
        admin: {
          ...defaultJobsCollection.admin,
          group: 'Admin',
          hidden: false,
        },
      }
    },
  },
  onInit: async (payload) => {
    payload.logger.info('Payload initialized...')
    
    // Start Crons
    // 1. Audience Sync (Daily)
    setInterval(() => {
      syncAudiencesCron(payload)
    }, 1000 * 60 * 60 * 24) 

    // 2. Booking Reminders (Hourly)
    setInterval(() => {
      sendBookingRemindersCron(payload)
    }, 1000 * 60 * 60)

    // 3. Social Planner (Every 10 mins)
    setInterval(() => {
      publishSocialPosts(payload)
    }, 1000 * 60 * 10)

    // 4. CSAT Surveys (Every 30 mins)
    setInterval(() => {
      sendCsatSurveys(payload)
    }, 1000 * 60 * 30)

    // 5. Ad Tech Triggers (Every Evening at 8PM - Check logic inside)
    // We run it hourly, the function checks if it's the right time
    setInterval(() => {
      checkCapacityAndTriggerAds(payload)
    }, 1000 * 60 * 60)

    // 6. Social Listening (Every 2 hours)
    setInterval(() => {
      syncSocialMentions(payload)
    }, 1000 * 60 * 60 * 2)

    // 7. Social Feed Sync (Every 4 hours)
    setInterval(() => {
      syncSocialFeeds(payload)
    }, 1000 * 60 * 60 * 4)

    // 8. Automation Workflows (Every 5 minutes)
    initializeCronService(payload)
  },
  graphQL: {
    disable: true,
  },
  plugins: [
    seoPlugin({
      collections: ['services', 'products', 'posts', 'promotions', 'beauty-journeys'],
      uploadsCollection: 'media',
      generateTitle: ({ doc }: any) => `IVY Beauty & Spa - ${doc?.title?.value || doc?.name?.value || doc?.title || doc?.name || 'Page'}`,
      generateDescription: ({ doc }: any) => doc?.excerpt?.value || doc?.description?.value || doc?.excerpt || doc?.description || '',
    }),
  ],
  editor: lexicalEditor({}),
  localization: {
    locales: ['en', 'vi'],
    defaultLocale: 'en',
    fallback: true,
  },
  secret: process.env.PAYLOAD_SECRET || 'ivyspa_secret_key_2025',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: (() => {
      const connectionString = process.env.MONGODB_URI || process.env.DATABASE_URI;
      
      console.log('--- DB CONNECTION DEBUG ---');
      console.log('NODE_ENV:', process.env.NODE_ENV);
      console.log('DATABASE_URI present:', !!process.env.DATABASE_URI);
      console.log('MONGODB_URI present:', !!process.env.MONGODB_URI);
      console.log('Available Env Keys:', Object.keys(process.env).filter(k => !k.includes('SECRET') && !k.includes('KEY') && !k.includes('TOKEN')));
      console.log('---------------------------');

      if (connectionString) {
        return connectionString;
      }
      
      if (process.env.NODE_ENV === 'production') {
        console.error('❌ ERROR: Database connection string is missing in Production build.');
        console.error('   Please add MONGODB_URI to your Vercel Environment Variables.');
        console.error('   Current NODE_ENV:', process.env.NODE_ENV);
        console.error('   Available Env Keys:', Object.keys(process.env).filter(k => !k.includes('SECRET') && !k.includes('KEY') && !k.includes('TOKEN')));
        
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
  email: nodemailerAdapter({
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
  sharp,
})
