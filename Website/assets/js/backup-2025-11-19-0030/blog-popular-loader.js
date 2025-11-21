/**
 * Blog Popular Posts Loader
 * Load popular posts dynamically from blog.json
 */

let popularData = null;
let currentLang = 'vi';

async function loadPopularPosts() {
  try {
    // Get language
    currentLang = (window.i18n && window.i18n.getLanguage()) || 'vi';

    // Load blog data if not already loaded
    if (!popularData) {
      const response = await fetch('assets/data/blog.json');
      popularData = await response.json();
    }

    // Get top 5 most viewed posts (featured posts or first 5)
    const popularPosts = popularData.posts
      .filter(post => post.featured)
      .slice(0, 5);

    // If less than 5 featured posts, fill with other posts
    if (popularPosts.length < 5) {
      const additionalPosts = popularData.posts
        .filter(post => !post.featured)
        .slice(0, 5 - popularPosts.length);
      popularPosts.push(...additionalPosts);
    }

    renderPopularPosts(popularPosts);
  } catch (error) {
    console.error('[Blog Popular] Error loading:', error);
  }
}

function renderPopularPosts(posts) {
  const container = document.getElementById('blogPopular');
  if (!container) return;

  const postsHTML = posts.map((post, index) => {
    const title = post.title[currentLang] || post.title.vi;
    return `
      <article class="popular-post">
        <a href="blog-detail.html?slug=${post.slug}" class="post-thumbnail">
          <img src="${post.featuredImage}" alt="${title}" loading="lazy"
               onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2280%22%3E%3Crect fill=%22%230ABAB5%22 width=%2280%22 height=%2280%22/%3E%3C/svg%3E'">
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

  container.innerHTML = `
    <div class="sidebar-widget popular-widget">
      <h3 class="widget-title font-playfair">${currentLang === 'vi' ? 'Bài Viết Phổ Biến' : 'Popular Posts'}</h3>
      <div class="popular-posts">
        ${postsHTML}
      </div>
    </div>
  `;
}

function formatDate(dateString) {
  const date = new Date(dateString);
  const options = { month: 'short', day: 'numeric' };
  return date.toLocaleDateString(currentLang === 'vi' ? 'vi-VN' : 'en-US', options);
}

// Export to window
window.loadPopularPosts = loadPopularPosts;

// Reload on language change
window.addEventListener('languageChanged', (e) => {
  currentLang = e.detail.language;
  loadPopularPosts();
});

