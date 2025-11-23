/**
 * Blog Detail Loader
 * Dynamically loads blog post content from URL slug
 * 
 * @module pages/blog-detail-loader
 * @version 2.0.0 (TypeScript)
 */

import type { Language } from '../../types/global.js';

// ========================================
// TYPE DEFINITIONS
// ========================================

/**
 * Blog post author
 */
interface BlogAuthor {
    name: string;
    role: string;
    staffId: string;
}

/**
 * Blog post SEO data
 */
interface BlogSEO {
    metaDescription: { vi: string; en: string };
    keywords?: string[];
}

/**
 * Blog post structure
 */
interface BlogPost {
    id: string;
    slug: string;
    title: { vi: string; en: string };
    excerpt: { vi: string; en: string };
    content: { vi: string; en: string };
    category: string;
    author: BlogAuthor;
    publishedDate: string;
    readTime: number;
    featuredImage: string;
    tags: string[];
    relatedPosts?: string[];
    seo: BlogSEO;
}

/**
 * Blog category
 */
interface BlogCategory {
    id: string;
    name: { vi: string; en: string };
    icon?: string;
    color?: string;
}

/**
 * Blog data from JSON
 */
interface BlogData {
    posts: BlogPost[];
    categories: BlogCategory[];
}

// ========================================
// STATE
// ========================================

let currentPost: BlogPost | null = null;
let blogData: BlogData | null = null;
let currentLanguage: Language = 'vi';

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
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString(currentLanguage === 'vi' ? 'vi-VN' : 'en-US', options);
}

/**
 * Format tag for display
 */
function formatTag(tag: string): string {
    return tag.split('-').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
}

/**
 * Generate avatar fallback
 */
function generateAvatarFallback(name: string, size: number): string {
    const initial = name.charAt(0).toUpperCase();
    const halfSize = size / 2;
    const fontSize = Math.floor(size * 0.4);
    return `data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22${size}%22 height=%22${size}%22%3E%3Ccircle fill=%22%230ABAB5%22 cx=%22${halfSize}%22 cy=%22${halfSize}%22 r=%22${halfSize}%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%22${fontSize}%22 fill=%22white%22%3E${initial}%3C/text%3E%3C/svg%3E`;
}

// ========================================
// META & PAGE UPDATES
// ========================================

/**
 * Update page meta tags
 */
function updateMeta(): void {
    if (!currentPost) return;

    const title = currentPost.title[currentLanguage] || currentPost.title.vi;
    const description = currentPost.excerpt[currentLanguage] || currentPost.excerpt.vi;

    // Update title
    document.title = `${title} | IVY Beauty Spa Blog`;

    // Update meta description
    const metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (metaDesc) {
        metaDesc.content = currentPost.seo.metaDescription[currentLanguage] || description;
    }

    // Update OG tags
    const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
    if (ogTitle) ogTitle.content = title;

    const ogDesc = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
    if (ogDesc) ogDesc.content = description;

    const ogImage = document.querySelector<HTMLMetaElement>('meta[property="og:image"]');
    if (ogImage) ogImage.content = currentPost.featuredImage;

    const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (ogUrl) ogUrl.content = window.location.href;
}

/**
 * Update breadcrumb
 */
function updateBreadcrumb(): void {
    if (!currentPost || !blogData) return;

    // Local references for type narrowing
    const post = currentPost;
    const data = blogData;

    const title = post.title[currentLanguage] || post.title.vi;
    const category = data.categories.find(cat => cat.id === post.category);
    const categoryName = category ? (category.name[currentLanguage] || category.name.vi) : '';
    const postCategory = post.category; // Store for closure

    const breadcrumbElement = document.getElementById('breadcrumb');
    if (!breadcrumbElement) return;

    // Check if BreadcrumbRenderer is available
    if ((window as any).BreadcrumbRenderer) {
        setTimeout(() => {
            const BreadcrumbRenderer = (window as any).BreadcrumbRenderer;
            const breadcrumb = new BreadcrumbRenderer({
                containerId: 'breadcrumb',
                items: [
                    { label: 'nav.home', href: 'home.html', icon: 'home' },
                    { label: { vi: 'Blog', en: 'Blog' }, href: 'blog.html' },
                    { label: { vi: categoryName, en: categoryName }, href: `blog.html?category=${postCategory}` },
                    { label: { vi: title, en: title } }
                ]
            });
            breadcrumb.render();
        }, 100);
    }
}

// ========================================
// RENDERING FUNCTIONS
// ========================================

/**
 * Render article header
 */
