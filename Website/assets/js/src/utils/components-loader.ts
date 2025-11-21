/**
 * IVY SPA - Component Loader (TypeScript)
 * Dynamically loads HTML components and initializes their scripts
 * 
 * @version 2.0.0 (TypeScript)
 * @author IVY Beauty Spa
 */

// ========================================
// TYPES
// ========================================

interface ComponentLoaderOptions {
  cache?: boolean;
  timeout?: number;
  onLoad?: (componentName: string) => void;
  onError?: (componentName: string, error: Error) => void;
}

interface LoadedComponent {
  name: string;
  html: string;
  loadedAt: number;
}

// ========================================
// COMPONENT CACHE
// ========================================

const componentCache = new Map<string, LoadedComponent>();

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Get base URL for component paths
 */
function getBaseUrl(): string {
  if (window.BASE_URL) {
    return window.BASE_URL;
  }
  
  // Auto-detect from pathname
  return window.location.pathname.includes('/Website/') ? '/Website' : '';
}

/**
 * Execute scripts within a loaded component
 */
function executeScripts(container: HTMLElement): void {
  const scripts = container.querySelectorAll('script');
  
  scripts.forEach(oldScript => {
    const newScript = document.createElement('script');
    
    // Copy attributes
    Array.from(oldScript.attributes).forEach(attr => {
      newScript.setAttribute(attr.name, attr.value);
    });
    
    // Copy content
    newScript.textContent = oldScript.textContent;
    
    // Replace old script with new executable script
    if (oldScript.parentNode) {
      oldScript.parentNode.replaceChild(newScript, oldScript);
    }
  });
}

/**
 * Re-initialize global header if needed
 */
function reinitializeHeader(componentName: string): void {
  if (componentName.includes('header') && window.reinitGlobalHeader) {
    setTimeout(() => {
      if (window.reinitGlobalHeader) {
        window.reinitGlobalHeader();
        console.log('✅ [Component Loader] Re-initialized header');
      }
    }, 100);
  }
}

// ========================================
// MAIN FUNCTIONS
// ========================================

/**
 * Load a single component
 */
async function loadComponent(
  element: HTMLElement, 
  options: ComponentLoaderOptions = {}
): Promise<void> {
  const componentName = element.getAttribute('data-component');
  
  if (!componentName) {
    console.warn('[Component Loader] Element missing data-component attribute');
    return;
  }
  
  const { cache = true, timeout = 10000, onLoad, onError } = options;
  
  // Check cache if enabled
  if (cache && componentCache.has(componentName)) {
    const cached = componentCache.get(componentName)!;
    element.innerHTML = cached.html;
    executeScripts(element);
    console.log(`✅ [Component Loader] Loaded from cache: ${componentName}`);
    
    if (onLoad) {
      onLoad(componentName);
    }
    
    reinitializeHeader(componentName);
    return;
  }
  
  const baseUrl = getBaseUrl();
  const componentPath = `${baseUrl}/components/${componentName}.html`;
  console.log(`[Component Loader] Loading: ${componentPath}`);
  
  try {
    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    const response = await fetch(componentPath, {
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const html = await response.text();
    element.innerHTML = html;
    
    // Cache the component if enabled
    if (cache) {
      componentCache.set(componentName, {
        name: componentName,
        html,
        loadedAt: Date.now()
      });
    }
    
    // Execute inline scripts in the loaded component
    executeScripts(element);
    
    console.log(`✅ [Component Loader] Loaded: ${componentName}`);
    
    if (onLoad) {
      onLoad(componentName);
    }
    
    reinitializeHeader(componentName);
    
  } catch (error) {
    const errorObj = error as Error;
    console.error(`❌ [Component Loader] Failed to load ${componentName}:`, errorObj);
    
    // Display error message in the element
    element.innerHTML = `
      <div style="padding: 1rem; background: #fee; border: 1px solid #fcc; border-radius: 0.5rem;">
        <strong>Component Load Error:</strong> ${componentName}
        <br><small>${errorObj.message}</small>
      </div>
    `;
    
    if (onError) {
      onError(componentName, errorObj);
    }
  }
}

/**
 * Load all components on page
 */
async function loadAllComponents(options: ComponentLoaderOptions = {}): Promise<void> {
  const components = document.querySelectorAll<HTMLElement>('[data-component]');
  console.log(`[Component Loader] Found ${components.length} components to load`);
  
  // Load components in sequence to maintain dependency order
  for (const component of Array.from(components)) {
    await loadComponent(component, options);
  }
  
  console.log('✅ [Component Loader] All components loaded');
}

/**
 * Load multiple specific components in parallel
 */
async function loadComponentsParallel(
  selectors: string[], 
  options: ComponentLoaderOptions = {}
): Promise<void> {
  const promises = selectors.map(selector => {
    const element = document.querySelector<HTMLElement>(selector);
    if (element) {
      return loadComponent(element, options);
    }
    return Promise.resolve();
  });
  
  await Promise.all(promises);
}

/**
 * Clear component cache
 */
function clearComponentCache(componentName?: string): void {
  if (componentName) {
    componentCache.delete(componentName);
    console.log(`[Component Loader] Cleared cache for: ${componentName}`);
  } else {
    componentCache.clear();
    console.log('[Component Loader] Cleared all component cache');
  }
}

/**
 * Get cached component
 */
function getCachedComponent(componentName: string): LoadedComponent | undefined {
  return componentCache.get(componentName);
}

// ========================================
// WINDOW GLOBAL EXTENSIONS
// ========================================

declare global {
  interface Window {
    BASE_URL: string;
    loadComponent: (element: HTMLElement, options?: ComponentLoaderOptions) => Promise<void>;
    loadAllComponents: (options?: ComponentLoaderOptions) => Promise<void>;
    loadComponentsParallel: (selectors: string[], options?: ComponentLoaderOptions) => Promise<void>;
    clearComponentCache: (componentName?: string) => void;
    getCachedComponent: (componentName: string) => LoadedComponent | undefined;
    reinitGlobalHeader?: () => void;
  }
}

// ========================================
// INITIALIZATION
// ========================================

// Set base URL
window.BASE_URL = getBaseUrl();
console.log('[Component Loader] Base URL:', window.BASE_URL);

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => loadAllComponents());
} else {
  loadAllComponents();
}

// Expose functions globally
window.loadComponent = loadComponent;
window.loadAllComponents = loadAllComponents;
window.loadComponentsParallel = loadComponentsParallel;
window.clearComponentCache = clearComponentCache;
window.getCachedComponent = getCachedComponent;

// ========================================
// EXPORTS
// ========================================

export {
  loadComponent,
  loadAllComponents,
  loadComponentsParallel,
  clearComponentCache,
  getCachedComponent
};

export type {
  ComponentLoaderOptions,
  LoadedComponent
};
