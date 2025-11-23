/**
 * Blog Grid Renderer
 * Handles blog listing, filtering, search, and pagination
 * 
 * @module pages/blog-grid
 * @version 2.0.0 (TypeScript)
 */

import type { Language } from '../../types/global.js';

// ========================================
// TYPE DEFINITIONS
// ========================================

/**
 * Blog post data structure
 */
interface BlogPost {
    id: string;
    slug: string;
    title: { vi: string; en: string };
    excerpt: { vi: string; en: string };
    category: string;
    author: {
        name: string;
        avatar?: string;
    };
    publishedDate: string;
    readTime: number;
    featuredImage: string;
    featured?: boolean;
    tags: string[];
}

/**
 * Blog category data structure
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
        initBlogGrid?: () => void;
        filterByCategory?: (categoryId: string) => void;
        changePage?: (page: number) => void;
        resetFilters?: () => void;
    }
}

// ========================================
// STATE
// ========================================

let blogData: BlogData | null = null;
let currentCategory: string = 'all';
let currentSearch: string = '';
let currentPage: number = 1;
const postsPerPage: number = 9;
let blogGridLang: Language = 'vi';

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
 * Format date for display
 */
function formatDate(dateString: string): string {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString(blogGridLang === 'vi' ? 'vi-VN' : 'en-US', options);
}

/**
 * Filter posts based on category and search
 */
function filterPosts(): BlogPost[] {
    if (!blogData || !blogData.posts) return [];

    let posts = [...blogData.posts];

    // Filter by category
    if (currentCategory && currentCategory !== 'all') {
        posts = posts.filter(post => post.category === currentCategory);
    }

    // Filter by search
    if (currentSearch) {
        const searchLower = currentSearch.toLowerCase();
        posts = posts.filter(post => {
            const title = (post.title[blogGridLang] || '').toLowerCase();
            const excerpt = (post.excerpt[blogGridLang] || '').toLowerCase();
            const tags = post.tags.join(' ').toLowerCase();
            return title.includes(searchLower) || excerpt.includes(searchLower) || tags.includes(searchLower);
        });
    }

    return posts;
}

// ========================================
// RENDERING FUNCTIONS
// ========================================

/**
 * Generate post card HTML
 */
function generatePostCard(post: BlogPost): string {
    const title = post.title[blogGridLang] || post.title.vi;
    const excerpt = post.excerpt[blogGridLang] || post.excerpt.vi;
    const category = blogData?.categories.find(cat => cat.id === post.category);
    const categoryName = category ? (category.name[blogGridLang] || category.name.vi) : '';
    const categoryColor = category?.color || '#0ABAB5';
    const readTimeText = blogGridLang === 'vi' ? 'phút' : 'min';

    return `
        <article class="blog-card" onclick="window.location.href='blog-detail.html?slug=${post.slug}'">
            <div class="blog-card-image">
                <img src="${post.featuredImage}" alt="${title}" onerror="this.src='https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=800&h=600&fit=crop&q=80'">
                ${post.featured ? '<span class="featured-badge">Featured</span>' : ''}
            </div>
            
            <div class="blog-card-content">
                <div class="blog-card-meta">
                    <span class="blog-category" style="color: ${categoryColor}">
                        ${categoryName}
                    </span>
                    <span class="blog-date">${formatDate(post.publishedDate)}</span>
                </div>
                
                <h3 class="blog-card-title">${title}</h3>
                
                <p class="blog-card-excerpt">${excerpt}</p>
                
                <div class="blog-card-footer">
                    <div class="blog-author">
                        <span class="material-symbols-outlined">person</span>
                        <span>${post.author.name}</span>
                    </div>
                    
                    <div class="blog-read-time">
                        <span class="material-symbols-outlined">schedule</span>
                        <span>${post.readTime} ${readTimeText}</span>
                    </div>
                </div>
            </div>
        </article>
    `;
}

/**
 * Render pagination
 */
