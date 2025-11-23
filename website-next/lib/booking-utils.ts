import { Location } from "@/types/location";
import { Service, ServiceCategory } from "@/types/service";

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
    if (!locations || locations.length === 0) return null;
    
    let nearest: Location | null = null;
    let minDistance = Infinity;
    
    for (const location of locations) {
        // Check if coordinates exist
        const coords = location.coordinates || (location as any).googleMaps?.coordinates;
        
        if (coords) {
            const distance = calculateDistance(
                userLat, 
                userLng, 
                coords.lat, 
                coords.lng
            );
            
            if (distance < minDistance) {
                minDistance = distance;
                nearest = location;
            }
        }
    }
    
    if (!nearest) return null;
    return { location: nearest, distance: minDistance };
}
