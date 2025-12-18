
import { getPayloadClient } from '../lib/payload';

const PRODUCTS_TO_SEED = [
    {
        name: { en: 'HA Serum', vi: 'Serum HA' },
        price: 110,
        type: 'retail',
        inStock: true,
        manageStock: true,
        stockQuantity: 100,
        categoryName: 'Skincare', // Will try to find or create
        description: 'Hydrating Hyaluronic Acid Serum'
    },
    {
        name: { en: 'PDRN EGF Cream', vi: 'Kem PDRN EGF' },
        price: 110,
        type: 'retail',
        inStock: true,
        manageStock: true,
        stockQuantity: 50,
        categoryName: 'Skincare'
    },
    {
        name: { en: 'Sunscreen', vi: 'Kem chống nắng' },
        price: 45,
        type: 'retail',
        inStock: true,
        manageStock: true,
        stockQuantity: 200,
        categoryName: 'Skincare'
    },
    {
        name: { en: 'The Whoo Lipsticks', vi: 'Son The Whoo' },
        price: 35,
        type: 'retail',
        inStock: true,
        manageStock: true,
        stockQuantity: 30,
        categoryName: 'Cosmetics'
    },
    {
        name: { en: 'Peeling Gel', vi: 'Gel tẩy tế bào chết' },
        price: 45,
        type: 'retail',
        inStock: true,
        manageStock: true,
        stockQuantity: 80,
        categoryName: 'Skincare'
    },
    {
        name: { en: 'Whitening Body Lotion', vi: 'Sữa dưỡng thể trắng da' },
        price: 75,
        type: 'retail',
        inStock: true,
        manageStock: true,
        stockQuantity: 60,
        categoryName: 'Body Care'
    },
    {
        name: { en: 'Moisturizing Lotion Vitamin E', vi: 'Lotion dưỡng ẩm Vitamin E' },
        price: 60,
        type: 'retail',
        inStock: true,
        manageStock: true,
        stockQuantity: 90,
        categoryName: 'Body Care'
    }
];

async function seedProducts() {
    const payload = await getPayloadClient();
    console.log('🌱 Starting product reseed...');

    // 1. Delete existing products
    console.log('🗑️ Deleting existing products...');
    await payload.delete({
        collection: 'products',
        where: {},
    });
    console.log('✅ All existing products deleted.');

    // 2. Ensure Categories exist
    const categoriesMap = new Map();

    for (const p of PRODUCTS_TO_SEED) {
        if (!categoriesMap.has(p.categoryName)) {
            // Check if exists
            const existing = await payload.find({
                collection: 'categories',
                where: { 'name.en': { equals: p.categoryName } },
                limit: 1
            });

            if (existing.docs.length > 0) {
                categoriesMap.set(p.categoryName, existing.docs[0].id);
            } else {
                // Create
                console.log(`Creating category: ${p.categoryName}`);
                const newCat = await payload.create({
                    collection: 'categories',
                    data: {
                        name: p.categoryName,
                        slug: p.categoryName.toLowerCase().replace(/ /g, '-').replace(/[^a-z0-9-]/g, ''),
                        type: 'product',
                    } as any
                });
                categoriesMap.set(p.categoryName, newCat.id);
            }
        }
    }

    // 3. Create Products
    for (const p of PRODUCTS_TO_SEED) {
        console.log(`Creating product: ${p.name.en}...`);
        await payload.create({
            collection: 'products',
            data: {
                name: p.name,
                price: p.price,
                type: 'retail',
                inStock: p.inStock,
                manageStock: p.manageStock,
                stockQuantity: p.stockQuantity,
                category: categoriesMap.get(p.categoryName),
                currency: 'USD',
                name: p.name.en,
                slug: p.name.en.toLowerCase().replace(/ /g, '-').replace(/[^a-z0-9-]/g, ''),
                brand: 'IVY Spa', // Default brand
            }
        });
    }

    console.log('✨ Product reseeding complete!');
    process.exit(0);
}

seedProducts().catch(console.error);
