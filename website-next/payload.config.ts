import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { buildConfig } from 'payload'
import path from 'path'
import { fileURLToPath } from 'url'

import Users from './collections/Users'
import Media from './collections/Media'
import Services from './collections/Services'
import Categories from './collections/Categories'
import Products from './collections/Products'
import Reviews from './collections/Reviews'
import Staff from './collections/Staff'
import Locations from './collections/Locations'
import Blogs from './collections/Blogs'
import BlogCategories from './collections/BlogCategories'
import Videos from './collections/Videos'
import Galleries from './collections/Galleries'
import Promotions from './collections/Promotions'
import BeautyJourneys from './collections/BeautyJourneys'
import Aftercare from './collections/Aftercare'
import ConsentForms from './collections/ConsentForms'
import FAQs from './collections/FAQs'
import Orders from './collections/Orders'
import { Icon } from './components/payload/Icon'
import { Logo } from './components/payload/Logo'
import BeforeDashboard from './components/payload/BeforeDashboard'

import sharp from 'sharp'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: '- IVY Beauty & Spa',
    },
    components: {
      graphics: {
        Icon: Icon as any,
        Logo: Logo as any,
      },
      beforeDashboard: [BeforeDashboard as any],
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
    Aftercare,
    ConsentForms,
    FAQs,
    Orders,
  ],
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
  sharp,
})
