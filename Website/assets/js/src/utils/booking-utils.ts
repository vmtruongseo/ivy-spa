/**
 * Shared Booking Utilities
 * Common functions used by both booking-modal and booking-page
 * Prevents code duplication and ensures consistency
 * 
 * @module utils/booking-utils
 * @version 1.0.0
 */

import type { Service, ServiceCategory, Location, Language } from '../../types/global.js';

// ========================================
// DISTANCE CALCULATION
// ========================================

/**
 * Calculate distance between two coordinates using Haversine formula
 * @param lat1 - Latitude of first point
 * @param lng1 - Longitude of first point
 * @param lat2 - Latitude of second point
 * @param lng2 - Longitude of second point
 * @returns Distance in kilometers
 */
export function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// ========================================
// SERVICE FILTERING
// ========================================

/**
 * Filter services by category
 * @param services - Array of all services
 * @param categoryId - Category ID to filter by
 * @returns Filtered array of services
 */
export function filterServicesByCategory(services: Service[], categoryId: string): Service[] {
    if (!categoryId) return services;
    return services.filter(service => service.categoryId === categoryId);
}

/**
 * Filter services by search query
 * @param services - Array of services to search
 * @param query - Search query string
 * @param language - Current language for searching localized names
 * @returns Filtered array of services
 */
export function filterServicesBySearch(services: Service[], query: string, language: Language = 'vi'): Service[] {
    if (!query || query.trim() === '') return services;
    
    const searchLower = query.toLowerCase().trim();
    
    return services.filter(service => {
        const name = service.name[language] || service.name.vi;
        const desc = service.description?.[language] || service.description?.vi || '';
        
        return name.toLowerCase().includes(searchLower) || 
               desc.toLowerCase().includes(searchLower);
    });
}

/**
 * Apply multiple filters to services
 * @param services - Array of all services
 * @param filters - Filter options
 * @returns Filtered array of services
 */
export function applyServiceFilters(
    services: Service[], 
    filters: {
        categoryId?: string;
        searchQuery?: string;
        language?: Language;
    }
): Service[] {
    let filtered = services;
    
    if (filters.categoryId) {
        filtered = filterServicesByCategory(filtered, filters.categoryId);
    }
    
    if (filters.searchQuery) {
        filtered = filterServicesBySearch(filtered, filters.searchQuery, filters.language);
    }
    
    return filtered;
}

// ========================================
// CATEGORY HELPERS
// ========================================

/**
 * Get category name by ID
 * @param categories - Array of all categories
 * @param categoryId - Category ID
 * @param language - Current language
 * @returns Category name or fallback
 */
export function getCategoryName(categories: ServiceCategory[], categoryId: string, language: Language = 'vi'): string {
    const category = categories.find(cat => cat.id === categoryId);
    if (!category) return 'Dịch vụ';
    return category.name[language] || category.name.vi;
}

/**
 * Get category icon by ID
 * @param categories - Array of all categories
 * @param categoryId - Category ID
 * @returns Material icon name
 */
export function getCategoryIcon(categories: ServiceCategory[], categoryId: string): string {
    const category = categories.find(cat => cat.id === categoryId);
    return category?.icon || 'spa';
}

// ========================================
// LOCATION HELPERS
// ========================================

/**
 * Find nearest location from GPS coordinates
 * @param userLat - User's latitude
 * @param userLng - User's longitude
 * @param locations - Array of all locations
 * @returns Nearest location or null
 */
export function findNearestLocation(
    userLat: number, 
    userLng: number, 
    locations: Location[]
): { location: Location; distance: number } | null {
    let nearestLocation: Location | null = null;
    let minDistance = Infinity;
    
    locations.forEach(loc => {
        // Check both coordinates paths
        const coords = loc.coordinates || (loc as any).googleMaps?.coordinates;
        
        if (!coords) {
            console.warn(`[Booking Utils] Location missing coordinates: ${loc.id}`);
            return;
        }
        
        const distance = calculateDistance(userLat, userLng, coords.lat, coords.lng);
        console.log(`[Booking Utils] Distance to ${loc.name.vi}: ${distance.toFixed(2)} km`);
        
        if (distance < minDistance) {
            minDistance = distance;
            nearestLocation = loc;
        }
    });
    
    return nearestLocation ? { location: nearestLocation, distance: minDistance } : null;
}

/**
 * Get location name in current language
 * @param location - Location object
 * @param language - Current language
 * @returns Localized location name
 */
export function getLocationName(location: Location, language: Language = 'vi'): string {
    return location.name[language] || location.name.vi;
}

/**
 * Get location address in current language
 * @param location - Location object
 * @param language - Current language
 * @returns Localized full address
 */
export function getLocationAddress(location: Location, language: Language = 'vi'): string {
    if (location.address?.full) {
        return location.address.full[language] || location.address.full.vi;
    }
    return '';
}

