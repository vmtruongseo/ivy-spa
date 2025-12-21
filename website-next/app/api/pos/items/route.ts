import { getPayloadClient } from '@/lib/payload';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const payload = await getPayloadClient();
    const { searchParams } = new URL(req.url);
    const locale = searchParams.get('locale') as 'en' | 'vi' || 'vi'; // Default to vietnamese if not specified

    // Fetch Services
    const services = await payload.find({
      collection: 'services',
      limit: 1000,
      locale: locale,
      depth: 1,
      select: {
        name: true,
        price: true,
        category: true,
        duration: true,
        image: true,
        imageUrl: true,
        // isBestSeller: true, // Removed as not in schema
        // isPopular: true, // Removed as not in schema
      },
    });

    // Fetch Products
    const products = await payload.find({
      collection: 'products',
      limit: 1000,
      locale: locale,
      depth: 1,
      select: {
        name: true,
        price: true,
        category: true,
        inStock: true,
        image: true,
        bestseller: true,
        featured: true,
      },
    });

    // Fetch Packages
    const packages = await payload.find({
      collection: 'packages' as any,
      limit: 1000,
      locale: locale,
      depth: 1,
      select: {
        name: true,
        price: true,
        items: true,
        image: true,
      },
    });

    // Map to POSItem format
    const posItems = [
      ...services.docs.map((doc: any) => {
        const categoryObj = doc.category;
        const categoryId = typeof categoryObj === 'object' ? categoryObj?.id : categoryObj;
        const categoryName = typeof categoryObj === 'object' ? (categoryObj?.name || categoryObj?.title) : categoryObj;

        return {
          id: doc.id,
          name: doc.name,
          price: doc.price,
          category: categoryId || 'service',
          categoryName: categoryName || 'Service',
          type: 'service',
          duration: doc.duration,
          image: doc.image?.url || doc.imageUrl || null,
          originalCategory: categoryObj, // Pass full object for fallback logic if needed
          isBestSeller: doc.isBestSeller || doc.isPopular || false
        };
      }),
      ...products.docs.map((doc: any) => {
        const categoryObj = doc.category;
        const categoryId = typeof categoryObj === 'object' ? categoryObj?.id : categoryObj;
        const categoryName = typeof categoryObj === 'object' ? (categoryObj?.name || categoryObj?.title) : categoryObj;

        return {
          id: doc.id,
          name: doc.name,
          price: doc.price,
          category: categoryId || 'product',
          categoryName: categoryName || 'Product',
          type: 'product',
          stock: doc.inStock,
          image: doc.image?.url || null,
          originalCategory: categoryObj,
          isBestSeller: doc.bestseller || doc.featured || false
        };
      }),
      ...packages.docs.map((doc: any) => ({
        id: doc.id,
        name: doc.name,
        price: doc.price,
        category: 'package',
        categoryName: 'Packages',
        type: 'package',
        image: doc.image?.url || null,
        items: doc.items?.map((i: any) => ({
          item: typeof i.item === 'string' ? i.item : i.item.id,
          total: i.quantity
        })),
        isBestSeller: false
      })),
    ];

    // Sort by Best Seller (true first)
    posItems.sort((a, b) => (a.isBestSeller === b.isBestSeller ? 0 : a.isBestSeller ? -1 : 1));

    return NextResponse.json(posItems);
  } catch (error) {
    console.error('Error fetching POS items:', error);
    return NextResponse.json({ error: 'Failed to fetch items' }, { status: 500 });
  }
}
