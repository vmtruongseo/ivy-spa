/**
 * Blog Grid Renderer
 * Handles blog listing, filtering, search, and pagination
 */

let blogData = null;
let currentCategory = 'all';
let currentSearch = '';
let currentPage = 1;
const postsPerPage = 9;
let blogGridLang = 'vi';

/**
 * Initialize blog grid system
 */
async function initBlogGrid() {
  try {
    console.log('[Blog Grid] Initializing...');
    
    // Show loading
    const gridElement = document.getElementById('blogGrid');
    if (gridElement) {
      gridElement.innerHTML = '<div class="blog-loading"><div class="spinner"></div><p>Đang tải bài viết...</p></div>';
    }

    // Detect language
    blogGridLang = (window.i18n && window.i18n.getLanguage()) || localStorage.getItem('language') || 'vi';

    // Load blog data
    const response = await fetch('assets/data/blog.json');
    blogData = await response.json();

    console.log('[Blog Grid] Data loaded:', blogData);

    // Wait for DOM readiness
    await new Promise(resolve => setTimeout(resolve, 100));

    // Render initial view
    renderBlogGrid();
    updateCategoryCounts();
    // Note: Categories rendered by static blog-categories.html component
    // Note: Popular posts rendered by static blog-popular.html component

    // Setup event listeners
    setupEventListeners();

    console.log('[Blog Grid] Initialized successfully');
  } catch (error) {
    console.error('[Blog Grid] Error initializing:', error);
    showError();
  }
}

/**
 * Render blog grid
 */
