
import { getPayload } from 'payload'
import config from '@payload-config'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

dotenv.config({ path: path.resolve(process.cwd(), '.env') })

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Paths to JSON data
const DATA_DIR = path.resolve(__dirname, '../../../Website/assets/data')
const SERVICES_FILE = path.join(DATA_DIR, 'services.json')
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json')

async function seedCategories() {
    console.log('🌱 Starting Service Categories seeding...')

    const payload = await getPayload({ config })

    // 1. Read Data
    console.log('📖 Reading JSON data...')
    const servicesData = JSON.parse(fs.readFileSync(SERVICES_FILE, 'utf-8'))

    // Manual Mapping based on Content-website-2025-12-19.md
    const categoryMeta: Record<string, { order: number, icon: string }> = {
        'facial': { order: 1, icon: 'Sparkles' }, // Facial & Skin Treatments
        'advanced-treatment': { order: 2, icon: 'Activity' }, // Skin Conditions
        'medical-treatment': { order: 3, icon: 'Syringe' }, // Close to Injectables/Medical
        'anti-aging': { order: 4, icon: 'Zap' }, // Advanced Tech
        'head-spa': { order: 5, icon: 'Coffee' },
        'body-treatment': { order: 6, icon: 'Accessibility' },
        'pmu': { order: 7, icon: 'Eye' }, // Beauty Enhancements
        'lashes': { order: 8, icon: 'Eye' },
        'waxing': { order: 9, icon: 'Scissors' }, // Or similar
        'massage': { order: 10, icon: 'Smile' },
        'laser-hair-removal': { order: 11, icon: 'Zap' },
        'packages': { order: 99, icon: 'Package' },
        'body': { order: 12, icon: 'Accessibility' },
        'laser': { order: 13, icon: 'Zap' }
    }

    // 2. Seed Categories
    console.log('📂 Seeding Service Categories...')

    if (servicesData.categories) {
        for (const cat of servicesData.categories) {
            // Use order from JSON if available, fallback to categoryMeta, then default 100
            const meta = categoryMeta[cat.id] || { order: 100, icon: 'Circle' }
            const effectiveOrder = cat.order ?? meta.order
            await upsertCategory(payload, cat, { ...meta, order: effectiveOrder }, 'service')
        }
    }

    // 3. Seed Product Categories
    console.log('📂 Seeding Product Categories...')
    const productsData = JSON.parse(fs.readFileSync(PRODUCTS_FILE, 'utf-8'))

    if (productsData.categories) {
        for (const cat of productsData.categories) {
            const meta = { order: 100, icon: 'ShoppingBag' } // Default for products
            await upsertCategory(payload, cat, meta, 'product')
        }
    }

    console.log('✅ Service & Product Categories seeding complete!')
    process.exit(0)
}

async function upsertCategory(payload: any, cat: any, meta: any, type: 'service' | 'product') {
    const existing = await payload.find({
        collection: 'categories',
        where: { slug: { equals: cat.id } },
    })

    if (existing.docs.length > 0) {
        // FORCE UPDATE existing with ALL new content (name, description, meta)
        const catId = existing.docs[0].id

        // Update VI locale
        await payload.update({
            collection: 'categories',
            id: catId,
            data: {
                name: cat.name.vi,
                description: cat.description?.vi || '',
                order: meta.order,
                icon: meta.icon,
                type: type
            } as any,
            locale: 'vi'
        })

        // Update EN locale
        await payload.update({
            collection: 'categories',
            id: catId,
            data: {
                name: cat.name.en,
                description: cat.description?.en || ''
            } as any,
            locale: 'en'
        })

        console.log(`  - Updated Category (${type}): ${cat.name.en}`)
    } else {
        const newCat = await payload.create({
            collection: 'categories',
            data: {
                name: cat.name.vi,
                slug: cat.id,
                type: type,
                description: cat.description?.vi,
                order: meta.order,
                icon: meta.icon
            },
            locale: 'vi'
        })

        await payload.update({
            collection: 'categories',
            id: newCat.id,
            data: {
                name: cat.name.en,
                description: cat.description?.en
            },
            locale: 'en'
        })

        console.log(`  + Created Category (${type}): ${cat.name.en}`)
    }
}

seedCategories().catch((err) => {
    console.error('❌ Seeding failed:', err)
    process.exit(1)
})
