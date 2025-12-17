import payload from 'payload'
import { Service, Product } from '@/payload-types'

interface GMBServiceItem {
  name: string;
  description?: string;
  price?: {
    currencyCode: string;
    units: string;
    nanos?: number;
  };
  category?: string;
}

interface GMBProductItem {
  name: string;
  description?: string;
  price?: {
    currencyCode: string;
    units: string;
    nanos?: number;
  };
  category?: string;
  media?: string[]; // URLs
}

/**
 * Syncs Payload Services to Google Business Profile
 * Maps 'Services' collection to GMB Service Items
 */
export async function syncServicesToGMB() {
  try {
    // 1. Get Settings
    const settings = await payload.findGlobal({
      slug: 'marketing-settings' as any,
    }) as any

    if (!settings.googleBusiness?.enabled || !settings.googleBusiness.locationId) {
      throw new Error('GMB Integration is not enabled or configured.')
    }

    const locationId = settings.googleBusiness.locationId;

    // 2. Fetch Services from Payload
    const services = await payload.find({
      collection: 'services' as any,
      limit: 100,
      where: {
        _status: { equals: 'published' }
      }
    });

    // 3. Map to GMB Format
    const gmbServices: GMBServiceItem[] = services.docs.map((service: any) => ({
      name: service.name?.vi || service.name?.en || 'Untitled Service',
      description: service.description?.vi || service.description?.en || '',
      price: {
        currencyCode: 'VND',
        units: service.price?.toString() || '0',
      },
      category: service.category?.name?.vi || 'General',
    }));

    // 4. Push to GMB API (Mock)
    console.log(`[GMB Sync] Pushing ${gmbServices.length} services to Location ${locationId}...`);
    
    // TODO: Use 'googleapis' library
    // const mybusiness = google.mybusinessbusinessinformation('v1');
    // await mybusiness.locations.updateAttributes(...) or specialized Service API

    return {
      success: true,
      count: gmbServices.length
    };

  } catch (error) {
    console.error('[GMB Service Sync Error]', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

/**
 * Syncs Payload Products to Google Business Profile
 * Maps 'Products' collection to GMB Product Items
 */
export async function syncProductsToGMB() {
  try {
    // 1. Get Settings
    const settings = await payload.findGlobal({
      slug: 'marketing-settings' as any,
    }) as any

    if (!settings.googleBusiness?.enabled || !settings.googleBusiness.locationId) {
      throw new Error('GMB Integration is not enabled or configured.')
    }

    const locationId = settings.googleBusiness.locationId;

    // 2. Fetch Products from Payload
    const products = await payload.find({
      collection: 'products' as any,
      limit: 100,
      where: {
        _status: { equals: 'published' }
      }
    });

    // 3. Map to GMB Format
    const gmbProducts: GMBProductItem[] = products.docs.map((product: any) => ({
      name: product.name,
      description: product.description || '',
      price: {
        currencyCode: 'VND',
        units: product.price?.toString() || '0',
      },
      category: product.category?.name || 'Retail',
      media: product.images?.map((img: any) => img.url).filter(Boolean) || []
    }));

    // 4. Push to GMB API (Mock)
    console.log(`[GMB Product Sync] Pushing ${gmbProducts.length} products to Location ${locationId}...`);

    // TODO: Use 'googleapis' library
    // await mybusiness.locations.products.create(...)

    return {
      success: true,
      count: gmbProducts.length
    };

  } catch (error) {
    console.error('[GMB Product Sync Error]', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}
