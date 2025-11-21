/**
 * IVY Beauty & Spa - Automatic Base URL Detection
 * Auto-detects environment and sets appropriate base URL
 * Works for: Local dev, Production, File system
 * 
 * @module infrastructure/base-url-auto
 * @version 2.0.0 (TypeScript)
 * 
 * Usage: Include this script FIRST in <head> before any other resources
 */

(function (): void {
    'use strict';

    // Get current environment
    const hostname = window.location.hostname;
    const protocol = window.location.protocol;
    const pathname = window.location.pathname;

    let baseUrl = '/';

    // Detect environment and set base URL
    if (hostname === 'foundamedia.com' || hostname === 'www.foundamedia.com') {
        // Production environment
        baseUrl = '/demo/ivy-spa/';
        console.log('🌐 Environment: Production');
    } else if (protocol === 'file:') {
        // Local file system (not recommended, use dev server instead)
        const currentPath = pathname.substring(0, pathname.lastIndexOf('/') + 1);
        baseUrl = window.location.origin + currentPath;
        console.log('📁 Environment: File System (Use dev server for better experience)');
    } else {
        // Local development server (http://localhost:xxxx or http://127.0.0.1:xxxx)
        baseUrl = '/';
        console.log('💻 Environment: Local Dev Server');
    }

    // Create and inject base tag
    const baseTag = document.createElement('base');
    baseTag.href = baseUrl;

    // Insert base tag as first child of <head>
    const head = document.head || document.getElementsByTagName('head')[0];
    const firstChild = head.firstChild;
    if (firstChild) {
        head.insertBefore(baseTag, firstChild);
    } else {
        head.appendChild(baseTag);
    }

    // Log for debugging
    console.log('✅ Base URL set to:', baseUrl);
    console.log('📍 Full base URI:', document.baseURI);

    // Add global utility to check current base
    window.IVY_BASE_URL = baseUrl;

})();

// Global type extension
declare global {
    interface Window {
        IVY_BASE_URL: string;
    }
}

export {};