// ========================================
// PRICE & DURATION FORMATTING
// ========================================

/**
 * Format service price for display
 * @param service - Service object
 * @param language - Current language
 * @returns Formatted price string (CAD for Canada locations)
 */
export function formatServicePrice(service: Service, language: Language = 'vi'): string {
    const isFree = service.isFree || service.price === 0;
    
    if (isFree) {
        return language === 'en' ? 'FREE' : 'Miễn phí';
    }
    
    const price = typeof service.price === 'number' ? service.price : 0;
    // Format for CAD (Canadian Dollar)
    return language === 'en' 
        ? `$${price.toLocaleString('en-CA')}` 
        : `$${price.toLocaleString('en-CA')}`;
}

/**
 * Format duration for display
 * @param minutes - Duration in minutes
 * @param language - Current language
 * @returns Formatted duration string
 */
export function formatDuration(minutes: number, language: Language = 'vi'): string {
    if (!minutes) return '';
    
    if (minutes >= 60) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        
        if (mins === 0) {
            return language === 'en' ? `${hours}h` : `${hours} giờ`;
        }
        
        return language === 'en' ? `${hours}h ${mins}m` : `${hours} giờ ${mins} phút`;
    }
    
    return language === 'en' ? `${minutes}m` : `${minutes} phút`;
}

/**
 * Calculate total price of selected services
 * @param services - Array of all services
 * @param selectedServiceIds - Array of selected service IDs
 * @returns Total price
 */
export function calculateTotalPrice(services: Service[], selectedServiceIds: string[]): number {
    return selectedServiceIds.reduce((total, serviceId) => {
        const service = services.find(s => s.id === serviceId);
        if (!service) return total;
        
        const price = typeof service.price === 'number' ? service.price : 0;
        return total + price;
    }, 0);
}

/**
 * Calculate total duration of selected services
 * @param services - Array of all services
 * @param selectedServiceIds - Array of selected service IDs
 * @returns Total duration in minutes
 */
export function calculateTotalDuration(services: Service[], selectedServiceIds: string[]): number {
    return selectedServiceIds.reduce((total, serviceId) => {
        const service = services.find(s => s.id === serviceId);
        if (!service) return total;
        
        const duration = service.duration || 0;
        return total + duration;
    }, 0);
}

// ========================================
// DATE & TIME HELPERS
// ========================================

/**
 * Format date for display
 * @param date - Date object
 * @param language - Current language
 * @returns Formatted date string
 */
export function formatDate(date: Date, language: Language = 'vi'): string {
    const locale = language === 'en' ? 'en-US' : 'vi-VN';
    
    return date.toLocaleDateString(locale, {
        weekday: 'short',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

/**
 * Get quick date options (today, tomorrow, this week)
 * @returns Array of date objects with labels
 */
export function getQuickDateOptions(language: Language = 'vi'): Array<{ value: Date; label: string }> {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const options = [
        { value: today, label: language === 'en' ? 'Today' : 'Hôm nay' },
        { value: tomorrow, label: language === 'en' ? 'Tomorrow' : 'Ngày mai' }
    ];
    
    return options;
}

// ========================================
// VALIDATION
// ========================================

/**
 * Validate phone number (Vietnamese format)
 * @param phone - Phone number string
 * @returns True if valid
 */
export function validatePhone(phone: string): boolean {
    // Vietnamese phone: 10 digits, starts with 0
    const phoneRegex = /^0\d{9}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}

/**
 * Validate email
 * @param email - Email string
 * @returns True if valid
 */
export function validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate booking step completion
 * @param step - Step number
 * @param bookingData - Current booking state
 * @returns True if step can proceed
 */
export function canProceedToNextStep(
    step: number, 
    bookingData: {
        locationId?: string;
        selectedServices?: string[];
        selectedStaff?: string | null;
        selectedDate?: Date | null;
        selectedTime?: string | null;
    }
): boolean {
    switch (step) {
        case 1:
            return !!bookingData.locationId;
        case 2:
            return !!bookingData.selectedServices && bookingData.selectedServices.length > 0;
        case 3:
            // Staff is optional (can be auto-assigned)
            return true;
        case 4:
            return !!bookingData.selectedDate && !!bookingData.selectedTime;
        default:
            return false;
    }
}

// ========================================
// EXPORTS
// ========================================

export default {
    calculateDistance,
    filterServicesByCategory,
    filterServicesBySearch,
    applyServiceFilters,
    getCategoryName,
    getCategoryIcon,
    findNearestLocation,
    getLocationName,
    getLocationAddress,
    formatServicePrice,
    formatDuration,
    calculateTotalPrice,
    calculateTotalDuration,
    formatDate,
    getQuickDateOptions,
    validatePhone,
    validateEmail,
    canProceedToNextStep
};
