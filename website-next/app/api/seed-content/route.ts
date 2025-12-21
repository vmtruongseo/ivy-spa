
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

// Helper to read JSON (adapted for API route context)
// Note: In Next.js, reading local files via fs in API routes works if paths are correct relative to project root.
const DATA_DIR = path.resolve(process.cwd(), '../Website/assets/data')
const SERVICES_FILE = path.join(DATA_DIR, 'services.json')
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json')

export async function GET() {
    try {
        const payload = await getPayload({ config })

        // 1. Read Data
        if (!fs.existsSync(SERVICES_FILE) || !fs.existsSync(PRODUCTS_FILE)) {
            return NextResponse.json({ success: false, error: 'Data files not found', path: DATA_DIR }, { status: 404 })
        }

        const servicesData = JSON.parse(fs.readFileSync(SERVICES_FILE, 'utf-8'))
        const productsData = JSON.parse(fs.readFileSync(PRODUCTS_FILE, 'utf-8'))

        // Category Meta Mapping
        const categoryMeta: Record<string, { order: number, icon: string }> = {
            'facial': { order: 1, icon: 'Sparkles' },
            'advanced-treatment': { order: 2, icon: 'Activity' },
            'medical-treatment': { order: 3, icon: 'Syringe' },
            'anti-aging': { order: 4, icon: 'Zap' },
            'head-spa': { order: 5, icon: 'Coffee' },
            'body-treatment': { order: 6, icon: 'Accessibility' },
            'pmu': { order: 7, icon: 'Eye' },
            'lashes': { order: 8, icon: 'Eye' },
            'waxing': { order: 9, icon: 'Scissors' },
            'massage': { order: 10, icon: 'Smile' },
            'laser-hair-removal': { order: 11, icon: 'Zap' },
            'packages': { order: 99, icon: 'Package' },
            'body': { order: 12, icon: 'Accessibility' },
            'laser': { order: 13, icon: 'Zap' }
        }

        const categoryMap = new Map<string, string>()
        const logs: string[] = []

        // Image Mapping (moved up)
        const CATEGORY_DEFAULT_IMAGES: Record<string, string> = {
            'facial': '/assets/images/services/facial/tiffanyphan_luxury_spa_skincare_treatment_close-up_of_a_beautif_1a441e99-105c-402d-b8b4-cd4b90097397.png',
            'medical-treatment': '/assets/images/services/medical-skin/13.jpg',
            'advanced-treatment': '/assets/images/services/advanced-treatment/14.jpg',
            'anti-aging': '/assets/images/services/anti-aging/16.jpg',
            'medical-aesthetics': '/assets/images/services/medical-aesthetics/6.jpg',
            'pmu': '/assets/images/services/medical-aesthetics/tiffanyphan_httpss.mj.runUZhgJl9QJYc_Create_a_realistic_lip_blu_40d7c1be-60b5-478f-8e25-72aea93f2f4e.png'
        }

        // Helper to upload media (moved up)
        const uploadMedia = async (relPath: string, alt: string) => {
            if (!relPath) return null;
            if (relPath.startsWith('http') || relPath.startsWith('data:')) return null;

            const absPath = path.join(process.cwd(), 'public', relPath.replace(/^\/public/, '').replace(/^\/assets/, 'assets'));

            let finalPath = absPath;
            if (!fs.existsSync(finalPath)) {
                finalPath = path.join(process.cwd(), 'public', relPath);
            }

            if (!fs.existsSync(finalPath)) {
                logs.push(`  ! Image not found at ${finalPath}`);
                return null;
            }

            const existingMedia = await payload.find({
                collection: 'media',
                where: { alt: { equals: alt } },
                limit: 1,
            });

            if (existingMedia.docs.length > 0) {
                return existingMedia.docs[0].id;
            }

            try {
                const media = await (payload.create as any)({
                    collection: 'media',
                    data: { alt: alt },
                    filePath: finalPath,
                });
                return media.id;
            } catch (e) {
                logs.push(`  ! Failed to upload media ${relPath}: ${e}`);
                return null;
            }
        };

        // 2. Seed Categories
        if (servicesData.categories) {
            for (const cat of servicesData.categories) {
                const meta = categoryMeta[cat.id] || { order: 100, icon: 'Circle' }

                // Handle Image
                const imagePath = CATEGORY_DEFAULT_IMAGES[cat.id];
                let mediaId: any = null;
                if (imagePath) {
                    mediaId = await uploadMedia(imagePath, cat.name.en);
                }

                const existing = await payload.find({
                    collection: 'categories',
                    where: { slug: { equals: cat.id } },
                })

                if (existing.docs.length > 0) {
                    await payload.update({
                        collection: 'categories',
                        id: existing.docs[0].id,
                        data: {
                            order: meta.order,
                            icon: meta.icon,
                            type: 'service',
                            ...(mediaId ? { image: mediaId } : {})
                        }
                    })
                    categoryMap.set(cat.id, existing.docs[0].id)
                    logs.push(`Updated Category: ${cat.name.en}`)
                } else {
                    const newCat = await (payload.create as any)({
                        collection: 'categories',
                        data: {
                            name: cat.name.vi,
                            slug: cat.id,
                            type: 'service',
                            description: cat.description?.vi,
                            order: meta.order,
                            icon: meta.icon,
                            ...(mediaId ? { image: mediaId } : {})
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
                    logs.push(`Created Category: ${cat.name.en}`)
                }
            }
        }

        // Helper for Category ID
        const getCategoryId = async (slug: string) => {
            if (categoryMap.has(slug)) return categoryMap.get(slug)
            const cat = await payload.find({
                collection: 'categories',
                where: { slug: { equals: slug } },
                limit: 1
            })
            if (cat.docs.length > 0) {
                categoryMap.set(slug, cat.docs[0].id)
                return cat.docs[0].id
            }
            return null
        }

        // Image Mapping
        const SERVICE_IMAGE_MAP: Record<string, string> = {
            // Facials
            'ivy-signature-facial': '/assets/images/services/facial/tiffanyphan_aesthetic_spa_facial_treatment_close-up_of_a_young__967384bc-c8e1-4513-9c1d-6ec76091deda.png',
            'lift-tone-facial': '/assets/images/services/facial/7.jpg',
            'detox-co2-facial': '/assets/images/services/facial/8.jpg',
            'snow-white-facial': '/assets/images/services/facial/9.jpg',
            'hydrafacial': '/assets/images/services/facial/u1813139795_httpss.mj.runSiHPA985TzE_close-up_of_a_young_Latina_e02f46cc-4fea-4d2f-bcd9-a8600675df41.png',
            'nano-diamond-facial': '/assets/images/services/facial/tiffanyphan_luxury_spa_skincare_treatment_close-up_of_a_beautif_025b1b16-a1d9-422c-b26a-19f242ef4713.png',

            // Medical Skin
            'skin-detox': '/assets/images/services/medical-skin/2.jpg',
            'skin-renewal': '/assets/images/services/medical-skin/5.jpg',
            'vip-whitening': '/assets/images/services/medical-skin/12.jpg',
            'melasma-treatment': '/assets/images/services/medical-skin/18.jpg',
            'skin-tag-removal': '/assets/images/services/medical-skin/19.jpg',

            // Advanced
            'acne-scar-treatment': '/assets/images/services/advanced-treatment/1.jpg',
            'back-acne-treatment': '/assets/images/services/advanced-treatment/4.jpg',

            // Anti-Aging (XERF)
            'xerf-skin-lifting': '/assets/images/services/anti-aging/3.jpg',

            // Injectables (Category mapping fallback usually, but here specific IDs)
            // If services.json contained specific injectable services they would go here.
            // Mapping categories to generic images if service specific not found:
        }


        // 3. Seed Services
        if (servicesData.services) {
            for (const service of servicesData.services) {
                if (service.categoryId === 'packages' || service.isPackage) continue

                const existing = await payload.find({
                    collection: 'services',
                    where: { slug: { equals: service.id } },
                })

                const royalPoint = Math.round(service.price / 0.03)
                const imagePath = SERVICE_IMAGE_MAP[service.id] || CATEGORY_DEFAULT_IMAGES[service.categoryId];
                let mediaId: any = null;

                if (imagePath) {
                    mediaId = await uploadMedia(imagePath, service.name.en);
                }

                if (existing.docs.length > 0) {
                    await payload.update({
                        collection: 'services',
                        id: existing.docs[0].id,
                        data: {
                            royalPoint,
                            ...(mediaId ? { image: mediaId } : {}), // Update relation
                            imageUrl: imagePath || service.image // Keep flat URL as fallback
                        } as any
                    })
                    logs.push(`Updated Service: ${service.name.en}`)
                } else {
                    const categoryId = await getCategoryId(service.categoryId)
                    if (!categoryId) {
                        logs.push(`SKIPPED Service: ${service.name.en} (Category ${service.categoryId} not found)`)
                        continue
                    }

                    const newService = await (payload.create as any)({
                        collection: 'services',
                        data: {
                            name: service.name.vi,
                            slug: service.id,
                            category: categoryId,
                            duration: service.duration,
                            price: service.price,
                            royalPoint,
                            description: service.description?.vi,
                            isInternal: false,
                            ...(mediaId ? { image: mediaId } : {}),
                            imageUrl: imagePath || service.image || '/assets/images/placeholder-service.jpg'
                        },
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
                    logs.push(`Created Service: ${service.name.en}`)
                }
            }
        }

        // 4. Seed Products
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
                        data: { royalPoint } as any
                    })
                    logs.push(`Updated Product: ${product.name.en}`)
                } else {
                    const categoryId = await getCategoryId(product.category)

                    const newProduct = await (payload.create as any)({
                        collection: 'products',
                        data: {
                            name: product.name.vi,
                            slug: product.id,
                            category: categoryId,
                            brand: product.brand,
                            price: product.price,
                            royalPoint,
                            originalPrice: product.originalPrice,
                            description: product.description?.vi,
                            shortDescription: product.shortDescription?.vi,
                            ingredients: product.ingredients?.vi,
                            howToUse: product.howToUse?.vi,
                            volume: product.volume,
                            stock: product.stockQuantity || 100,
                        },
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
                    logs.push(`Created Product: ${product.name.en}`)
                }
            }
        }

        return NextResponse.json({ success: true, message: 'Seeding complete', logs })

    } catch (error) {
        console.error('API Seed Error', error)
        return NextResponse.json({ success: false, error: String(error) }, { status: 500 })
    }
}
