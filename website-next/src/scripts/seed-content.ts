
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
// __dirname is src/scripts
// ../.. is website-next
// ../../../ is IVY spa
const DATA_DIR = path.resolve(__dirname, '../../../Website/assets/data')
const SERVICES_FILE = path.join(DATA_DIR, 'services.json')
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json')
const REVIEWS_FILE = path.join(DATA_DIR, 'reviews.json')
const JOURNEYS_FILE = path.join(DATA_DIR, 'beauty-journeys.json')

async function seed() {
  console.log('🌱 Starting content seeding...')
  
  const payload = await getPayload({ config })

  // 1. Read Data
  console.log('📖 Reading JSON data...')
  const servicesData = JSON.parse(fs.readFileSync(SERVICES_FILE, 'utf-8'))
  const productsData = JSON.parse(fs.readFileSync(PRODUCTS_FILE, 'utf-8'))
  const reviewsData = JSON.parse(fs.readFileSync(REVIEWS_FILE, 'utf-8'))
  
  let journeysData: any = { journeys: [] }
  if (fs.existsSync(JOURNEYS_FILE)) {
    journeysData = JSON.parse(fs.readFileSync(JOURNEYS_FILE, 'utf-8'))
  } else {
    console.warn('⚠️ beauty-journeys.json not found, skipping journeys seeding.')
  }

  // 2. Seed Categories (Service & Product)
  console.log('📂 Seeding Categories...')
  const categoryMap = new Map<string, string>() // oldId -> newId

  // Service Categories
  if (servicesData.categories) {
    for (const cat of servicesData.categories) {
      const existing = await payload.find({
        collection: 'categories',
        where: { slug: { equals: cat.id } },
      })

      if (existing.docs.length > 0) {
        categoryMap.set(cat.id, existing.docs[0].id)
        console.log(`  - Category exists: ${cat.name.en}`)
      } else {
        const newCat = await payload.create({
          collection: 'categories',
          data: {
            name: cat.name.vi,
            slug: cat.id,
            type: 'service',
            description: cat.description?.vi,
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
        
        categoryMap.set(cat.id, newCat.id)
        console.log(`  + Created Category: ${cat.name.en}`)
      }
    }
  }

  // Product Categories
  if (productsData.categories) {
    for (const cat of productsData.categories) {
      const existing = await payload.find({
        collection: 'categories',
        where: { slug: { equals: cat.id } },
      })

      if (existing.docs.length > 0) {
        categoryMap.set(cat.id, existing.docs[0].id)
        console.log(`  - Category exists: ${cat.name.en}`)
      } else {
        const newCat = await payload.create({
          collection: 'categories',
          data: {
            name: cat.name.vi,
            slug: cat.id,
            type: 'product',
            description: cat.description?.vi,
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

        categoryMap.set(cat.id, newCat.id)
        console.log(`  + Created Category: ${cat.name.en}`)
      }
    }
  }

  // 3. Seed Services
  console.log('💆 Seeding Services...')
  if (servicesData.services) {
    for (const service of servicesData.services) {
      // Skip packages for now
      if (service.categoryId === 'packages' || service.isPackage) continue

      const existing = await payload.find({
        collection: 'services',
        where: { slug: { equals: service.id } },
      })

      if (existing.docs.length > 0) {
        console.log(`  - Service exists: ${service.name.en}`)
      } else {
        const categoryId = categoryMap.get(service.categoryId)
        if (!categoryId) {
            console.warn(`  ! Category not found for service: ${service.name.en} (${service.categoryId})`)
            continue
        }

        const newService = await payload.create({
          collection: 'services',
          data: {
            name: service.name.vi,
            slug: service.id,
            category: categoryId,
            duration: service.duration,
            price: service.price,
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

  // 4. Seed Packages
  console.log('📦 Seeding Packages...')
  
  // Get a default service for placeholder items
  const defaultService = await payload.find({
      collection: 'services',
      limit: 1
  })
  const placeholderServiceId = defaultService.docs[0]?.id

  if (servicesData.services) {
    for (const pkg of servicesData.services) {
      if (pkg.categoryId !== 'packages' && !pkg.isPackage) continue

      const existing = await payload.find({
        collection: 'packages',
        where: { slug: { equals: pkg.id } },
      })

      if (existing.docs.length > 0) {
        console.log(`  - Package exists: ${pkg.name.en}`)
      } else {
        // Calculate original price if savings exist
        const price = pkg.price
        const savings = pkg.savings || 0
        const originalPrice = savings > 0 ? price + savings : undefined

        const newPkg = await payload.create({
          collection: 'packages',
          data: {
            name: pkg.name.vi,
            slug: pkg.id,
            price: price,
            originalPrice: originalPrice,
            description: pkg.description?.vi,
            validityDays: 90,
            items: placeholderServiceId ? [
                {
                    item: {
                        relationTo: 'services',
                        value: placeholderServiceId
                    },
                    quantity: 1
                }
            ] : undefined
          } as any,
          locale: 'vi'
        })

        await payload.update({
            collection: 'packages',
            id: newPkg.id,
            data: {
                name: pkg.name.en,
                description: pkg.description?.en
            },
            locale: 'en'
        })

        console.log(`  + Created Package: ${pkg.name.en}`)
      }
    }
  }

  // 5. Seed Products
  console.log('💄 Seeding Products...')
  if (productsData.products) {
    for (const product of productsData.products) {
      const existing = await payload.find({
        collection: 'products',
        where: { slug: { equals: product.id } },
      })

      if (existing.docs.length > 0) {
        console.log(`  - Product exists: ${product.name.en}`)
      } else {
        const categoryId = categoryMap.get(product.category)
        
        const newProduct = await payload.create({
          collection: 'products',
          data: {
            name: product.name.vi,
            slug: product.id,
            category: categoryId,
            brand: product.brand,
            price: product.price,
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

  // 6. Seed Reviews
  console.log('⭐ Seeding Reviews...')
  if (reviewsData.reviews) {
    for (const review of reviewsData.reviews) {
       // Handle reviewerName which can be object or string
       const nameVi = typeof review.reviewerName === 'object' ? review.reviewerName.vi : review.reviewerName
       const nameEn = typeof review.reviewerName === 'object' ? review.reviewerName.en : review.reviewerName

       // Check duplicate by content (approximate)
       const existing = await payload.find({
           collection: 'reviews',
           where: { 
               and: [
                   { 'reviewerName': { equals: nameVi } },
                   { 'rating': { equals: review.rating } }
               ]
           }
       })

       if (existing.docs.length > 0) {
           console.log(`  - Review exists: ${nameEn}`)
       } else {
           // Create with Default Locale (EN) first
           const newReview = await payload.create({
               collection: 'reviews',
               data: {
                   reviewerName: nameEn,
                   rating: review.rating,
                   date: review.date || new Date().toISOString(),
                   title: review.title?.en || 'Review',
                   content: review.content?.en || review.content,
                   status: 'approved',
                   verified: true,
               } as any,
               locale: 'en'
           })

           // Update with VI Locale
           await payload.update({
               collection: 'reviews',
               id: newReview.id,
               data: {
                   reviewerName: nameVi,
                   title: review.title?.vi || 'Đánh giá',
                   content: review.content?.vi || review.content,
               },
               locale: 'vi'
           })

           console.log(`  + Created Review: ${nameEn}`)
       }
    }
  }

  // 7. Seed Beauty Journeys
  console.log('✨ Seeding Beauty Journeys...')
  if (journeysData.journeys) {
    for (const journey of journeysData.journeys) {
      // Check duplicate by title (approximate)
      const existing = await payload.find({
        collection: 'beauty-journeys',
        where: {
          title: { equals: journey.title }
        }
      })

      if (existing.docs.length > 0) {
        console.log(`  - Journey exists: ${journey.title}`)
      } else {
        // Note: In production, we must link to real Customer and Consent Forms.
        // For seeding, we use the customerName string fallback and set isPublic=false 
        // to avoid compliance errors (since we don't have signed consents in seed data).
        
        // Map services if possible
        const serviceIds: string[] = []
        if (journey.primary_service_ids) {
            for (const sId of journey.primary_service_ids) {
                const found = await payload.find({
                    collection: 'services',
                    where: { slug: { equals: sId } }
                })
                if (found.docs.length > 0) serviceIds.push(found.docs[0].id)
            }
        }

        const newJourney = await payload.create({
          collection: 'beauty-journeys',
          data: {
            title: journey.title, // Localized field, will set VI first
            customerName: journey.customer?.name || 'Anonymous Customer',
            summary: journey.summary,
            duration: `${journey.duration_months} months`,
            totalTreatments: journey.total_treatments,
            service: serviceIds,
            isPublic: false, // SAFETY: Default to private until consent is verified
            keyResults: journey.key_results?.map((r: string) => ({ result: r })) || [],
            // steps: ... (Complex mapping, skipping for basic seed)
          } as any,
          locale: 'vi'
        })

        // Update EN locale
        await payload.update({
            collection: 'beauty-journeys',
            id: newJourney.id,
            data: {
                title: journey.title_en || journey.title, // Fallback if no EN title in JSON
                summary: journey.summary_en || journey.summary,
                keyResults: journey.key_results_en?.map((r: string) => ({ result: r })) || 
                           journey.key_results?.map((r: string) => ({ result: r })) || [],
            },
            locale: 'en'
        })

        console.log(`  + Created Journey: ${journey.title}`)
      }
    }
  }

  console.log('✅ Seeding complete!')
  process.exit(0)
}

seed().catch((err) => {
  console.error('❌ Seeding failed:', err)
  process.exit(1)
})
