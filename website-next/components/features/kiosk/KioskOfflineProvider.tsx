"use client";

import { SWRConfig } from 'swr';
import React, { useEffect, useState } from 'react';

export function KioskOfflineProvider({ children }: { children: React.ReactNode }) {
    // Defines the SWR cache provider to use localStorage
    const [provider] = useState(() => {
        if (typeof window === 'undefined') return undefined; // No cache on server

        // Initialize from localStorage
        const map = new Map(JSON.parse(localStorage.getItem('kiosk-api-cache') || '[]'));

        // Save to localStorage before unload
        window.addEventListener('beforeunload', () => {
            const appCache = JSON.stringify(Array.from(map.entries()));
            localStorage.setItem('kiosk-api-cache', appCache);
        });

        // Also save on visibility change (mobile/kiosk app switch)
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden') {
                const appCache = JSON.stringify(Array.from(map.entries()));
                localStorage.setItem('kiosk-api-cache', appCache);
            }
        });

        // Helper to return the map
        return () => map;
    });

    return (
        <SWRConfig value={{
            provider: provider as any,
            revalidateOnFocus: false, // Don't revalidate aggressively in Kiosk
            revalidateOnReconnect: true,
            dedupingInterval: 60000, // 1 minute dedupe
            shouldRetryOnError: false // Don't retry indefinitely if offline
        }}>
            {children}
        </SWRConfig>
    );
}
