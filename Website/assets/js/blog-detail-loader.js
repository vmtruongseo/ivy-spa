/**
 * Blog Detail Loader
 * Dynamically loads blog post content from URL slug
 */

let currentPost = null;
let blogData = null;
let currentLanguage = 'vi';

/**
 * Initialize blog detail page
 */
async function initBlogDetail() {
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
    currentLanguage = (window.i18n && window.i18n.getLanguage()) || localStorage.getItem('language') || 'vi';

    // Load blog data
    const response = await fetch('assets/data/blog.json');
    blogData = await response.json();

    // Find post by slug
    currentPost = blogData.posts.find(post => post.slug === slug);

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

/**
 * Render blog post
 */
function renderPost() {
  if (!currentPost) return;

  // Update page title and meta
  updateMeta();

  // Update breadcrumb
  updateBreadcrumb();

  // Render article header
  renderArticleHeader();

  // Render article content
  renderArticleContent();

  // Render article tags
  renderArticleTags();

  // Render author bio
  renderAuthorBio();

  // Render related posts
  renderRelatedPosts();

  // Generate TOC
  setTimeout(() => {
    if (typeof generateTOC === 'function') {
      generateTOC();
    }
  }, 500);
}

/**
 * Update page meta tags
 */
function updateMeta() {
  const title = currentPost.title[currentLanguage] || currentPost.title.vi;
  const description = currentPost.excerpt[currentLanguage] || currentPost.excerpt.vi;

  // Update title
  document.title = `${title} | IVY Beauty Spa Blog`;

  // Update meta description
  let metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.content = currentPost.seo.metaDescription[currentLanguage] || description;
  }

  // Update OG tags
  let ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.content = title;

  let ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.content = description;

  let ogImage = document.querySelector('meta[property="og:image"]');
  if (ogImage) ogImage.content = currentPost.featuredImage;

  let ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) ogUrl.content = window.location.href;
}

/**
 * Update breadcrumb
 */
function updateBreadcrumb() {
  const title = currentPost.title[currentLanguage] || currentPost.title.vi;
  const category = blogData.categories.find(cat => cat.id === currentPost.category);
  const categoryName = category ? (category.name[currentLanguage] || category.name.vi) : '';

  const breadcrumbElement = document.getElementById('breadcrumb');
  if (!breadcrumbElement) return;

  // If breadcrumb renderer is available, use it
  if (window.BreadcrumbRenderer) {
    setTimeout(() => {
      const breadcrumb = new window.BreadcrumbRenderer({
        containerId: 'breadcrumb',
        items: [
          { label: 'nav.home', href: 'home.html', icon: 'home' },
          { label: { vi: 'Blog', en: 'Blog' }, href: 'blog.html' },
          { label: { vi: categoryName, en: categoryName }, href: `blog.html?category=${currentPost.category}` },
          { label: { vi: title, en: title } }
        ]
      });
      breadcrumb.render();
    }, 100);
  }
}

/**
 * Render article header
 */
function renderArticleHeader() {
  const headerElement = document.getElementById('articleHeader');
  if (!headerElement) return;

  const title = currentPost.title[currentLanguage] || currentPost.title.vi;
  const category = blogData.categories.find(cat => cat.id === currentPost.category);
  const categoryName = category ? (category.name[currentLanguage] || category.name.vi) : '';
  const categoryIcon = category ? category.icon : 'label';
  const categoryColor = category ? category.color : '#0ABAB5';

  headerElement.innerHTML = `
    <header class="article-header">
      <div class="article-category">
        <span class="material-symbols-outlined">${categoryIcon}</span>
        <a href="blog.html?category=${currentPost.category}" style="color: ${categoryColor}">${categoryName}</a>
      </div>

      <h1 class="article-title font-playfair">${title}</h1>

      <div class="article-meta">
        <div class="author-info">
          <img src="assets/images/team/${currentPost.author.staffId}.jpg" 
               alt="${currentPost.author.name}"
               onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2248%22 height=%2248%22%3E%3Ccircle fill=%22%230ABAB5%22 cx=%2224%22 cy=%2224%22 r=%2224%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2220%22 fill=%22white%22%3E${currentPost.author.name.charAt(0)}%3C/text%3E%3C/svg%3E'">
          <div>
            <strong>${currentPost.author.name}</strong>
            <span>${currentPost.author.role}</span>
          </div>
        </div>

        <div class="article-stats">
          <div class="stat-item">
            <span class="material-symbols-outlined">calendar_today</span>
            <span>${formatDate(currentPost.publishedDate)}</span>
          </div>
          <div class="stat-item">
            <span class="material-symbols-outlined">schedule</span>
            <span>${currentPost.readTime} ${currentLanguage === 'vi' ? 'phút đọc' : 'min read'}</span>
          </div>
        </div>
      </div>

      <div class="featured-image">
        <img src="${currentPost.featuredImage}" alt="${title}">
      </div>
    </header>
  `;
}

/**
 * Render article content
 */
