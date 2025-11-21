/**
 * IVY SPA - Base URL Auto-Detection (TypeScript)
 * Automatically detects and sets the base URL for the application
 * 
 * @version 2.0.0 (TypeScript)
 * @author IVY Beauty Spa
 */

// ========================================
// TYPES
// ========================================

type Environment = 'development' | 'production' | 'staging';

interface BaseUrlConfig {
  development: string;
  production: string;
  staging?: string;
}

// ========================================
// CONFIGURATION
// ========================================

const config: BaseUrlConfig = {
  development: 'http://localhost:8001',
  production: 'https://ivybeautyandspa.ca',
  staging: 'https://staging.ivybeautyandspa.ca'
};

// Development hostnames
const developmentHosts = [
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1'
];

// Staging hostnames
const stagingHosts = [
  'staging.ivybeautyandspa.ca',
  'test.ivybeautyandspa.ca'
];

// ========================================
// ENVIRONMENT DETECTION
// ========================================

/**
 * Detect current environment based on hostname
 */
function getEnvironment(): Environment {
  const hostname = window.location.hostname.toLowerCase();
  
  // Check development
  if (developmentHosts.includes(hostname)) {
    return 'development';
  }
  
  // Check staging
  if (stagingHosts.includes(hostname)) {
    return 'staging';
  }
  
  // Default to production
  return 'production';
}

/**
 * Get base URL for current environment
 */
function getBaseUrl(): string {
  const env = getEnvironment();
  
  // Return staging URL if available
  if (env === 'staging' && config.staging) {
    return config.staging;
  }
  
  // Return development or production URL
  return env === 'development' ? config.development : config.production;
}

/**
 * Get relative base path (for local files)
 */
function getBasePath(): string {
  const pathname = window.location.pathname;
  
  // Check if running in /Website/ subdirectory
  if (pathname.includes('/Website/')) {
    return '/Website';
  }
  
  // Check if running in /Website-TypeScript/ subdirectory
  if (pathname.includes('/Website-TypeScript/')) {
    return '/Website-TypeScript';
  }
  
  return '';
}

/**
 * Check if running in development mode
 */
function isDevelopment(): boolean {
  return getEnvironment() === 'development';
}

/**
 * Check if running in production mode
 */
function isProduction(): boolean {
  return getEnvironment() === 'production';
}

/**
 * Check if running in staging mode
 */
function isStaging(): boolean {
  return getEnvironment() === 'staging';
}

// ========================================
// WINDOW GLOBAL EXTENSIONS
// ========================================

declare global {
  interface Window {
    BASE_URL: string;
    BASE_PATH: string;
    ENVIRONMENT: Environment;
    isDevelopment: () => boolean;
    isProduction: () => boolean;
    isStaging: () => boolean;
    getBaseUrl: () => string;
    getBasePath: () => string;
    getEnvironment: () => Environment;
  }
}

// ========================================
// INITIALIZATION
// ========================================

// Set global variables
window.BASE_URL = getBaseUrl();
window.BASE_PATH = getBasePath();
window.ENVIRONMENT = getEnvironment();

// Expose utility functions
window.getBaseUrl = getBaseUrl;
window.getBasePath = getBasePath;
window.getEnvironment = getEnvironment;
window.isDevelopment = isDevelopment;
window.isProduction = isProduction;
window.isStaging = isStaging;

// Log configuration (only in development)
if (isDevelopment()) {
  console.log('[Base URL] Environment:', window.ENVIRONMENT);
  console.log('[Base URL] BASE_URL:', window.BASE_URL);
  console.log('[Base URL] BASE_PATH:', window.BASE_PATH);
  console.log('[Base URL] Full location:', window.location.href);
}

// ========================================
// EXPORTS
// ========================================

export {
  getBaseUrl,
  getBasePath,
  getEnvironment,
  isDevelopment,
  isProduction,
  isStaging
};

export type {
  Environment,
  BaseUrlConfig
};
