/**
 * Script Loader Utility
 * Handles dynamic script loading with deduplication and ES6 module support
 * 
 * @module ScriptLoader
 * @version 2.0.0
 * @date 2025-11-18
 */

/**
 * Get all currently loaded script sources
 * @returns {Set<string>} Set of absolute URLs of loaded scripts
 */
function getLoadedScripts() {
    return new Set(
        Array.from(document.querySelectorAll('script[src]')).map(s => s.src)
    );
}

/**
 * Load a single script with ES6 module support and deduplication
 * @param {string} src - Script source path (relative or absolute)
 * @param {Object} options - Loading options
 * @param {boolean} options.async - Load script asynchronously (default: false)
 * @param {boolean} options.defer - Defer script execution (default: false)
 * @param {boolean} options.module - Force type="module" (default: auto-detect from /dist/)
 * @param {boolean} options.skipDuplicates - Skip if already loaded (default: true)
 * @returns {Promise<void>} Resolves when script is loaded
 */
function loadScript(src, options = {}) {
    const {
        async = false,
        defer = false,
        module = null, // null = auto-detect
        skipDuplicates = true
    } = options;

    return new Promise((resolve, reject) => {
        // Check if already loaded
        if (skipDuplicates) {
            const fullUrl = new URL(src, window.location.href).href;
            const loadedScripts = getLoadedScripts();
            
            if (loadedScripts.has(fullUrl)) {
                console.log(`[ScriptLoader] ⏭️  Skipped (already loaded): ${src}`);
                resolve();
                return;
            }
        }

        const script = document.createElement('script');
        
        // Auto-detect module type or use explicit setting
        if (module === true || (module === null && src.includes('/dist/'))) {
            script.type = 'module';
        } else if (module === false) {
            script.type = 'text/javascript';
        }
        
        script.src = src;
        script.async = async;
        script.defer = defer;
        
        script.onload = () => {
            console.log(`[ScriptLoader] ✅ Loaded: ${src}`);
            resolve();
        };
        
        script.onerror = (error) => {
            console.error(`[ScriptLoader] ❌ Failed to load: ${src}`, error);
            reject(new Error(`Failed to load script: ${src}`));
        };
        
        document.body.appendChild(script);
    });
}

/**
 * Load multiple scripts in parallel with deduplication
 * @param {string[]} scripts - Array of script sources
 * @param {Object} options - Loading options (same as loadScript)
 * @returns {Promise<void>} Resolves when all scripts are loaded
 */
async function loadScripts(scripts, options = {}) {
    console.log(`[ScriptLoader] Loading ${scripts.length} scripts...`);
    
    const results = await Promise.allSettled(
        scripts.map(src => loadScript(src, options))
    );
    
    const failed = results.filter(r => r.status === 'rejected');
    
    if (failed.length > 0) {
        console.warn(`[ScriptLoader] ${failed.length} scripts failed to load`);
    }
    
    console.log(`[ScriptLoader] ✅ Completed: ${results.length - failed.length}/${scripts.length} loaded`);
}

/**
 * Load scripts in sequence (useful when order matters)
 * @param {string[]} scripts - Array of script sources
 * @param {Object} options - Loading options (same as loadScript)
 * @returns {Promise<void>} Resolves when all scripts are loaded
 */
async function loadScriptsSequentially(scripts, options = {}) {
    console.log(`[ScriptLoader] Loading ${scripts.length} scripts sequentially...`);
    
    for (const src of scripts) {
        try {
            await loadScript(src, options);
        } catch (error) {
            console.error(`[ScriptLoader] Failed to load ${src}, continuing...`);
        }
    }
    
    console.log(`[ScriptLoader] ✅ Sequential loading complete`);
}

/**
 * Preload scripts without executing (for performance)
 * @param {string[]} scripts - Array of script sources
 */
function preloadScripts(scripts) {
    scripts.forEach(src => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'script';
        link.href = src;
        document.head.appendChild(link);
    });
    
    console.log(`[ScriptLoader] 📦 Preloaded ${scripts.length} scripts`);
}

// Export for ES6 modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        loadScript,
        loadScripts,
        loadScriptsSequentially,
        preloadScripts,
        getLoadedScripts
    };
}

// Export for global scope
window.ScriptLoader = {
    loadScript,
    loadScripts,
    loadScriptsSequentially,
    preloadScripts,
    getLoadedScripts
};

console.log('[ScriptLoader] 🚀 Utility loaded and ready');
