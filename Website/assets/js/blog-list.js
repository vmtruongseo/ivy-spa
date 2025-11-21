/**
 * Blog List with Category Accordion
 * Features: Multi-view (grid/list), category filtering, search, sorting, accordion
 *
 * @module pages/blog-list
 * @version 1.0.0 (TypeScript)
 */
// ========================================
// STATE
// ========================================
// Prevent multiple initializations
if (typeof window.blogListModule !== 'undefined') {
    console.log('[Blog List] Already loaded, skipping re-initialization');
}
else {
    window.blogListModule = true;
    let blogData = {
        posts: [],
        categories: []
    };
    let selectedCategories = new Set();
    let searchTimeout = null;
    let isBlogListInitialized = false;
    let currentView = 'grid';
    let expandedCategories = new Set();
    let currentLanguage = 'vi';
    let currentSortBy = 'date';
    // ========================================
    // UTILITY FUNCTIONS
    // ========================================
    /**
     * Remove Vietnamese accents for search
     */
    function removeVietnameseAccents(str) {
        if (!str)
            return '';
        // Normalize unicode
        let normalized = str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        // Additional Vietnamese specific replacements
        const vietnameseMap = {
            'đ': 'd', 'Đ': 'D',
            'ð': 'd', 'Ð': 'D'
        };
        return normalized.replace(/[đĐðÐ]/g, char => vietnameseMap[char] || char).toLowerCase();
    }
    /**
     * Get current language
     */
    function getCurrentLanguage() {
        if (window.i18n && typeof window.i18n.getLanguage === 'function') {
            return window.i18n.getLanguage();
        }
        const stored = localStorage.getItem('selectedLanguage');
        return (stored === 'en' ? 'en' : 'vi');
    }
    /**
     * Update language
     */
    function updateLanguage() {
        currentLanguage = getCurrentLanguage();
    }
    /**
     * Format date
     */
    function formatDate(dateString) {
        const date = new Date(dateString);
        if (currentLanguage === 'vi') {
            return date.toLocaleDateString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        }
        else {
            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });
        }
    }
    /**
     * Get category name
     */
    function getCategoryName(categoryId) {
        const categoryInfo = blogData.categories.find(c => c.id === categoryId);
        if (!categoryInfo)
            return categoryId;
        return categoryInfo.name[currentLanguage] || categoryInfo.name.vi;
    }
    // ========================================
    // DATA LOADING
    // ========================================
    /**
     * Load blog data from JSON file
     */
    async function loadBlogData() {
        try {
            const response = await fetch('assets/data/blog.json');
            if (!response.ok) {
                throw new Error('Failed to fetch blog data');
            }
            const data = await response.json();
            // Validate data structure
            blogData.posts = Array.isArray(data.posts) ? data.posts : [];
            blogData.categories = Array.isArray(data.categories) ? data.categories : [];
            console.log('✅ Blog data loaded:', {
                posts: blogData.posts.length,
                categories: blogData.categories.length
            });
            return true;
        }
        catch (error) {
            console.error('❌ Error loading blog data:', error);
            return false;
        }
    }
    // ========================================
    // CATEGORY MANAGEMENT
    // ========================================
    /**
     * Toggle category accordion
     */
    function toggleBlogCategoryAccordion(categoryId) {
        if (expandedCategories.has(categoryId)) {
            expandedCategories.delete(categoryId);
        }
        else {
            expandedCategories.add(categoryId);
        }
        // Save state
        localStorage.setItem('blogExpandedCategories', JSON.stringify([...expandedCategories]));
        // Update UI
        const header = document.getElementById(`blog-category-header-${categoryId}`);
        const content = document.getElementById(`blog-category-content-${categoryId}`);
        const icon = document.getElementById(`blog-category-icon-${categoryId}`);
        if (header && content && icon) {
            if (expandedCategories.has(categoryId)) {
                header.classList.add('active');
                content.classList.add('active');
                icon.textContent = 'expand_less';
            }
            else {
                header.classList.remove('active');
                content.classList.remove('active');
                icon.textContent = 'expand_more';
            }
        }
    }
    /**
     * Expand all categories
     */
    function expandAllBlogCategories() {
        expandedCategories = new Set(blogData.categories.map(c => c.id));
        localStorage.setItem('blogExpandedCategories', JSON.stringify([...expandedCategories]));
        const currentPosts = selectedCategories.size > 0
            ? blogData.posts.filter(p => selectedCategories.has(p.category))
            : blogData.posts;
        renderBlogPosts(currentPosts);
    }
    /**
     * Collapse all categories
     */
    function collapseAllBlogCategories() {
        expandedCategories.clear();
        localStorage.setItem('blogExpandedCategories', JSON.stringify([]));
        const currentPosts = selectedCategories.size > 0
            ? blogData.posts.filter(p => selectedCategories.has(p.category))
            : blogData.posts;
        renderBlogPosts(currentPosts);
    }
    // ========================================
    // FILTERING
    // ========================================
    /**
     * Render category filter buttons
     */
    function renderCategoryFilter() {
        const container = document.getElementById('blogCategoryFilter');
        if (!container)
            return;
        const allText = currentLanguage === 'vi' ? 'Tất Cả Bài Viết' : 'All Posts';
        let html = `
        <button 
            onclick="if(window.clearBlogFilter) window.clearBlogFilter()" 
            class="px-5 py-2.5 rounded-full border-2 transition font-montserrat font-medium text-sm ${selectedCategories.size === 0 ? 'bg-spa-primary text-white border-spa-primary' : 'bg-white text-gray-600 border-gray-200 hover:border-spa-primary'}"
        >
            <i class="material-icons text-base align-middle mr-1">apps</i>
            ${allText}
        </button>
    `;
        blogData.categories.forEach(cat => {
            const active = selectedCategories.has(cat.id);
            const name = cat.name[currentLanguage] || cat.name.vi;
            const icon = cat.icon || 'article';
            html += `
            <button 
                onclick="if(window.toggleBlogCategory) window.toggleBlogCategory('${cat.id}')" 
                class="px-5 py-2.5 rounded-full border-2 transition font-montserrat font-medium text-sm ${active ? 'bg-spa-primary text-white border-spa-primary' : 'bg-white text-gray-600 border-gray-200 hover:border-spa-primary'}"
            >
                <i class="material-icons text-base align-middle mr-1">${icon}</i>
                ${name}
            </button>
        `;
        });
        container.innerHTML = html;
    }
    /**
     * Toggle category filter (multi-select)
     */
    function toggleBlogCategory(category) {
        if (selectedCategories.has(category)) {
            selectedCategories.delete(category);
        }
        else {
            selectedCategories.add(category);
            expandedCategories.add(category);
        }
        renderCategoryFilter();
        const filtered = selectedCategories.size > 0
            ? blogData.posts.filter(p => selectedCategories.has(p.category))
            : blogData.posts;
        renderBlogPosts(filtered);
    }
    /**
     * Clear category filter
     */
    function clearBlogFilter() {
        selectedCategories.clear();
        const searchInput = document.getElementById('blogSearch');
        if (searchInput)
            searchInput.value = '';
        renderCategoryFilter();
        renderBlogPosts(blogData.posts);
        hideBlogSearchResults();
    }
    /**
     * Toggle category filter visibility (mobile)
     */
    function toggleBlogCategoryFilter() {
        const filterWrapper = document.getElementById('blogCategoryFilter');
        const toggleBtn = document.getElementById('toggleBlogCategoryFilterBtn');
        if (!filterWrapper || !toggleBtn)
            return;
        filterWrapper.classList.toggle('hidden-mobile');
        toggleBtn.classList.toggle('active');
        const isHidden = filterWrapper.classList.contains('hidden-mobile');
        const btnText = toggleBtn.querySelector('span');
        if (btnText) {
            btnText.textContent = isHidden
                ? (currentLanguage === 'vi' ? 'Lọc' : 'Filter')
                : (currentLanguage === 'vi' ? 'Đóng' : 'Close');
        }
    }
    // ========================================
    // SEARCH
    // ========================================
    /**
     * Setup search functionality
     */
    function setupBlogSearch() {
        const searchInput = document.getElementById('blogSearch');
        if (!searchInput)
            return;
        searchInput.addEventListener('input', (e) => {
            if (searchTimeout !== null) {
                clearTimeout(searchTimeout);
            }
            const target = e.target;
            const query = target.value.trim();
            if (query.length === 0) {
                hideBlogSearchResults();
                return;
            }
            searchTimeout = window.setTimeout(() => {
                performBlogSearch(query);
            }, 300);
        });
        // Hide search results when clicking outside
        document.addEventListener('click', (e) => {
            const target = e.target;
            if (!target.closest('#blogSearch') && !target.closest('#blogSearchResults')) {
                hideBlogSearchResults();
            }
        });
    }
    /**
     * Perform search
     */
    function performBlogSearch(query) {
        const searchNormalized = removeVietnameseAccents(query);
        const results = blogData.posts.filter(post => {
            const titleVi = removeVietnameseAccents(post.title.vi);
            const titleEn = removeVietnameseAccents(post.title.en);
            const excerptVi = removeVietnameseAccents(post.excerpt.vi);
            const excerptEn = removeVietnameseAccents(post.excerpt.en);
            const tags = post.tags.map(t => removeVietnameseAccents(t)).join(' ');
            return titleVi.includes(searchNormalized) ||
                titleEn.includes(searchNormalized) ||
                excerptVi.includes(searchNormalized) ||
                excerptEn.includes(searchNormalized) ||
                tags.includes(searchNormalized);
        });
        if (results.length > 0) {
            showBlogSearchResults(results, query);
            // If user selects a result, show only that category
            if (results.length === 1 && results[0]) {
                selectedCategories.add(results[0].category);
                renderCategoryFilter();
            }
        }
        else {
            hideBlogSearchResults();
        }
    }
    /**
     * Show search results dropdown
     */
    function showBlogSearchResults(results, query) {
        const container = document.getElementById('blogSearchResults');
        if (!container)
            return;
        const noResultsText = currentLanguage === 'vi'
            ? `Không tìm thấy bài viết phù hợp với "<strong>${query}</strong>"`
            : `No posts found matching "<strong>${query}</strong>"`;
        if (results.length === 0) {
            container.innerHTML = `
            <div class="p-6 text-center">
                <p class="text-gray-600 font-futura">${noResultsText}</p>
            </div>
        `;
            container.classList.remove('hidden');
            return;
        }
        let html = `<div class="p-3 space-y-1">`;
        results.slice(0, 5).forEach(post => {
            const title = post.title[currentLanguage] || post.title.vi;
            const categoryName = getCategoryName(post.category);
            const date = formatDate(post.publishedDate);
            html += `
            <a 
                href="blog-detail.html?id=${post.id}"
                class="flex items-center gap-3 p-3 rounded-lg hover:bg-spa-highlight transition group cursor-pointer"
            >
                <img 
                    src="${post.featuredImage}" 
                    alt="${title}"
                    class="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                    onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2264%22 height=%2264%22%3E%3Crect fill=%22%230ABAB5%22 width=%2264%22 height=%2264%22/%3E%3C/svg%3E'"
                >
                <div class="flex-1 min-w-0">
                    <h4 class="font-montserrat font-semibold text-sm text-spa-ink group-hover:text-spa-primary transition line-clamp-1">
                        ${title}
                    </h4>
                    <div class="flex items-center gap-2 mt-1">
                        <span class="text-xs text-gray-600 font-futura">${categoryName}</span>
                        <span class="text-gray-400">•</span>
                        <span class="text-xs text-gray-600 font-futura">${date}</span>
                    </div>
                </div>
                <i class="material-icons text-gray-400 group-hover:text-spa-primary transition text-lg">arrow_forward</i>
            </a>
        `;
        });
        if (results.length > 5) {
            html += `
            <div class="text-center pt-2 border-t border-gray-100">
                <span class="text-xs text-gray-600 font-futura">
                    ${currentLanguage === 'vi' ? `Và ${results.length - 5} kết quả khác...` : `And ${results.length - 5} more results...`}
                </span>
            </div>
        `;
        }
        html += `</div>`;
        container.innerHTML = html;
        container.classList.remove('hidden');
    }
    /**
     * Hide search results
     */
    function hideBlogSearchResults() {
        const container = document.getElementById('blogSearchResults');
        if (container) {
            container.classList.add('hidden');
        }
    }
    // ========================================
    // SORTING
    // ========================================
    /**
     * Sort posts logic
     */
    function sortBlogPostsLogic(posts) {
        return [...posts].sort((a, b) => {
            switch (currentSortBy) {
                case 'date':
                    return new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime();
                case 'popular':
                    // Featured posts first, then by date
                    if (a.featured && !b.featured)
                        return -1;
                    if (!a.featured && b.featured)
                        return 1;
                    return new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime();
                case 'title':
                    const titleA = a.title[currentLanguage] || a.title.vi;
                    const titleB = b.title[currentLanguage] || b.title.vi;
                    return titleA.localeCompare(titleB);
                default:
                    return 0;
            }
        });
    }
    /**
     * Handler for sort dropdown change
     */
    function sortBlogPostsHandler(sortBy) {
        currentSortBy = sortBy;
        localStorage.setItem('blogSortBy', sortBy);
        const currentPosts = selectedCategories.size > 0
            ? blogData.posts.filter(p => selectedCategories.has(p.category))
            : blogData.posts;
        renderBlogPosts(currentPosts);
    }
    // ========================================
    // VIEW MANAGEMENT
    // ========================================
    /**
     * Switch between grid and list view
     */
    function switchBlogView(view) {
        currentView = view;
        localStorage.setItem('blogView', view);
        updateViewButtons();
        const currentPosts = selectedCategories.size > 0
            ? blogData.posts.filter(p => selectedCategories.has(p.category))
            : blogData.posts;
        renderBlogPosts(currentPosts);
    }
    /**
     * Update view toggle buttons
     */
    function updateViewButtons() {
        const gridBtn = document.getElementById('blogGridViewBtn');
        const listBtn = document.getElementById('blogListViewBtn');
        if (gridBtn && listBtn) {
            gridBtn.classList.toggle('active', currentView === 'grid');
            listBtn.classList.toggle('active', currentView === 'list');
        }
    }
    // ========================================
    // RENDERING
    // ========================================
    /**
     * Render blog posts in grid/list view with category accordion
     */
    function renderBlogPosts(posts) {
        const container = document.getElementById('blogPostsDisplay');
        const emptyState = document.getElementById('blogEmptyState');
        if (!container)
            return;
        if (posts.length === 0) {
            container.innerHTML = '';
            emptyState?.classList.remove('hidden');
            return;
        }
        emptyState?.classList.add('hidden');
        // Update post count
        const countEl = document.getElementById('blogPostCount');
        if (countEl)
            countEl.textContent = posts.length.toString();
        // Sort posts
        const sortedPosts = sortBlogPostsLogic(posts);
        // Group by category
        const grouped = {};
        sortedPosts.forEach(post => {
            if (!grouped[post.category]) {
                grouped[post.category] = [];
            }
            grouped[post.category].push(post);
        });
        let html = '';
        Object.keys(grouped).forEach(categoryId => {
            const category = blogData.categories.find(c => c.id === categoryId);
            if (!category)
                return;
            const categoryName = category.name[currentLanguage] || category.name.vi;
            const categoryIcon = category.icon || 'article';
            const categoryPosts = grouped[categoryId];
            if (!categoryPosts)
                return;
            const postCount = categoryPosts.length;
            const isExpanded = expandedCategories.has(categoryId);
            html += `
            <div class="blog-category-accordion">
                <div 
                    id="blog-category-header-${categoryId}"
                    class="blog-category-header ${isExpanded ? 'active' : ''}" 
                    onclick="if(window.toggleBlogCategoryAccordion) window.toggleBlogCategoryAccordion('${categoryId}')"
                >
                    <div class="blog-category-title-group">
                        <div class="blog-category-icon">
                            <i class="material-icons">${categoryIcon}</i>
                        </div>
                        <div>
                            <h3 class="blog-category-title font-playfair">${categoryName}</h3>
                            <span class="blog-category-count">${postCount} ${currentLanguage === 'vi' ? 'bài viết' : 'posts'}</span>
                        </div>
                    </div>
                    <div class="blog-category-toggle">
                        <span class="hidden sm:inline">${isExpanded ? (currentLanguage === 'vi' ? 'Thu gọn' : 'Collapse') : (currentLanguage === 'vi' ? 'Xem thêm' : 'Expand')}</span>
                        <i id="blog-category-icon-${categoryId}" class="material-icons">${isExpanded ? 'expand_less' : 'expand_more'}</i>
                    </div>
                </div>
                
                <div 
                    id="blog-category-content-${categoryId}"
                    class="blog-category-content ${isExpanded ? 'active' : ''}"
                >
                    ${currentView === 'grid' ? renderPostsGrid(categoryPosts) : renderPostsList(categoryPosts)}
                </div>
            </div>
        `;
        });
        container.innerHTML = html;
    }
    /**
     * Render posts grid
     */
    function renderPostsGrid(posts) {
        let html = '<div class="blog-posts-grid">';
        posts.forEach(post => {
            html += renderPostCard(post);
        });
        html += '</div>';
        return html;
    }
    /**
     * Render posts list
     */
    function renderPostsList(posts) {
        let html = '<div class="space-y-4">';
        posts.forEach(post => {
            html += renderPostListItem(post);
        });
        html += '</div>';
        return html;
    }
    /**
     * Render post card (Grid View)
     */
    function renderPostCard(post) {
        const title = post.title[currentLanguage] || post.title.vi;
        const excerpt = post.excerpt[currentLanguage] || post.excerpt.vi;
        const categoryName = getCategoryName(post.category);
        const date = formatDate(post.publishedDate);
        const readTimeText = currentLanguage === 'vi' ? `${post.readTime} phút` : `${post.readTime} min`;
        return `
        <article class="blog-card">
            <div class="card-image">
                <img 
                    src="${post.featuredImage}" 
                    alt="${title}"
                    onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22300%22%3E%3Crect fill=%22%230ABAB5%22 width=%22400%22 height=%22300%22/%3E%3C/svg%3E'"
                >
                <span class="reading-time">
                    <i class="material-icons">schedule</i>
                    <span>${readTimeText}</span>
                </span>
            </div>

            <div class="card-content">
                <div class="post-meta">
                    <span class="category">${categoryName}</span>
                    <span class="date">${date}</span>
                </div>

                <h4 class="font-playfair">
                    <a href="blog-detail.html?id=${post.id}">${title}</a>
                </h4>

                <p class="excerpt">${excerpt}</p>

                <div class="card-footer">
                    <div class="author-mini">
                        <img 
                            src="assets/images/team/${post.author.staffId}.jpg" 
                            alt="${post.author.name}"
                            onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2232%22 height=%2232%22%3E%3Ccircle cx=%2216%22 cy=%2216%22 r=%2216%22 fill=%22%230ABAB5%22/%3E%3C/svg%3E'"
                        >
                        <span>${post.author.name}</span>
                    </div>
                </div>
            </div>
        </article>
    `;
    }
    /**
     * Render post list item (List View)
     */
    function renderPostListItem(post) {
        const title = post.title[currentLanguage] || post.title.vi;
        const excerpt = post.excerpt[currentLanguage] || post.excerpt.vi;
        const categoryName = getCategoryName(post.category);
        const date = formatDate(post.publishedDate);
        const readTimeText = currentLanguage === 'vi' ? `${post.readTime} phút` : `${post.readTime} min`;
        const readMoreText = currentLanguage === 'vi' ? 'Đọc thêm' : 'Read more';
        return `
        <article class="blog-list-view-item">
            <div class="blog-list-image">
                <img 
                    src="${post.featuredImage}" 
                    alt="${title}"
                    onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22160%22 height=%22120%22%3E%3Crect fill=%22%230ABAB5%22 width=%22160%22 height=%22120%22/%3E%3C/svg%3E'"
                >
            </div>

            <div class="blog-list-content">
                <div class="post-meta">
                    <span class="category">${categoryName}</span>
                    <span class="date">${date}</span>
                </div>

                <h3 class="font-playfair">
                    <a href="blog-detail.html?id=${post.id}">${title}</a>
                </h3>

                <p>${excerpt}</p>

                <div class="author-mini">
                    <img 
                        src="assets/images/team/${post.author.staffId}.jpg" 
                        alt="${post.author.name}"
                        onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2224%22 height=%2224%22%3E%3Ccircle cx=%2212%22 cy=%2212%22 r=%2212%22 fill=%22%230ABAB5%22/%3E%3C/svg%3E'"
                    >
                    <span>${post.author.name}</span>
                </div>
            </div>

            <div class="blog-list-actions">
                <div class="blog-list-reading-time">
                    <i class="material-icons">schedule</i>
                    <span>${readTimeText}</span>
                </div>
                <a href="blog-detail.html?id=${post.id}" class="blog-list-read-more">
                    ${readMoreText}
                    <i class="material-icons">arrow_forward</i>
                </a>
            </div>
        </article>
    `;
    }
    // ========================================
    // STICKY CONTROLS
    // ========================================
    /**
     * Initialize sticky controls scroll effect
     */
    function initStickyControls() {
        const stickyWrapper = document.getElementById('blogStickyControlsWrapper');
        if (!stickyWrapper)
            return;
        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;
            if (currentScroll > 100) {
                stickyWrapper.classList.add('scrolled');
            }
            else {
                stickyWrapper.classList.remove('scrolled');
            }
        });
    }
    // ========================================
    // INITIALIZATION
    // ========================================
    /**
     * Initialize blog list
     */
    async function initBlogList() {
        if (isBlogListInitialized) {
            console.log('[Blog List] Already initialized');
            return;
        }
        console.log('[Blog List] Initializing...');
        // Load data
        const loaded = await loadBlogData();
        if (!loaded) {
            console.error('[Blog List] Failed to load data');
            return;
        }
        // Get current language
        updateLanguage();
        // Restore saved preferences
        const savedView = localStorage.getItem('blogView');
        if (savedView)
            currentView = savedView;
        const savedSort = localStorage.getItem('blogSortBy');
        if (savedSort)
            currentSortBy = savedSort;
        const savedExpanded = localStorage.getItem('blogExpandedCategories');
        if (savedExpanded) {
            try {
                expandedCategories = new Set(JSON.parse(savedExpanded));
            }
            catch (e) {
                console.warn('[Blog List] Failed to parse saved expanded categories');
            }
        }
        else {
            // By default, expand first category
            if (blogData.categories.length > 0 && blogData.categories[0]) {
                expandedCategories.add(blogData.categories[0].id);
            }
        }
        // Update UI
        updateViewButtons();
        renderCategoryFilter();
        renderBlogPosts(blogData.posts);
        setupBlogSearch();
        initStickyControls();
        isBlogListInitialized = true;
        console.log('[Blog List] ✅ Initialized successfully');
    }
    // Subscribe to language changes
    if (typeof window !== 'undefined') {
        window.addEventListener('languagechange', () => {
            console.log('[Blog List] Language changed, re-rendering...');
            updateLanguage();
            renderCategoryFilter();
            const currentPosts = selectedCategories.size > 0
                ? blogData.posts.filter(p => selectedCategories.has(p.category))
                : blogData.posts;
            renderBlogPosts(currentPosts);
        });
        window.addEventListener('i18nReady', () => {
            console.log('[Blog List] i18n ready, updating language...');
            updateLanguage();
        });
    }
    // Export functions to window
    window.toggleBlogCategory = toggleBlogCategory;
    window.clearBlogFilter = clearBlogFilter;
    window.switchBlogView = switchBlogView;
    window.toggleBlogCategoryAccordion = toggleBlogCategoryAccordion;
    window.expandAllBlogCategories = expandAllBlogCategories;
    window.collapseAllBlogCategories = collapseAllBlogCategories;
    window.toggleBlogCategoryFilter = toggleBlogCategoryFilter;
    window.initBlogList = initBlogList;
    window.sortBlogPosts = sortBlogPostsHandler;
    // Initialize sticky controls on DOM ready
    document.addEventListener('DOMContentLoaded', () => {
        initStickyControls();
    });
} // End of module check
export {};
//# sourceMappingURL=blog-list.js.map