/**
 * Component Loader Utility
 * Unified component loading with script deduplication and ES6 module support
 * 
 * @module ComponentLoader
 * @version 2.0.0
 * @date 2025-11-18
 */

/**
 * Load a single HTML component with automatic script handling
 * @param {Object} component - Component configuration
 * @param {string} component.id - Container element ID
 * @param {string} component.path - Path to HTML component file
 * @returns {Promise<void>}
 */
async function loadComponent(component) {
    try {
        const response = await fetch(component.path);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const html = await response.text();
        const container = document.getElementById(component.id);
        
        if (!container) {
            console.warn(`[ComponentLoader] Container not found: #${component.id}`);
            return;
        }
        
        // Parse HTML in temporary container to extract scripts
        const temp = document.createElement('div');
        temp.innerHTML = html;
        
        // Get all scripts from component
        const scripts = temp.querySelectorAll('script');
        const loadedScripts = new Set(
            Array.from(document.querySelectorAll('script[src]')).map(s => s.src)
        );
        
        // Inject HTML (without scripts - we'll handle them separately)
        container.innerHTML = html;
        
        // Execute scripts with deduplication
        const scriptPromises = Array.from(scripts).map(oldScript => {
            return new Promise((resolve) => {
                const newScript = document.createElement('script');
                
                if (oldScript.src) {
                    // External script
                    const fullUrl = new URL(oldScript.src, window.location.href).href;
                    
                    // Skip if already loaded
                    if (loadedScripts.has(fullUrl)) {
                        console.log(`[ComponentLoader] ⏭️  Script already loaded: ${oldScript.src}`);
                        resolve();
                        return;
                    }
                    
                    // Add type="module" for ES6 modules (TypeScript compiled files)
                    if (oldScript.type) {
                        newScript.type = oldScript.type;
                    } else if (oldScript.src.includes('/dist/')) {
                        newScript.type = 'module';
                    }
                    
                    newScript.src = oldScript.src;
                    newScript.async = false; // Preserve execution order
                    
                    newScript.onload = () => {
                        console.log(`[ComponentLoader] ✅ Script loaded: ${oldScript.src}`);
                        loadedScripts.add(fullUrl); // Mark as loaded
                        resolve();
                    };
                    
                    newScript.onerror = (error) => {
                        console.error(`[ComponentLoader] ❌ Script failed: ${oldScript.src}`, error);
                        resolve(); // Continue despite error
                    };
                    
                    document.body.appendChild(newScript);
                } else {
                    // Inline script
                    newScript.textContent = oldScript.textContent;
                    document.body.appendChild(newScript);
                    resolve();
                }
            });
        });
        
        // Wait for all scripts to load
        await Promise.all(scriptPromises);
        
        console.log(`[ComponentLoader] ✅ Component loaded: ${component.id} (${component.path})`);
        
    } catch (error) {
        console.error(`[ComponentLoader] ❌ Failed to load component ${component.id}:`, error);
    }
}

/**
 * Load multiple components in parallel
 * @param {Object[]} components - Array of component configurations
 * @returns {Promise<void>}
 */
async function loadComponents(components) {
    console.log(`[ComponentLoader] Loading ${components.length} components...`);
    
    const startTime = performance.now();
    
    await Promise.all(components.map(loadComponent));
    
    const duration = (performance.now() - startTime).toFixed(2);
    console.log(`[ComponentLoader] ✅ All components loaded in ${duration}ms`);
}

/**
 * Load components sequentially (useful when order matters)
 * @param {Object[]} components - Array of component configurations
 * @returns {Promise<void>}
 */
async function loadComponentsSequentially(components) {
    console.log(`[ComponentLoader] Loading ${components.length} components sequentially...`);
    
    for (const component of components) {
        await loadComponent(component);
    }
    
    console.log(`[ComponentLoader] ✅ Sequential loading complete`);
}

/**
 * Wait for component to be available in DOM
 * @param {string} selector - CSS selector
 * @param {number} timeout - Timeout in milliseconds (default: 5000)
 * @returns {Promise<Element>}
 */
function waitForComponent(selector, timeout = 5000) {
    return new Promise((resolve, reject) => {
        const element = document.querySelector(selector);
        
        if (element) {
            resolve(element);
            return;
        }
        
        const observer = new MutationObserver((mutations, obs) => {
            const element = document.querySelector(selector);
            if (element) {
                obs.disconnect();
                resolve(element);
            }
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
        
        setTimeout(() => {
            observer.disconnect();
            reject(new Error(`Component not found: ${selector} (timeout ${timeout}ms)`));
        }, timeout);
    });
}

// Export for ES6 modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        loadComponent,
        loadComponents,
        loadComponentsSequentially,
        waitForComponent
    };
}

// Export for global scope
window.ComponentLoader = {
    loadComponent,
    loadComponents,
    loadComponentsSequentially,
    waitForComponent
};

console.log('[ComponentLoader] 🚀 Utility loaded and ready');
