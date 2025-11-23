/**
 * Blog Popular Posts Loader
 * Load popular posts dynamically from blog.json
 * 
 * @module components/blog-popular-loader
 * @version 2.0.0 (TypeScript)
 */

import type { Language } from '../../types/global.js';

// ========================================
// TYPE DEFINITIONS
// ========================================

/**
 * Blog post structure (minimal for popular posts)
 */
interface BlogPost {
    id: string;
    slug: string;
    title: { vi: string; en: string };
    featuredImage: string;
    publishedDate: string;
    featured?: boolean;
}

/**
 * Blog data from JSON
 */
interface BlogData {
    posts: BlogPost[];
}

// Extend Window interface
declare global {
    interface Window {
        loadPopularPosts?: () => Promise<void>;
    }
}

// ========================================
// STATE
// ========================================

let popularData: BlogData | null = null;
let currentLang: Language = 'vi';

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Get current language
 */
function getCurrentLanguage(): Language {
    if (window.i18n && typeof window.i18n.getLanguage === 'function') {
        return window.i18n.getLanguage() as Language;
    }
    const stored = localStorage.getItem('language');
    return (stored === 'en' ? 'en' : 'vi') as Language;
}

/**
 * Format date
 */
function formatDate(dateString: string): string {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    return date.toLocaleDateString(currentLang === 'vi' ? 'vi-VN' : 'en-US', options);
}

/**
 * Generate image fallback
 */
function generateImageFallback(): string {
    return `data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2280%22%3E%3Crect fill=%22%230ABAB5%22 width=%2280%22 height=%2280%22/%3E%3C/svg%3E`;
}

// ========================================
// RENDERING
// ========================================

/**
 * Render popular posts
 */
function renderPopularPosts(posts: BlogPost[]): void {
    const container = document.getElementById('blogPopular');
    if (!container) return;

    const postsHTML = posts.map((post, index) => {
        const title = post.title[currentLang] || post.title.vi;
        return `
            <article class="popular-post">
                <a href="blog-detail.html?slug=${post.slug}" class="post-thumbnail">
                    <img src="${post.featuredImage}" alt="${title}" loading="lazy"
                         onerror="this.src='${generateImageFallback()}'">
                    <span class="post-rank">${index + 1}</span>
                </a>
                <div class="post-info">
                    <h4 class="post-title">
                        <a href="blog-detail.html?slug=${post.slug}">${title}</a>
                    </h4>
                    <div class="post-meta">
                        <span class="date">${formatDate(post.publishedDate)}</span>
                    </div>
                </div>
            </article>
        `;
    }).join('');

    const widgetTitle = currentLang === 'vi' ? 'Bài Viết Phổ Biến' : 'Popular Posts';

    // Wrap with #blogPopular ID for CSS specificity
    container.innerHTML = `
        <div id="blogPopular">
            <div class="sidebar-widget popular-widget">
                <h3 class="widget-title font-playfair">${widgetTitle}</h3>
                <div class="popular-posts">
                    ${postsHTML}
                </div>
            </div>
        </div>
    `;
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Load popular posts
 */
async function loadPopularPosts(): Promise<void> {
    try {
        // Get language
        currentLang = getCurrentLanguage();

        // Load blog data if not already loaded
        if (!popularData) {
            const response = await fetch('assets/data/blog.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            popularData = await response.json();
        }

        if (!popularData) {
            console.warn('[Blog Popular] No data loaded');
            return;
        }

        // Get top 5 featured posts
        let popularPosts = popularData.posts
            .filter(post => post.featured)
            .slice(0, 5);

        // Fill with other posts if less than 5 featured
        if (popularPosts.length < 5) {
            const additionalPosts = popularData.posts
                .filter(post => !post.featured)
                .slice(0, 5 - popularPosts.length);
            popularPosts = [...popularPosts, ...additionalPosts];
        }

        renderPopularPosts(popularPosts);
    } catch (error) {
        console.error('[Blog Popular] Error loading:', error);
    }
}

// Export to window
window.loadPopularPosts = loadPopularPosts;

// Reload on language change
window.addEventListener('languageChanged', (e) => {
    const customEvent = e as CustomEvent<{ language: Language }>;
    currentLang = customEvent.detail.language;
    loadPopularPosts();
});

// Export for module usage
export { loadPopularPosts };