function renderArticleContent() {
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
function renderArticleTags() {
  const tagsElement = document.getElementById('articleTags');
  if (!tagsElement || !currentPost.tags || currentPost.tags.length === 0) return;

  const tagsHTML = currentPost.tags.map(tag => 
    `<a href="blog.html?tag=${tag}" class="tag-link">${formatTag(tag)}</a>`
  ).join('');

  tagsElement.innerHTML = `
    <div class="article-tags-section">
      <h3 class="tags-title">${currentLanguage === 'vi' ? 'Tags:' : 'Tags:'}</h3>
      <div class="tags-list">
        ${tagsHTML}
      </div>
    </div>
  `;
}

/**
 * Render author bio
 */
function renderAuthorBio() {
  const bioElement = document.getElementById('authorBio');
  if (!bioElement) return;

  bioElement.innerHTML = `
    <div class="author-bio-section">
      <h3 class="section-title font-playfair">${currentLanguage === 'vi' ? 'Về Tác Giả' : 'About Author'}</h3>
      
      <div class="author-card">
        <div class="author-avatar-wrapper">
          <div class="author-avatar">
            <img src="assets/images/team/${currentPost.author.staffId}.jpg" 
                 alt="${currentPost.author.name}"
                 onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22140%22 height=%22140%22%3E%3Ccircle fill=%22%230ABAB5%22 cx=%2270%22 cy=%2270%22 r=%2270%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2256%22 fill=%22white%22%3E${currentPost.author.name.charAt(0)}%3C/text%3E%3C/svg%3E'">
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
            ${currentLanguage === 'vi' ? 
              `Chuyên gia ${currentPost.author.role} tại IVY Beauty & Spa. Với nhiều năm kinh nghiệm trong ngành làm đẹp, luôn cập nhật xu hướng mới nhất.` :
              `${currentPost.author.role} expert at IVY Beauty & Spa. With years of experience in the beauty industry, always updating the latest trends.`}
          </p>

          <button class="view-profile-btn" onclick="window.location.href='about.html#team'">
            ${currentLanguage === 'vi' ? 'Xem Hồ Sơ' : 'View Profile'}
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
function renderRelatedPosts() {
  const relatedElement = document.getElementById('relatedPosts');
  if (!relatedElement || !currentPost.relatedPosts || currentPost.relatedPosts.length === 0) return;

  // Find related posts
  const relatedPosts = currentPost.relatedPosts
    .map(slug => blogData.posts.find(post => post.slug === slug))
    .filter(post => post !== undefined)
    .slice(0, 3);

  if (relatedPosts.length === 0) return;

  const relatedHTML = relatedPosts.map(post => {
    const title = post.title[currentLanguage] || post.title.vi;
    const category = blogData.categories.find(cat => cat.id === post.category);
    const categoryName = category ? (category.name[currentLanguage] || category.name.vi) : '';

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
            <span>${post.readTime} ${currentLanguage === 'vi' ? 'phút' : 'min'}</span>
          </div>
        </div>
      </article>
    `;
  }).join('');

  relatedElement.innerHTML = `
    <div class="related-posts-section">
      <h3 class="section-title font-playfair">${currentLanguage === 'vi' ? 'Bài Viết Liên Quan' : 'Related Posts'}</h3>
      <div class="related-grid">
        ${relatedHTML}
      </div>
    </div>
  `;
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
  // Language change
  window.addEventListener('languageChanged', (e) => {
    currentLanguage = e.detail.language;
    renderPost();
  });
}

/**
 * Format date
 */
function formatDate(dateString) {
  const date = new Date(dateString);
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return date.toLocaleDateString(currentLanguage === 'vi' ? 'vi-VN' : 'en-US', options);
}

/**
 * Format tag for display
 */
function formatTag(tag) {
  return tag.split('-').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ');
}

/**
 * Show loading
 */
function showLoading() {
  const containers = ['articleHeader', 'articleContent', 'articleTags', 'authorBio', 'relatedPosts'];
  containers.forEach(id => {
    const element = document.getElementById(id);
    if (element) {
      element.innerHTML = '<div class="loading-placeholder"><div class="spinner"></div></div>';
    }
  });
}

/**
 * Hide loading
 */
function hideLoading() {
  const loadingScreen = document.querySelector('.loading-screen');
  if (loadingScreen) {
    loadingScreen.classList.add('fade-out');
    setTimeout(() => loadingScreen.remove(), 300);
  }
}

/**
 * Show error
 */
function showError(message) {
  const contentElement = document.getElementById('articleContent');
  if (contentElement) {
    contentElement.innerHTML = `
      <div class="error-state">
        <span class="material-symbols-outlined">error</span>
        <h2>${currentLanguage === 'vi' ? 'Đã xảy ra lỗi' : 'An error occurred'}</h2>
        <p>${message}</p>
        <button onclick="window.location.href='blog.html'" class="back-btn">
          ${currentLanguage === 'vi' ? 'Quay lại Blog' : 'Back to Blog'}
        </button>
      </div>
    `;
  }
  hideLoading();
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBlogDetail);
} else {
  initBlogDetail();
}