function renderBlogGrid() {
  const gridElement = document.getElementById('blogGrid');
  if (!gridElement || !blogData) return;

  // Filter posts
  let filteredPosts = filterPosts();

  // Calculate pagination
  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);
  const startIndex = (currentPage - 1) * postsPerPage;
  const endIndex = startIndex + postsPerPage;
  const currentPosts = filteredPosts.slice(startIndex, endIndex);

  // Check if empty
  if (currentPosts.length === 0) {
    gridElement.innerHTML = `
      <div class="blog-empty">
        <span class="material-symbols-outlined">search_off</span>
        <h3>${blogGridLang === 'vi' ? 'Không tìm thấy bài viết' : 'No posts found'}</h3>
        <p>${blogGridLang === 'vi' ? 'Thử tìm kiếm với từ khóa khác' : 'Try searching with different keywords'}</p>
        <button onclick="resetFilters()" class="reset-btn">
          ${blogGridLang === 'vi' ? 'Đặt lại bộ lọc' : 'Reset filters'}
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
 * Filter posts based on category and search
 */
function filterPosts() {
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

/**
 * Generate post card HTML
 */
function generatePostCard(post) {
  const title = post.title[blogGridLang] || post.title.vi;
  const excerpt = post.excerpt[blogGridLang] || post.excerpt.vi;
  const category = blogData.categories.find(cat => cat.id === post.category);
  const categoryName = category ? (category.name[blogGridLang] || category.name.vi) : '';
  const categoryColor = category ? category.color : '#0ABAB5';

  return `
    <article class="blog-card" onclick="window.location.href='blog-detail.html?slug=${post.slug}'">
      <div class="blog-card-image">
        <img src="${post.featuredImage}" alt="${title}" loading="lazy">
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
            <span>${post.readTime} ${blogGridLang === 'vi' ? 'phút' : 'min'}</span>
          </div>
        </div>
      </div>
    </article>
  `;
}

/**
 * Update category counts in static component
 */
function updateCategoryCounts() {
  if (!blogData) return;

  // Calculate category counts
  const allCount = blogData.posts.length;
  const categoryCounts = {};
  
  blogData.posts.forEach(post => {
    categoryCounts[post.category] = (categoryCounts[post.category] || 0) + 1;
  });

  // Update "All" count
  const allCountElement = document.querySelector('.category-count[data-category="all"]');
  if (allCountElement) {
    allCountElement.textContent = allCount;
  }

  // Update individual category counts
  Object.keys(categoryCounts).forEach(categoryId => {
    const countElement = document.querySelector(`.category-count[data-category="${categoryId}"]`);
    if (countElement) {
      countElement.textContent = categoryCounts[categoryId];
    }
  });

  // Set counts to 0 for categories with no posts
  document.querySelectorAll('.category-count[data-category]').forEach(el => {
    const category = el.getAttribute('data-category');
    if (category !== 'all' && !categoryCounts[category]) {
      el.textContent = '0';
    }
  });

  console.log('[Blog Grid] Category counts updated:', categoryCounts);
}

/**
 * Update active category visual state
 */
function updateCategoryActive(categoryId) {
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
 * Render pagination
 */
function renderPagination(totalPages) {
  const paginationElement = document.getElementById('blogPagination');
  if (!paginationElement || totalPages <= 1) {
    if (paginationElement) paginationElement.innerHTML = '';
    return;
  }

  let paginationHTML = `
    <div class="pagination">
      <button 
        class="pagination-btn" 
        onclick="changePage(${currentPage - 1})"
        ${currentPage === 1 ? 'disabled' : ''}
      >
        <span class="material-symbols-outlined">chevron_left</span>
        ${blogGridLang === 'vi' ? 'Trước' : 'Previous'}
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
          onclick="changePage(${i})"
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
        onclick="changePage(${currentPage + 1})"
        ${currentPage === totalPages ? 'disabled' : ''}
      >
        ${blogGridLang === 'vi' ? 'Sau' : 'Next'}
        <span class="material-symbols-outlined">chevron_right</span>
      </button>
    </div>
  `;

  paginationElement.innerHTML = paginationHTML;
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
  // Search input
  const searchInput = document.getElementById('blogSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearch = e.target.value;
      currentPage = 1;
      renderBlogGrid();
    });
  }

  // Language change
  window.addEventListener('languageChanged', (e) => {
    blogGridLang = e.detail.language;
    renderBlogGrid();
    renderCategories();
    renderPopularPosts();
  });
}

/**
 * Filter by category
 */
function filterByCategory(categoryId) {
  currentCategory = categoryId;
  currentPage = 1;
  updateCategoryActive(categoryId);
  renderBlogGrid();
}

// Make filterByCategory global for onclick handlers
window.filterByCategory = filterByCategory;

/**
 * Change page
 */
function changePage(page) {
  const totalPages = Math.ceil(filterPosts().length / postsPerPage);
  if (page < 1 || page > totalPages) return;
  
  currentPage = page;
  renderBlogGrid();
}

/**
 * Reset filters
 */
function resetFilters() {
  currentCategory = 'all';
  currentSearch = '';
  currentPage = 1;
  
  const searchInput = document.getElementById('blogSearchInput');
  if (searchInput) searchInput.value = '';
  
  renderBlogGrid();
  renderCategories();
}

/**
 * Format date
 */
function formatDate(dateString) {
  const date = new Date(dateString);
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return date.toLocaleDateString(blogGridLang === 'vi' ? 'vi-VN' : 'en-US', options);
}

/**
 * Show error
 */
function showError() {
  const gridElement = document.getElementById('blogGrid');
  if (gridElement) {
    gridElement.innerHTML = `
      <div class="blog-error">
        <span class="material-symbols-outlined">error</span>
        <h3>${blogGridLang === 'vi' ? 'Đã xảy ra lỗi' : 'An error occurred'}</h3>
        <p>${blogGridLang === 'vi' ? 'Vui lòng thử lại sau' : 'Please try again later'}</p>
      </div>
    `;
  }
}

// Export functions to window
window.initBlogGrid = initBlogGrid;
window.filterByCategory = filterByCategory;
window.changePage = changePage;
window.resetFilters = resetFilters;

// Auto-init removed - will be called by blog.html after components load