function renderPagination(totalPages: number): void {
    const paginationElement = document.getElementById('blogPagination');
    if (!paginationElement || totalPages <= 1) {
        if (paginationElement) paginationElement.innerHTML = '';
        return;
    }

    const prevText = blogGridLang === 'vi' ? 'Trước' : 'Previous';
    const nextText = blogGridLang === 'vi' ? 'Sau' : 'Next';

    let paginationHTML = `
        <div class="pagination">
            <button 
                class="pagination-btn" 
                onclick="if(window.changePage) window.changePage(${currentPage - 1})"
                ${currentPage === 1 ? 'disabled' : ''}
            >
                <span class="material-symbols-outlined">chevron_left</span>
                ${prevText}
            </button>
            
            <div class="pagination-numbers">
    `;

    // Page numbers logic
    for (let i = 1; i <= totalPages; i++) {
        if (
            i === 1 ||
            i === totalPages ||
            (i >= currentPage - 1 && i <= currentPage + 1)
        ) {
            paginationHTML += `
                <button 
                    class="pagination-number ${i === currentPage ? 'active' : ''}"
                    onclick="if(window.changePage) window.changePage(${i})"
                >
                    ${i}
                </button>
            `;
        } else if (
            i === currentPage - 2 ||
            i === currentPage + 2
        ) {
            paginationHTML += `<span class="pagination-ellipsis">...</span>`;
        }
    }

    paginationHTML += `
            </div>
            
            <button 
                class="pagination-btn" 
                onclick="if(window.changePage) window.changePage(${currentPage + 1})"
                ${currentPage === totalPages ? 'disabled' : ''}
            >
                ${nextText}
                <span class="material-symbols-outlined">chevron_right</span>
            </button>
        </div>
    `;

    paginationElement.innerHTML = paginationHTML;
}

/**
 * Render blog grid
 */
