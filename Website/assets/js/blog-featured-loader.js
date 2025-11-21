/**
 * Blog Featured Post Loader
 * Loads and renders the featured blog post from blog.json
 */

let blogFeaturedLang = 'vi';

/**
 * Initialize featured post loader
 */
async function initBlogFeatured() {
  try {
    console.log('[Blog Featured] Initializing...');

    // Detect language
    blogFeaturedLang = (window.i18n && window.i18n.getLanguage()) || localStorage.getItem('language') || 'vi';

    // Load blog data
    const response = await fetch('assets/data/blog.json');
    const blogData = await response.json();

    // Find first featured post
    const featuredPost = blogData.posts.find(post => post.featured === true);
    
    if (!featuredPost) {
      console.warn('[Blog Featured] No featured post found');
      // Hide featured section if no featured post
      const container = document.getElementById('blogFeatured');
      if (container) container.style.display = 'none';
      return;
    }

    // Render featured post
    renderFeaturedPost(featuredPost, blogData.categories);

    // Listen for language changes
    window.addEventListener('languagechange', (e) => {
      currentLanguage = e.detail?.language || window.i18n.getLanguage();
      renderFeaturedPost(featuredPost, blogData.categories);
    });

    console.log('[Blog Featured] Initialized successfully');
  } catch (error) {
    console.error('[Blog Featured] Error initializing:', error);
  }
}

/**
 * Render featured post
 */
function renderFeaturedPost(post, categories) {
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

  const html = `
    <article class="featured-post">
      <div class="featured-badge">
        <span class="material-symbols-outlined">star</span>
        <span>${blogFeaturedLang === 'vi' ? 'Nổi Bật' : 'Featured'}</span>
      </div>

      <div class="featured-image">
        <img 
          src="${post.featuredImage}" 
          alt="${title}"
          onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22800%22 height=%22400%22%3E%3Crect fill=%22%230ABAB5%22 width=%22800%22 height=%22400%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2232%22 fill=%22white%22%3E${encodeURIComponent(title.substring(0, 30))}%3C/text%3E%3C/svg%3E'"
        >
        <div class="reading-time">
          <span class="material-symbols-outlined">schedule</span>
          <span>${post.readTime} ${blogFeaturedLang === 'vi' ? 'phút đọc' : 'min read'}</span>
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
              src="${post.author.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&q=80&fit=crop&face=1'}" 
              alt="${post.author.name}"
              onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2248%22 height=%2248%22%3E%3Ccircle cx=%2224%22 cy=%2224%22 r=%2224%22 fill=%22%230ABAB5%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2220%22 fill=%22white%22%3E${post.author.name.charAt(0)}%3C/text%3E%3C/svg%3E'"
            >
            <div>
              <strong>${post.author.name}</strong>
              <span>${post.author.role}</span>
            </div>
          </div>

          <a href="blog-detail.html?slug=${post.slug}" class="read-more-link">
            <span>${blogFeaturedLang === 'vi' ? 'Đọc tiếp' : 'Read more'}</span>
            <span class="material-symbols-outlined">arrow_forward</span>
          </a>
        </div>
      </div>
    </article>
  `;

  // Find or create the article element
  let article = container.querySelector('.featured-post');
  if (article) {
    // Update existing content
    article.outerHTML = html;
  } else {
    // Insert new content (preserve CSS from component file)
    const existingStyle = container.querySelector('style');
    container.innerHTML = html;
    if (existingStyle) {
      container.appendChild(existingStyle);
    }
  }
}

// Export to window
window.initBlogFeatured = initBlogFeatured;

// Reload on language change (keep this listener active)
