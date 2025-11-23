/**
 * Blog Featured Post Loader
 * Loads and renders the featured blog post from blog.json
 * 
 * @module components/blog-featured-loader
 * @version 2.0.0 (TypeScript)
 */

import type { Language } from '../../types/global.js';

// ========================================
// TYPE DEFINITIONS
// ========================================

/**
 * Blog post structure
 */
interface BlogPost {
    id: string;
    slug: string;
    title: { vi: string; en: string };
    excerpt: { vi: string; en: string };
    category: string;
    author: {
        name: string;
        role: string;
        avatar?: string;
    };
    publishedDate: string;
    readTime: number;
    featuredImage: string;
    featured?: boolean;
    tags: string[];
}

/**
 * Blog category
 */
interface BlogCategory {
    id: string;
    name: { vi: string; en: string };
    color?: string;
}

/**
 * Blog data from JSON
 */
interface BlogData {
    posts: BlogPost[];
    categories: BlogCategory[];
}

// Extend Window interface
declare global {
    interface Window {
        initBlogFeatured?: () => Promise<void>;
    }
}

// ========================================
// STATE
// ========================================

let blogFeaturedLang: Language = 'vi';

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
 * Generate fallback SVG for images
 */
function generateImageFallback(title: string, width: number, height: number): string {
    const encodedTitle = encodeURIComponent(title.substring(0, 30));
    return `data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22${width}%22 height=%22${height}%22%3E%3Crect fill=%22%230ABAB5%22 width=%22${width}%22 height=%22${height}%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2232%22 fill=%22white%22%3E${encodedTitle}%3C/text%3E%3C/svg%3E`;
}

/**
 * Generate avatar fallback
 */
function generateAvatarFallback(name: string): string {
    const initial = name.charAt(0).toUpperCase();
    return `data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2248%22 height=%2248%22%3E%3Ccircle cx=%2224%22 cy=%2224%22 r=%2224%22 fill=%22%230ABAB5%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2220%22 fill=%22white%22%3E${initial}%3C/text%3E%3C/svg%3E`;
}

// ========================================
// RENDERING
// ========================================

/**
 * Render featured post
 */
function renderFeaturedPost(post: BlogPost, categories: BlogCategory[]): void {
    const container = document.getElementById('blogFeatured');
    if (!container) return;

    const title = post.title[blogFeaturedLang] || post.title.vi;
    const excerpt = post.excerpt[blogFeaturedLang] || post.excerpt.vi;
    const category = categories.find(cat => cat.id === post.category);
    const categoryName = category ? (category.name[blogFeaturedLang] || category.name.vi) : '';

    // Format date
    const date = new Date(post.publishedDate);
    const formattedDate = blogFeaturedLang === 'vi' 
        ? date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
        : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const featuredText = blogFeaturedLang === 'vi' ? 'Nổi Bật' : 'Featured';
    const readTimeText = blogFeaturedLang === 'vi' ? 'phút đọc' : 'min read';
    const readMoreText = blogFeaturedLang === 'vi' ? 'Đọc tiếp' : 'Read more';

    const defaultAvatar = post.author.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&q=80&fit=crop&face=1';

    const html = `
        <article class="featured-post">
            <div class="featured-badge">
                <span class="material-symbols-outlined">star</span>
                <span>${featuredText}</span>
            </div>

            <div class="featured-image">
                <img 
                    src="${post.featuredImage}" 
                    alt="${title}"
                    onerror="this.src='${generateImageFallback(title, 800, 400)}'"
                >
                <div class="reading-time">
                    <span class="material-symbols-outlined">schedule</span>
                    <span>${post.readTime} ${readTimeText}</span>
                </div>
            </div>

            <div class="featured-content">
                <div class="post-meta">
                    <span class="category">${categoryName}</span>
                    <span class="date">
                        <span class="material-symbols-outlined">calendar_today</span>
                        <span>${formattedDate}</span>
                    </span>
                </div>

                <h2 class="font-playfair">
                    <a href="blog-detail.html?slug=${post.slug}">
                        ${title}
                    </a>
                </h2>

                <p class="excerpt">
                    ${excerpt}
                </p>

                <div class="post-footer">
                    <div class="author">
                        <img 
                            src="${defaultAvatar}" 
                            alt="${post.author.name}"
                            onerror="this.src='${generateAvatarFallback(post.author.name)}'"
                        >
                        <div>
                            <strong>${post.author.name}</strong>
                            <span>${post.author.role}</span>
                        </div>
                    </div>

                    <a href="blog-detail.html?slug=${post.slug}" class="read-more-link">
                        <span>${readMoreText}</span>
                        <span class="material-symbols-outlined">arrow_forward</span>
                    </a>
                </div>
            </div>
        </article>
    `;

    // Update content
    const article = container.querySelector('.featured-post');
    if (article) {
        article.outerHTML = html;
    } else {
        const existingStyle = container.querySelector('style');
        container.innerHTML = html;
        if (existingStyle) {
            container.appendChild(existingStyle);
        }
    }
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize featured post loader
 */
async function initBlogFeatured(): Promise<void> {
    try {
        console.log('[Blog Featured] Initializing...');

        // Detect language
        blogFeaturedLang = getCurrentLanguage();

        // Load blog data
        const response = await fetch('assets/data/blog.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const blogData: BlogData = await response.json();

        // Find first featured post
        const featuredPost = blogData.posts.find(post => post.featured === true);
        
        if (!featuredPost) {
            console.warn('[Blog Featured] No featured post found');
            const container = document.getElementById('blogFeatured');
            if (container) container.style.display = 'none';
            return;
        }

        // Render featured post
        renderFeaturedPost(featuredPost, blogData.categories);

        // Listen for language changes
        window.addEventListener('languageChanged', (e) => {
            const customEvent = e as CustomEvent<{ language: Language }>;
            blogFeaturedLang = customEvent.detail.language;
            renderFeaturedPost(featuredPost, blogData.categories);
        });

        console.log('[Blog Featured] Initialized successfully');
    } catch (error) {
        console.error('[Blog Featured] Error initializing:', error);
    }
}

// Export to window
window.initBlogFeatured = initBlogFeatured;

// Export for module usage
export { initBlogFeatured };
