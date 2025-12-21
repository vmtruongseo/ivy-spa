'use client';

import { useState, useEffect } from 'react';

export interface Location {
    id: string;
    name: string;
    code?: string;
    address?: string | {
        street?: string;
        city?: string;
        province?: string;
        [key: string]: any;
    };
}

const STORAGE_KEY = 'kiosk_location';

export function useKioskLocation() {
    const [location, setLocationState] = useState<Location | null>(null);
    const [isInitialized, setIsInitialized] = useState(false);

    useEffect(() => {
        // Load from local storage on mount
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            try {
                setLocationState(JSON.parse(stored));
            } catch (e) {
                console.error('Failed to parse stored location', e);
                localStorage.removeItem(STORAGE_KEY);
            }
        }
        setIsInitialized(true);
    }, []);

    const setLocation = (loc: Location) => {
        setLocationState(loc);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
    };

    const clearLocation = () => {
        setLocationState(null);
        localStorage.removeItem(STORAGE_KEY);
    };

    return {
        location,
        setLocation,
        clearLocation,
        isInitialized
    };
}
