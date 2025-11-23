import { buildConfig } from 'payload/config';
import path from 'path';
import Users from './collections/Users';
import Services from './collections/Services';
import Categories from './collections/Categories';
import Locations from './collections/Locations';
import Blogs from './collections/Blogs';
import BlogCategories from './collections/BlogCategories';
import Media from './collections/Media';
import Products from './collections/Products';
import Reviews from './collections/Reviews';
import Staff from './collections/Staff';
import Promotions from './collections/Promotions';
import Galleries from './collections/Galleries';
import BeautyJourneys from './collections/BeautyJourneys';
import Aftercare from './collections/Aftercare';
import ConsentForms from './collections/ConsentForms';
import Videos from './collections/Videos';
import { webpackBundler } from '@payloadcms/bundler-webpack';
import { mongooseAdapter } from '@payloadcms/db-mongodb';
import { slateEditor } from '@payloadcms/richtext-slate';
import { Logo } from './graphics/Logo';
import { Icon } from './graphics/Icon';
import BeforeDashboard from './components/BeforeDashboard';

export default buildConfig({
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL || 'http://localhost:3000',
  cors: ['http://localhost:8080', 'http://127.0.0.1:8080'],
  csrf: ['http://localhost:8080', 'http://127.0.0.1:8080'],
  admin: {
    user: Users.slug,
    bundler: webpackBundler(),
    meta: {
      titleSuffix: '- IVY Beauty & Spa Admin',
      favicon: '/assets/favicon.ico', // We might need to ensure this exists or use the Icon component if supported for favicon (meta.favicon is string path)
      ogImage: '/assets/og-image.png',
    },
    components: {
      graphics: {
        Logo,
        Icon,
      },
      beforeDashboard: [
        BeforeDashboard,
      ],
    },
    css: path.resolve(__dirname, 'styles/custom.scss'),
  },
  editor: slateEditor({}),
  localization: {
    locales: ['en', 'vi'],
    defaultLocale: 'en',
    fallback: true,
  },
  collections: [
    Users,
    Services,
    Categories,
    Locations,
    Blogs,
    BlogCategories,
    Media,
    Products,
    Reviews,
    Staff,
    Promotions,
    Galleries,
    BeautyJourneys,
    Aftercare,
    ConsentForms,
    Videos,
  ],
  typescript: {
    outputFile: path.resolve(__dirname, 'payload-types.ts'),
  },
  graphQL: {
    schemaOutputFile: path.resolve(__dirname, 'generated-schema.graphql'),
  },
  plugins: [],
  db: mongooseAdapter({
    url: process.env.MONGODB_URI || 'mongodb://localhost/ivyspa-cms',
  }),
});
