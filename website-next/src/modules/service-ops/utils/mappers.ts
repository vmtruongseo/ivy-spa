import { Service as PayloadService, Category as PayloadCategory, Package as PayloadPackage } from '@/payload-types';
import { Service as AppService, ServiceCategory as AppCategory } from '@/types/service';
import { Package as AppPackage } from '@/src/types/package-shim';

export const mapPayloadToAppService = (service: PayloadService): AppService => {
    const categoryId = typeof service.category === 'object' && service.category ? service.category.id : (service.category as string) || '';

    return {
        id: service.id,
        categoryId: categoryId,
        name: {
            vi: service.name,
            en: service.name
        },
        image: typeof service.image === 'object' ? service.image?.url || '' : (service.image as string) || '',
        duration: service.duration,
        price: service.price,
        description: {
            vi: '',
            en: ''
        },
        slug: service.slug || ''
    };
}

export const mapPayloadToAppCategory = (category: PayloadCategory): AppCategory => {
    return {
        id: category.id,
        slug: category.slug || '',
        name: {
            vi: category.name,
            en: category.name,
        },
        description: {
            vi: category.description || '',
            en: category.description || '',
        },
        image: typeof category.image === 'object' ? category.image?.url || '' : (category.image as string) || '',
        icon: category.icon || '',
        order: category.order || 0,
        isFeatured: category.isFeatured || false,
        services: [],
    };
}

export const mapPayloadToAppPackage = (pkg: PayloadPackage): AppPackage => {
    if (!pkg) {
        return {
            id: '',
            name: { vi: '', en: '' },
            description: { vi: '', en: '' },
            image: '',
            price: 0,
            items: [],
            isOutcomeBased: false,
            updatedAt: '',
            createdAt: ''
        } as unknown as AppPackage;
    }
    return {
        id: pkg.id,
        name: {
            vi: pkg.name,
            en: pkg.name
        },
        description: {
            vi: pkg.description || '',
            en: pkg.description || ''
        },
        image: pkg.image,
        gallery: pkg.gallery?.map(g => ({
            image: g.image,
            id: g.id || undefined
        })),
        price: pkg.price,
        originalPrice: pkg.originalPrice || undefined,
        validityDays: pkg.validityDays || undefined,
        items: pkg.items?.map(item => ({
            item: item.item,
            quantity: item.quantity,
            id: item.id || undefined
        })),
        isOutcomeBased: pkg.isOutcomeBased || false,
        updatedAt: pkg.updatedAt,
        createdAt: pkg.createdAt
    };
}
