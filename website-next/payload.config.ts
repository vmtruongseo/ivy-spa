import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
// import { slateEditor } from '@payloadcms/richtext-slate'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { buildConfig } from 'payload'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import path from 'path'
import { fileURLToPath } from 'url'

import Users from './collections/Users'
import Media from './collections/Media'
import Services from './collections/Services'
import Categories from './collections/Categories'
import Products from './src/modules/sales/collections/Products'
import Reviews from './collections/Reviews'
import Staff from './collections/Staff'
import Locations from './collections/Locations'
import Blogs from './collections/Blogs'
import BlogCategories from './collections/BlogCategories'
import Videos from './collections/Videos'
import Galleries from './collections/Galleries'
import Promotions from './collections/Promotions'
// import BeautyJourneys from './collections/BeautyJourneys' // Replaced by Modular BeautyJourneys
import BeautyJourneys from './src/modules/crm/collections/BeautyJourneys'
import Customers from './src/modules/crm/collections/Customers'
// import Aftercare from './collections/Aftercare' // Replaced by TreatmentInstructions
import TreatmentInstructions from './collections/TreatmentInstructions'
import ConsentForms from './collections/ConsentForms'
import FAQs from './collections/FAQs'
// import Orders from './collections/Orders' // Replaced by Modular Orders
import Orders from './src/modules/sales/collections/Orders'
import Coupons from './src/modules/marketing/collections/Coupons'
import Bookings from './src/modules/service-ops/collections/Bookings'
import TreatmentRecords from './src/modules/service-ops/collections/TreatmentRecords'
import TreatmentCourses from './src/modules/service-ops/collections/TreatmentCourses'
import SignedConsents from './src/modules/service-ops/collections/SignedConsents'
import { PushSubscriptions } from './src/modules/core/collections/PushSubscriptions'
import { Notifications } from './src/modules/core/collections/Notifications'
import { Navigation } from './src/modules/core/collections/Navigation'
import NotificationSettings from './collections/NotificationSettings'
import Suppliers from './collections/Suppliers'
import InventoryItems from './collections/InventoryItems'
import StockLevels from './collections/StockLevels'
import StockMovements from './collections/StockMovements'
import Expenses from './collections/Expenses'
import CashDrawers from './collections/CashDrawers'
import Rosters from './collections/Rosters'
import { sendBookingEmailTask } from './src/modules/service-ops/tasks/sendBookingEmailTask'
import { sendOrderConfirmationTask } from './src/modules/sales/tasks/sendOrderConfirmationTask'
import { sendLowStockEmailTask } from './src/modules/sales/tasks/sendLowStockEmailTask'
// import { Icon } from './components/payload/Icon'
// import { Logo } from './components/payload/Logo'
// import BeforeDashboard from './components/payload/BeforeDashboard'
// import Login from './components/payload/Login'

import sharp from 'sharp'
import ClinicalSettings from './src/modules/service-ops/globals/ClinicalSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: '- IVY Beauty & Spa',
    },
    components: {
      // graphics: {
      //   Icon: Icon as any,
      //   Logo: Logo as any,
      // },
      // beforeDashboard: [BeforeDashboard as any],
      // views: {
      //   Login: {
      //     Component: Login as any,
      //   },
      // },
    },
  },
  collections: [
    Users,
    Media,
    Services,
    Categories,
    Products,
    Reviews,
    Staff,
    Locations,
    Blogs,
    BlogCategories,
    Videos,
    Galleries,
    Promotions,
    BeautyJourneys,
    Customers,
    // Aftercare,
    TreatmentInstructions, // Updated 2025-11-24
    ConsentForms,
    FAQs,
    Navigation,
    Orders,
    Coupons,
    Bookings,
    TreatmentRecords,
    TreatmentCourses,
    SignedConsents,
    PushSubscriptions,
    Notifications,
    Suppliers,
    InventoryItems,
    StockLevels,
    StockMovements,
    Expenses,
    CashDrawers,
    Rosters,
  ],
  globals: [
    NotificationSettings,
    ClinicalSettings,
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
  plugins: [
    seoPlugin({
      collections: ['services', 'products', 'blogs', 'promotions', 'beauty-journeys'],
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
    url: process.env.DATABASE_URI || 'mongodb://localhost:27017/ivyspa-cms',
  }),
  email: nodemailerAdapter({
    defaultFromAddress: 'no-reply@ivybeautyspa.com',
    defaultFromName: 'IVY Beauty & Spa',
  }),
  sharp,
})
