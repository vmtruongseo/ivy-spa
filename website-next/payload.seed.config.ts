
import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import path from 'path'
import { fileURLToPath } from 'url'

import Services from './src/modules/service-ops/collections/Services'
import Products from './src/modules/sales/collections/Products'
import Categories from './src/modules/content/collections/Categories'
import FAQs from './src/modules/content/collections/FAQs'
import Galleries from './src/modules/content/collections/Galleries'
import { Pages } from './src/modules/content/collections/Pages'
import { HomePage } from './src/modules/content/globals/HomePage'
// Mock Media removed, using real Media collection if possible or keeping mock if file undefined?
// Actually Media.ts exists in content/collections. Let's use it.
import Media from './src/modules/content/collections/Media'

export default buildConfig({
    admin: {
        // Disable admin UI components for seed to avoid CSS
    },
    collections: [
        Services,
        Products,
        Categories,
        FAQs,
        Galleries,
        Pages,
        Media
    ],
    globals: [
        HomePage
    ],
    secret: process.env.PAYLOAD_SECRET || 'ivyspa_secret_key_2025',
    db: mongooseAdapter({
        url: process.env.MONGODB_URI || process.env.DATABASE_URI || 'mongodb://localhost:27017/ivyspa-cms',
    }),
    editor: lexicalEditor({}),
})
