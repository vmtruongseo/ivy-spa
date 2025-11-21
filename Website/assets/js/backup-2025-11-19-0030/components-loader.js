/**
 * IVY SPA - Component Loader
 * Dynamically loads HTML components and initializes their scripts
 */

(function() {
    'use strict';
    
    // Auto-detect base URL
    window.BASE_URL = window.BASE_URL || (window.location.pathname.includes('/Website/') ? '/Website' : '');
    
    console.log('[Component Loader] Base URL:', window.BASE_URL);
    
    /**
     * Load a single component
     * @param {HTMLElement} element - Element with data-component attribute
     */
    async function loadComponent(element) {
        const componentName = element.getAttribute('data-component');
        if (!componentName) return;
        
        const componentPath = `${window.BASE_URL}/components/${componentName}.html`;
        console.log(`[Component Loader] Loading: ${componentPath}`);
        
        try {
            const response = await fetch(componentPath);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const html = await response.text();
            element.innerHTML = html;
            
            // Execute inline scripts in the loaded component
            const scripts = element.querySelectorAll('script');
            scripts.forEach(oldScript => {
                const newScript = document.createElement('script');
                
                // Copy attributes
                Array.from(oldScript.attributes).forEach(attr => {
                    newScript.setAttribute(attr.name, attr.value);
                });
                
                // Copy content
                newScript.textContent = oldScript.textContent;
                
                // Replace old script with new executable script
                oldScript.parentNode.replaceChild(newScript, oldScript);
            });
            
            console.log(`✅ [Component Loader] Loaded: ${componentName}`);
            
            // Re-initialize global header if it was loaded
            if (componentName.includes('header') && typeof window.reinitGlobalHeader === 'function') {
                setTimeout(() => {
                    window.reinitGlobalHeader();
                    console.log('✅ [Component Loader] Re-initialized header');
                }, 100);
            }
            
        } catch (error) {
            console.error(`❌ [Component Loader] Failed to load ${componentName}:`, error);
            element.innerHTML = `
                <div style="padding: 1rem; background: #fee; border: 1px solid #fcc; border-radius: 0.5rem;">
                    <strong>Component Load Error:</strong> ${componentName}
                    <br><small>${error.message}</small>
                </div>
            `;
        }
    }
    
    /**
     * Load all components on page
     */
    async function loadAllComponents() {
        const components = document.querySelectorAll('[data-component]');
        console.log(`[Component Loader] Found ${components.length} components to load`);
        
        // Load components in sequence to maintain dependency order
        for (const component of components) {
            await loadComponent(component);
        }
        
        console.log('✅ [Component Loader] All components loaded');
    }
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadAllComponents);
    } else {
        loadAllComponents();
    }
    
    // Expose for manual loading
    window.loadComponent = loadComponent;
    window.loadAllComponents = loadAllComponents;
    
})();