function renderBlogGrid(): void {
    const gridElement = document.getElementById('blogGrid');
    if (!gridElement || !blogData) return;

    // Filter posts
    const filteredPosts = filterPosts();

    // Calculate pagination
    const totalPages = Math.ceil(filteredPosts.length / postsPerPage);
    const startIndex = (currentPage - 1) * postsPerPage;
    const endIndex = startIndex + postsPerPage;
    const currentPosts = filteredPosts.slice(startIndex, endIndex);

    // Check if empty
    if (currentPosts.length === 0) {
        const noPostsText = blogGridLang === 'vi' ? 'Không tìm thấy bài viết' : 'No posts found';
        const tryAgainText = blogGridLang === 'vi' ? 'Thử tìm kiếm với từ khóa khác' : 'Try searching with different keywords';
        const resetText = blogGridLang === 'vi' ? 'Đặt lại bộ lọc' : 'Reset filters';
        
        gridElement.innerHTML = `
            <div class="blog-empty">
                <span class="material-symbols-outlined">search_off</span>
                <h3>${noPostsText}</h3>
                <p>${tryAgainText}</p>
                <button onclick="if(window.resetFilters) window.resetFilters()" class="reset-btn">
                    ${resetText}
                </button>
            </div>
        `;
        return;
    }

    // Render posts
    const postsHTML = currentPosts.map(post => generatePostCard(post)).join('');
    
    gridElement.innerHTML = `
        <div class="blog-grid">
            ${postsHTML}
        </div>
    `;

    // Update pagination
    renderPagination(totalPages);

    // Scroll to top
    if (currentPage > 1) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

/**
 * Update category counts in static component
 */
function updateCategoryCounts(): void {
    if (!blogData) return;

    // Calculate category counts
    const blogDataLocal = blogData; // Store in local const for TypeScript
    const allCount = blogDataLocal.posts.length;
    const categoryCounts: Record<string, number> = {};
    
    blogDataLocal.posts.forEach(post => {
        categoryCounts[post.category] = (categoryCounts[post.category] || 0) + 1;
    });

    // Update "All" count
    const allCountElement = document.querySelector<HTMLElement>('.category-count[data-category="all"]');
    if (allCountElement) {
        allCountElement.textContent = allCount.toString();
    }

    // Update individual category counts
    Object.keys(categoryCounts).forEach(categoryId => {
        const countElement = document.querySelector<HTMLElement>(`.category-count[data-category="${categoryId}"]`);
        if (countElement) {
            const count = categoryCounts[categoryId];
            if (count !== undefined) {
                countElement.textContent = count.toString();
            }
        }
    });

    // Set counts to 0 for categories with no posts
    document.querySelectorAll<HTMLElement>('.category-count[data-category]').forEach(el => {
        const category = el.getAttribute('data-category');
        if (category && category !== 'all' && !categoryCounts[category]) {
            el.textContent = '0';
        }
    });

    console.log('[Blog Grid] Category counts updated:', categoryCounts);
}

/**
 * Update active category visual state
 */
function updateCategoryActive(categoryId: string): void {
    // Remove active from all
    document.querySelectorAll('.category-link').forEach(link => {
        link.classList.remove('active');
    });

    // Add active to selected
    const activeLink = document.querySelector(`.category-link[onclick*="'${categoryId}'"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
}

/**
 * Setup event listeners
 */
function setupEventListeners(): void {
    // Search input
    const searchInput = document.getElementById('blogSearchInput') as HTMLInputElement;
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const target = e.target as HTMLInputElement;
            currentSearch = target.value;
            currentPage = 1;
            renderBlogGrid();
        });
    }

    // Language change
    window.addEventListener('languageChanged', (e) => {
        const customEvent = e as CustomEvent<{ language: Language }>;
        blogGridLang = customEvent.detail.language;
        renderBlogGrid();
    });
}

/**
 * Show error
 */
function showError(): void {
    const gridElement = document.getElementById('blogGrid');
    if (gridElement) {
        const errorTitle = blogGridLang === 'vi' ? 'Đã xảy ra lỗi' : 'An error occurred';
        const errorMessage = blogGridLang === 'vi' ? 'Vui lòng thử lại sau' : 'Please try again later';
        
        gridElement.innerHTML = `
            <div class="blog-error">
                <span class="material-symbols-outlined">error</span>
                <h3>${errorTitle}</h3>
                <p>${errorMessage}</p>
            </div>
        `;
    }
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize blog grid system
 */
async function initBlogGrid(): Promise<void> {
    try {
        console.log('[Blog Grid] Initializing...');
        
        // Show loading
        const gridElement = document.getElementById('blogGrid');
        if (gridElement) {
            const loadingText = blogGridLang === 'vi' ? 'Đang tải bài viết...' : 'Loading posts...';
            gridElement.innerHTML = `<div class="blog-loading"><div class="spinner"></div><p>${loadingText}</p></div>`;
        }

        // Detect language
        blogGridLang = getCurrentLanguage();

        // Load blog data
        const response = await fetch('assets/data/blog.json');
        if (!response.ok) throw new Error('Failed to load blog data');
        
        blogData = await response.json();

        console.log('[Blog Grid] Data loaded:', blogData);

        // Wait for DOM readiness
        await new Promise(resolve => setTimeout(resolve, 100));

        // Render initial view
        renderBlogGrid();
        updateCategoryCounts();

        // Setup event listeners
        setupEventListeners();

        console.log('[Blog Grid] Initialized successfully');
    } catch (error) {
        console.error('[Blog Grid] Error initializing:', error);
        showError();
    }
}

// ========================================
// GLOBAL FUNCTIONS
// ========================================

/**
 * Filter by category
 */
function filterByCategory(categoryId: string): void {
    currentCategory = categoryId;
    currentPage = 1;
    updateCategoryActive(categoryId);
    renderBlogGrid();
}

/**
 * Change page
 */
function changePage(page: number): void {
    const totalPages = Math.ceil(filterPosts().length / postsPerPage);
    if (page < 1 || page > totalPages) return;
    
    currentPage = page;
    renderBlogGrid();
}

/**
 * Reset filters
 */
function resetFilters(): void {
    currentCategory = 'all';
    currentSearch = '';
    currentPage = 1;
    
    const searchInput = document.getElementById('blogSearchInput') as HTMLInputElement;
    if (searchInput) searchInput.value = '';
    
    renderBlogGrid();
}

// Export functions to window
window.initBlogGrid = initBlogGrid;
window.filterByCategory = filterByCategory;
window.changePage = changePage;
window.resetFilters = resetFilters;

// Export for module usage
export {
    initBlogGrid,
    filterByCategory,
    changePage,
    resetFilters,
    renderBlogGrid
};

// Auto-init removed - will be called by blog.html after components load
