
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

async function seedServices() {
    console.log('🌱 Starting Services Seeding...')

    const payload = await getPayload({ config })

    console.log('📖 Reading JSON data...')
    const servicesData = JSON.parse(fs.readFileSync(SERVICES_FILE, 'utf-8'))
    const productsData = JSON.parse(fs.readFileSync(PRODUCTS_FILE, 'utf-8'))

    // Helper to find category ID
    const getCategoryId = async (slug: string) => {
        const cat = await payload.find({
            collection: 'categories',
            where: { slug: { equals: slug } },
            limit: 1
        })
        return cat.docs[0]?.id
    }

    // 1. Seed Services
    console.log('💆 Seeding Services...')
    if (servicesData.services) {
        for (const service of servicesData.services) {
            // Get category from categoryId or category field (services.json uses both)
            const serviceCategorySlug = service.categoryId || service.category
            if (serviceCategorySlug === 'packages' || service.isPackage) continue

            const existing = await payload.find({
                collection: 'services',
                where: { slug: { equals: service.id } },
            })

            const royalPoint = Math.round(service.price / 0.03)

            if (existing.docs.length > 0) {
                // FORCE UPDATE existing services with ALL new content
                const serviceId = existing.docs[0].id

                // Update VI locale with full content
                await payload.update({
                    collection: 'services',
                    id: serviceId,
                    data: {
                        name: service.name.vi,
                        duration: service.duration,
                        price: service.price,
                        royalPoint: royalPoint,
                        description: service.description?.vi || ''
                    } as any,
                    locale: 'vi'
                })

                // Update EN locale with full content
                await payload.update({
                    collection: 'services',
                    id: serviceId,
                    data: {
                        name: service.name.en,
                        description: service.description?.en || ''
                    } as any,
                    locale: 'en'
                })

                console.log(`  - Updated Service: ${service.name.en} (price: $${service.price})`)
            } else {
                const categoryId = await getCategoryId(serviceCategorySlug)
                if (!categoryId) {
                    console.warn(`  ! Category not found for service: ${service.name.en} (${serviceCategorySlug})`)
                    continue
                }

                const newService = await payload.create({
                    collection: 'services',
                    data: {
                        name: service.name.vi,
                        slug: service.id,
                        category: categoryId,
                        duration: service.duration || 90, // Default 90 mins if not specified
                        price: service.price,
                        royalPoint: royalPoint,
                        description: service.description?.vi,
                        isInternal: false,
                    } as any,
                    locale: 'vi'
                })

                await payload.update({
                    collection: 'services',
                    id: newService.id,
                    data: {
                        name: service.name.en,
                        description: service.description?.en
                    },
                    locale: 'en'
                })

                console.log(`  + Created Service: ${service.name.en}`)
            }
        }
    }

    // 2. Seed Products (if needed here, logic is similar)
    console.log('💄 Seeding Products...')
    if (productsData.products) {
        for (const product of productsData.products) {
            const existing = await payload.find({
                collection: 'products',
                where: { slug: { equals: product.id } },
            })

            const royalPoint = Math.round(product.price / 0.03)

            if (existing.docs.length > 0) {
                await payload.update({
                    collection: 'products',
                    id: existing.docs[0].id,
                    data: {
                        royalPoint: royalPoint
                    } as any
                })
                console.log(`  - Updated Product: ${product.name.en}`)
            } else {
                const categoryId = await getCategoryId(product.category)

                const newProduct = await payload.create({
                    collection: 'products',
                    data: {
                        name: product.name.vi,
                        slug: product.id,
                        category: categoryId,
                        brand: product.brand,
                        price: product.price,
                        royalPoint: royalPoint,
                        originalPrice: product.originalPrice,
                        description: product.description?.vi,
                        shortDescription: product.shortDescription?.vi,
                        ingredients: product.ingredients?.vi,
                        howToUse: product.howToUse?.vi,
                        volume: product.volume,
                        stock: product.stockQuantity || 100,
                    } as any,
                    locale: 'vi'
                })

                await payload.update({
                    collection: 'products',
                    id: newProduct.id,
                    data: {
                        name: product.name.en,
                        description: product.description?.en,
                        shortDescription: product.shortDescription?.en,
                        ingredients: product.ingredients?.en,
                        howToUse: product.howToUse?.en,
                    },
                    locale: 'en'
                })

                console.log(`  + Created Product: ${product.name.en}`)
            }
        }
    }

    console.log('✅ Services & Products seeding complete!')
    process.exit(0)
}

seedServices().catch((err) => {
    console.error('❌ Seeding failed:', err)
    process.exit(1)
})
