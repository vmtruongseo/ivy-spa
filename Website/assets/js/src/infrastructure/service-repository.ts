/**
 * Service Repository
 * 
 * Centralized access to Service data.
 * Abstracts the data source (CMS vs Local JSON).
 * 
 * @module infrastructure/service-repository
 */

import { cmsAdapter } from './cms-adapter.js';
import type { Service, ServiceCategory } from '../../types/global.js';

class ServiceRepository {
    private servicesCache: Service[] | null = null;
    private categoriesCache: ServiceCategory[] | null = null;
    private useCms: boolean = true; // Toggle to switch between CMS and JSON

    /**
     * Get all services
     * Tries CMS first, falls back to local JSON if configured or if CMS fails.
     */
    async getAllServices(): Promise<Service[]> {
        if (this.servicesCache) {
            return this.servicesCache;
        }

        let services: Service[] = [];

        if (this.useCms) {
            try {
                services = await cmsAdapter.getServices();
                if (services.length > 0) {
                    this.servicesCache = services;
                    return services;
                }
            } catch (error) {
                console.warn('ServiceRepository: CMS fetch failed, falling back to local JSON.', error);
            }
        }

        // Fallback to local JSON
        try {
            const data = await this.fetchLocalJson();
            services = [];
            if (data.categories) {
                data.categories.forEach((category: any) => {
                    if (category.services) {
                        category.services.forEach((service: any) => {
                            services.push({
                                ...service,
                                categoryId: category.id
                            });
                        });
                    }
                });
            }
            this.servicesCache = services;
        } catch (error) {
            console.error('ServiceRepository: Failed to load services from JSON.', error);
            services = [];
        }

        return services;
    }

    /**
     * Get all categories
     */
    async getAllCategories(): Promise<ServiceCategory[]> {
        if (this.categoriesCache) {
            return this.categoriesCache;
        }

        let categories: ServiceCategory[] = [];

        if (this.useCms) {
            try {
                categories = await cmsAdapter.getCategories();
                if (categories.length > 0) {
                    this.categoriesCache = categories;
                    return categories;
                }
            } catch (error) {
                console.warn('ServiceRepository: CMS fetch failed for categories, falling back to local JSON.', error);
            }
        }

        // Fallback to local JSON
        try {
            const data = await this.fetchLocalJson();
            categories = data.categories || [];
            this.categoriesCache = categories;
        } catch (error) {
            console.error('ServiceRepository: Failed to load categories from JSON.', error);
            categories = [];
        }

        return categories;
    }

    /**
     * Get services with category metadata
     * Useful for listing pages that need category name/icon
     */
    async getServicesWithCategoryInfo(): Promise<any[]> {
        const services = await this.getAllServices();
        const categories = await this.getAllCategories();

        return services.map(service => {
            const category = categories.find(c => c.id === service.categoryId);
            return {
                ...service,
                categoryName: category?.name,
                categorySlug: category?.slug,
                categoryIcon: category?.icon || 'spa'
            };
        });
    }

    /**
     * Get service by ID or Slug
     */
    async getServiceById(idOrSlug: string): Promise<Service | undefined> {
        const services = await this.getAllServices();
        return services.find(s => s.id === idOrSlug || s.slug === idOrSlug);
    }

    /**
     * Get services by Category ID
     */
    async getServicesByCategory(categoryId: string): Promise<Service[]> {
        const services = await this.getAllServices();
        return services.filter(s => s.categoryId === categoryId);
    }

    private async fetchLocalJson(): Promise<any> {
        // Determine path based on current location (simple heuristic)
        const path = window.location.pathname.includes('/pages/') 
            ? '../assets/data/services.json' 
            : 'assets/data/services.json';
            
        const response = await fetch(path);
        return await response.json();
    }
}

export const serviceRepository = new ServiceRepository();