function renderArticleHeader(): void {
    if (!currentPost || !blogData) return;

    // Local references for type narrowing
    const post = currentPost;
    const data = blogData;

    const headerElement = document.getElementById('articleHeader');
    if (!headerElement) return;

    const title = post.title[currentLanguage] || post.title.vi;
    const category = data.categories.find(cat => cat.id === post.category);
    const categoryName = category ? (category.name[currentLanguage] || category.name.vi) : '';
    const categoryIcon = category?.icon || 'label';
    const categoryColor = category?.color || '#0ABAB5';

    const readTimeText = currentLanguage === 'vi' ? 'phút đọc' : 'min read';

    headerElement.innerHTML = `
        <header class="article-header">
            <div class="article-category">
                <span class="material-symbols-outlined">${categoryIcon}</span>
                <a href="blog.html?category=${post.category}" style="color: ${categoryColor}">${categoryName}</a>
            </div>

            <h1 class="article-title font-playfair">${title}</h1>

            <div class="article-meta">
                <div class="author-info">
                    <img src="assets/images/team/${post.author.staffId}.jpg" 
                         alt="${post.author.name}"
                         onerror="this.src='${generateAvatarFallback(post.author.name, 48)}'">
                    <div>
                        <strong>${post.author.name}</strong>
                        <span>${post.author.role}</span>
                    </div>
                </div>

                <div class="article-stats">
                    <div class="stat-item">
                        <span class="material-symbols-outlined">calendar_today</span>
                        <span>${formatDate(post.publishedDate)}</span>
                    </div>
                    <div class="stat-item">
                        <span class="material-symbols-outlined">schedule</span>
                        <span>${post.readTime} ${readTimeText}</span>
                    </div>
                </div>
            </div>

            <div class="featured-image">
                <img src="${post.featuredImage}" alt="${title}">
            </div>
        </header>
    `;
}

/**
 * Render article content
 */
function renderArticleContent(): void {
    if (!currentPost) return;

    const contentElement = document.getElementById('articleContent');
    if (!contentElement) return;

    const content = currentPost.content[currentLanguage] || currentPost.content.vi;

    contentElement.innerHTML = `
        <div class="article-content">
            ${content}
        </div>
    `;
}

/**
 * Render article tags
 */
function renderArticleTags(): void {
    if (!currentPost) return;

    const tagsElement = document.getElementById('articleTags');
    if (!tagsElement || !currentPost.tags || currentPost.tags.length === 0) return;

    const tagsHTML = currentPost.tags.map(tag => 
        `<a href="blog.html?tag=${tag}" class="tag-link">${formatTag(tag)}</a>`
    ).join('');

    tagsElement.innerHTML = `
        <div class="article-tags-section">
            <h3 class="tags-title">Tags:</h3>
            <div class="tags-list">
                ${tagsHTML}
            </div>
        </div>
    `;
}

/**
 * Render author bio
 */
function renderAuthorBio(): void {
    if (!currentPost) return;

    const bioElement = document.getElementById('authorBio');
    if (!bioElement) return;

    const aboutAuthorText = currentLanguage === 'vi' ? 'Về Tác Giả' : 'About Author';
    const expertBio = currentLanguage === 'vi' 
        ? `Chuyên gia ${currentPost.author.role} tại IVY Beauty & Spa. Với nhiều năm kinh nghiệm trong ngành làm đẹp, luôn cập nhật xu hướng mới nhất.`
        : `${currentPost.author.role} expert at IVY Beauty & Spa. With years of experience in the beauty industry, always updating the latest trends.`;
    const viewProfileText = currentLanguage === 'vi' ? 'Xem Hồ Sơ' : 'View Profile';

    bioElement.innerHTML = `
        <div class="author-bio-section">
            <h3 class="section-title font-playfair">${aboutAuthorText}</h3>
            
            <div class="author-card">
                <div class="author-avatar-wrapper">
                    <div class="author-avatar">
                        <img src="assets/images/team/${currentPost.author.staffId}.jpg" 
                             alt="${currentPost.author.name}"
                             onerror="this.src='${generateAvatarFallback(currentPost.author.name, 140)}'">
                        <div class="verified-badge">
                            <span class="material-symbols-outlined">verified</span>
                        </div>
                    </div>
                </div>

                <div class="author-info">
                    <div class="author-header">
                        <h4 class="author-name font-playfair">${currentPost.author.name}</h4>
                        <p class="author-title">${currentPost.author.role}</p>
                    </div>
                    
                    <p class="author-bio">
                        ${expertBio}
                    </p>

                    <button class="view-profile-btn" onclick="window.location.href='about.html#team'">
                        ${viewProfileText}
                        <span class="material-symbols-outlined">arrow_forward</span>
                    </button>
                </div>
            </div>
        </div>
    `;
}

/**
 * Render related posts
 */
