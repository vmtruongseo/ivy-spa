/**
 * CMS Adapter
 * 
 * Handles communication between the Website frontend and the Payload CMS backend.
 * Adapts CMS data structures to the Website's internal types.
 * 
 * @module infrastructure/cms-adapter
 */

import type { Service, ServiceCategory } from '../../types/global.js';

// Configuration
const CMS_API_URL = 'http://localhost:3000/api';
const FALLBACK_DATA_URL = '/assets/data/services.json';

/**
 * Response structure from Payload CMS
 */
interface PayloadResponse<T> {
    docs: T[];
    totalDocs: number;
    limit: number;
    totalPages: number;
    page: number;
    pagingCounter: number;
    hasPrevPage: boolean;
    hasNextPage: boolean;
    prevPage: number | null;
    nextPage: number | null;
}

/**
 * Service structure from Payload CMS
 */
interface PayloadService {
    id: string;
    name: any; // Localized
    price: number;
    category: string | PayloadCategory; // ID or object
    image: string | PayloadMedia; // ID or object
    imageUrl?: string;
    description: any; // RichText
    duration: number;
    isFree?: boolean;
    isFirstTimeOnly?: boolean;
    highlights?: Array<{
        icon: string;
        text: any;
    }>;
    benefits?: Array<{
        icon: string;
        title: any;
        description: any;
    }>;
    createdAt: string;
    updatedAt: string;
    slug?: string;
}

interface PayloadCategory {
    id: string;
    name: any;
    icon?: string;
    imageUrl?: string;
    description?: any;
    slug?: string;
}

interface PayloadMedia {
    id: string;
    url: string;
    alt: string;
}

class CmsAdapter {
    private baseUrl: string;

    constructor(baseUrl: string = CMS_API_URL) {
        this.baseUrl = baseUrl;
    }

    /**
     * Fetch all services from CMS
     */
    async getServices(): Promise<Service[]> {
        try {
            const response = await fetch(`${this.baseUrl}/services?limit=100&locale=all`);
            
            if (!response.ok) {
                throw new Error(`CMS Error: ${response.statusText}`);
            }

            const data: PayloadResponse<PayloadService> = await response.json();
            
            return data.docs.map(this.mapPayloadServiceToService);

        } catch (error) {
            console.warn('CMS unavailable, falling back to local data for services');
            return this.getFallbackServices();
        }
    }

    /**
     * Fetch all categories from CMS
     */
    async getCategories(): Promise<ServiceCategory[]> {
        try {
            const response = await fetch(`${this.baseUrl}/categories?limit=100&locale=all`);
            
            if (!response.ok) {
                throw new Error(`CMS Error: ${response.statusText}`);
            }

            const data: PayloadResponse<PayloadCategory> = await response.json();
            
            return data.docs.map(this.mapPayloadCategoryToCategory);

        } catch (error) {
            console.warn('CMS unavailable, falling back to local data for categories');
            return this.getFallbackCategories();
        }
    }

    private async getFallbackData(): Promise<{ services: Service[], categories: ServiceCategory[] }> {
        try {
            const response = await fetch(FALLBACK_DATA_URL);
            if (!response.ok) throw new Error(`Fallback Error: ${response.statusText}`);
            return await response.json();
        } catch (error) {
            console.error('Failed to fetch fallback data:', error);
            return { services: [], categories: [] };
        }
    }

    private async getFallbackServices(): Promise<Service[]> {
        const data = await this.getFallbackData();
        return (data.services || []).map((service: any) => ({
            ...service,
            slug: service.slug || service.id,
            shortDescription: service.shortDescription || service.description || { en: '', vi: '' },
            benefits: service.benefits?.map((b: any) => b.title || b),
            highlights: service.highlights?.map((h: any) => h.text || h)
        }));
    }

    private async getFallbackCategories(): Promise<ServiceCategory[]> {
        const data = await this.getFallbackData();
        return (data.categories || []).map((category: any) => ({
            ...category,
            slug: category.slug || category.id
        }));
    }

    /**
     * Map Payload Service to Website Service
     */
    private mapPayloadServiceToService(payloadService: PayloadService): Service {
        const categoryId = typeof payloadService.category === 'object' 
            ? payloadService.category.id 
            : payloadService.category;

        // Handle image
        let imageUrl = '';
        if (payloadService.imageUrl) {
            imageUrl = payloadService.imageUrl;
        } else if (payloadService.image && typeof payloadService.image === 'object' && payloadService.image.url) {
            imageUrl = payloadService.image.url;
        }

        return {
            id: payloadService.id,
            categoryId: categoryId || '',
            slug: payloadService.slug || payloadService.id,
            
            name: {
                en: payloadService.name?.en || payloadService.name || '',
                vi: payloadService.name?.vi || payloadService.name || ''
            },
            
            description: {
                en: 'Description from CMS', // Placeholder
                vi: 'Mô tả từ CMS'
            },
            
            shortDescription: {
                en: 'Short description',
                vi: 'Mô tả ngắn'
            },

            price: payloadService.price,
            duration: payloadService.duration || 60,
            image: imageUrl,
            
            benefits: payloadService.benefits?.map((b: any) => ({
                en: b.title?.en || b.title || '',
                vi: b.title?.vi || b.title || ''
            })),
            
            highlights: payloadService.highlights?.map((h: any) => ({
                en: h.text?.en || h.text || '',
                vi: h.text?.vi || h.text || ''
            })),
            
            isFree: payloadService.isFree,
        };
    }

    /**
     * Map Payload Category to Website ServiceCategory
     */
    private mapPayloadCategoryToCategory(payloadCategory: PayloadCategory): ServiceCategory {
        return {
            id: payloadCategory.id,
            slug: payloadCategory.slug || payloadCategory.id,
            name: {
                en: payloadCategory.name?.en || payloadCategory.name || '',
                vi: payloadCategory.name?.vi || payloadCategory.name || ''
            },
            description: {
                en: payloadCategory.description?.en || '',
                vi: payloadCategory.description?.vi || ''
            },
            icon: payloadCategory.icon || 'spa',
            image: payloadCategory.imageUrl || '',
            services: [] // Will be populated by repository if needed
        };
    }
}

export const cmsAdapter = new CmsAdapter();