function renderRelatedPosts(): void {
    if (!currentPost || !blogData) return;

    const relatedElement = document.getElementById('relatedPosts');
    if (!relatedElement || !currentPost.relatedPosts || currentPost.relatedPosts.length === 0) return;

    // Local reference for type narrowing
    const data = blogData;

    // Find related posts
    const relatedPosts = currentPost.relatedPosts
        .map(slug => data.posts.find(post => post.slug === slug))
        .filter((post): post is BlogPost => post !== undefined)
        .slice(0, 3);

    if (relatedPosts.length === 0) return;

    const relatedHTML = relatedPosts.map(post => {
        const title = post.title[currentLanguage] || post.title.vi;
        const category = data.categories.find(cat => cat.id === post.category);
        const categoryName = category ? (category.name[currentLanguage] || category.name.vi) : '';
        const readTimeText = currentLanguage === 'vi' ? 'phút' : 'min';

        return `
            <article class="related-card" onclick="window.location.href='blog-detail.html?slug=${post.slug}'">
                <div class="card-image">
                    <img src="${post.featuredImage}" alt="${title}" loading="lazy">
                </div>
                <div class="card-content">
                    <span class="card-category">${categoryName}</span>
                    <h4 class="card-title">${title}</h4>
                    <div class="card-meta">
                        <span>${formatDate(post.publishedDate)}</span>
                        <span>•</span>
                        <span>${post.readTime} ${readTimeText}</span>
                    </div>
                </div>
            </article>
        `;
    }).join('');

    const relatedTitle = currentLanguage === 'vi' ? 'Bài Viết Liên Quan' : 'Related Posts';

    relatedElement.innerHTML = `
        <div class="related-posts-section">
            <h3 class="section-title font-playfair">${relatedTitle}</h3>
            <div class="related-grid">
                ${relatedHTML}
            </div>
        </div>
    `;
}

// ========================================
// UI STATE FUNCTIONS
// ========================================

/**
 * Show loading state
 */
function showLoading(): void {
    const containers = ['articleHeader', 'articleContent', 'articleTags', 'authorBio', 'relatedPosts'];
    containers.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.innerHTML = '<div class="loading-placeholder"><div class="spinner"></div></div>';
        }
    });
}

/**
 * Hide loading screen
 */
function hideLoading(): void {
    const loadingScreen = document.querySelector('.loading-screen');
    if (loadingScreen) {
        loadingScreen.classList.add('fade-out');
        setTimeout(() => loadingScreen.remove(), 300);
    }
}

/**
 * Show error state
 */
function showError(message: string): void {
    const contentElement = document.getElementById('articleContent');
    if (contentElement) {
        const errorTitle = currentLanguage === 'vi' ? 'Đã xảy ra lỗi' : 'An error occurred';
        const backText = currentLanguage === 'vi' ? 'Quay lại Blog' : 'Back to Blog';
        
        contentElement.innerHTML = `
            <div class="error-state">
                <span class="material-symbols-outlined">error</span>
                <h2>${errorTitle}</h2>
                <p>${message}</p>
                <button onclick="window.location.href='blog.html'" class="back-btn">
                    ${backText}
                </button>
            </div>
        `;
    }
    hideLoading();
}

// ========================================
// MAIN RENDER & EVENT HANDLERS
// ========================================

/**
 * Render blog post
 */
function renderPost(): void {
    if (!currentPost) return;

    updateMeta();
    updateBreadcrumb();
    renderArticleHeader();
    renderArticleContent();
    renderArticleTags();
    renderAuthorBio();
    renderRelatedPosts();

    // Generate TOC if available
    setTimeout(() => {
        if (typeof (window as any).generateTOC === 'function') {
            (window as any).generateTOC();
        }
    }, 500);
}

/**
 * Setup event listeners
 */
function setupEventListeners(): void {
    window.addEventListener('languageChanged', (e) => {
        const customEvent = e as CustomEvent<{ language: Language }>;
        currentLanguage = customEvent.detail.language;
        renderPost();
    });
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize blog detail page
 */
async function initBlogDetail(): Promise<void> {
    try {
        console.log('[Blog Detail] Initializing...');

        // Get slug from URL
        const urlParams = new URLSearchParams(window.location.search);
        const slug = urlParams.get('slug');

        if (!slug) {
            console.error('[Blog Detail] No slug provided');
            showError('No post specified');
            return;
        }

        // Show loading
        showLoading();

        // Detect language
        currentLanguage = getCurrentLanguage();

        // Load blog data
        const response = await fetch('assets/data/blog.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data: BlogData = await response.json();
        blogData = data; // Store in module state

        // Find post by slug
        currentPost = data.posts.find(post => post.slug === slug) || null;

        if (!currentPost) {
            console.error('[Blog Detail] Post not found:', slug);
            showError('Post not found');
            return;
        }

        console.log('[Blog Detail] Post loaded:', currentPost);

        // Wait for DOM readiness
        await new Promise(resolve => setTimeout(resolve, 100));

        // Render post
        renderPost();

        // Setup event listeners
        setupEventListeners();

        // Hide loading
        hideLoading();

        console.log('[Blog Detail] Initialized successfully');
    } catch (error) {
        console.error('[Blog Detail] Error initializing:', error);
        showError('Failed to load post');
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBlogDetail);
} else {
    initBlogDetail();
}

// Export for module usage
export { initBlogDetail };
