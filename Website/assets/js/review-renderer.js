/**
 * Review Renderer
 * Dynamically loads and renders reviews with staff integration
 * Features: Staff linking, filtering, sorting, pagination
 * @version 1.0.0
 * @date 2025-11-15
 */

(function() {
'use strict';

// Global state
let reviewsData = null;
let staffData = null;
let currentFilter = { rating: 'all', service: 'all', staff: 'all', sort: 'newest', withPhotos: false };
let currentLanguage = 'vi';
let currentPage = 1;
const reviewsPerPage = 10;

/**
 * Initialize review system
 * Load data BEFORE rendering to avoid race conditions
 */
async function initReviewSystem() {
  try {
    console.log('[Review System] 🚀 Initializing...');
    
    // Check if grid element exists
    const gridElement = document.getElementById('reviewsGrid');
    if (!gridElement) {
      console.error('[Review System] ❌ #reviewsGrid element not found in DOM');
      return;
    }
    console.log('[Review System] ✅ Grid element found');

    // Detect language
    currentLanguage = (window.i18n && window.i18n.getLanguage()) || localStorage.getItem('language') || 'vi';
    console.log('[Review System] Language:', currentLanguage);

    // Load data in parallel
    console.log('[Review System] 📡 Fetching data...');
    const [reviewsResponse, staffResponse] = await Promise.all([
      fetch('assets/data/reviews.json'),
      fetch('assets/data/staff.json')
    ]);

    if (!reviewsResponse.ok || !staffResponse.ok) {
      throw new Error(`HTTP error! Reviews: ${reviewsResponse.status}, Staff: ${staffResponse.status}`);
    }

    reviewsData = await reviewsResponse.json();
    staffData = await staffResponse.json();
    console.log('[Review System] ✅ Data loaded:', reviewsData.reviews.length, 'reviews,', staffData.length, 'staff');

    // Small delay for DOM readiness
    await new Promise(resolve => setTimeout(resolve, 100));

    // Initial render
    console.log('[Review System] 🎨 Rendering...');
    renderReviews();
    renderFilters();
    renderPagination();

    // Listen for language changes
    window.addEventListener('languageChanged', (e) => {
      currentLanguage = e.detail?.language || window.i18n.getLanguage();
      renderReviews();
      renderFilters();
    });

    console.log('[Review System] ✅ Initialized successfully');
  } catch (error) {
    console.error('[Review System] ❌ Error:', error);
    showErrorState();
  }
}

/**
 * Render reviews grid
 */
function renderReviews() {
  console.log('[renderReviews] Called');
  
  if (!reviewsData || !staffData) {
    console.warn('[renderReviews] ⚠️ Data not loaded yet - reviewsData:', !!reviewsData, 'staffData:', !!staffData);
    return;
  }

  const gridElement = document.getElementById('reviewsGrid');
  if (!gridElement) {
    console.error('[renderReviews] ❌ #reviewsGrid element not found in DOM');
    return;
  }
  
  console.log('[renderReviews] ✅ Grid element found, starting render...');

  // Filter reviews
  let filteredReviews = filterReviews(reviewsData.reviews);
  console.log('[renderReviews] Filtered reviews:', filteredReviews.length);

  // Sort reviews
  filteredReviews = sortReviews(filteredReviews);

  // Pagination
  const startIndex = (currentPage - 1) * reviewsPerPage;
  const endIndex = startIndex + reviewsPerPage;
  const paginatedReviews = filteredReviews.slice(startIndex, endIndex);
  console.log('[renderReviews] Paginated reviews:', paginatedReviews.length, 'from', filteredReviews.length, 'total');

  // Render
  if (paginatedReviews.length === 0) {
    console.log('[renderReviews] No reviews to show - displaying empty state');
    gridElement.innerHTML = generateEmptyState();
    return;
  }

  console.log('[renderReviews] 🎨 Rendering', paginatedReviews.length, 'review cards...');
  gridElement.innerHTML = paginatedReviews.map(review => generateReviewCard(review)).join('');
  console.log('[renderReviews] ✅ Render complete');
}

/**
 * Filter reviews based on current filters
 */
function filterReviews(reviews) {
  return reviews.filter(review => {
    // Rating filter
    if (currentFilter.rating !== 'all' && review.rating !== parseInt(currentFilter.rating)) {
      return false;
    }

    // Service filter
    if (currentFilter.service !== 'all') {
      // Check if review's serviceId matches or is in the category
      // For simplicity, using exact match for now
      if (review.serviceId !== currentFilter.service) {
        return false;
      }
    }

    // Staff filter (NEW!)
    if (currentFilter.staff !== 'all' && review.staffId !== currentFilter.staff) {
      return false;
    }

    // Photos filter
    if (currentFilter.withPhotos && (!review.photos || review.photos.length === 0)) {
      return false;
    }

    return true;
  });
}

/**
 * Sort reviews
 */
function sortReviews(reviews) {
  const sorted = [...reviews];

  switch (currentFilter.sort) {
    case 'newest':
      sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
      break;
    case 'highest':
      sorted.sort((a, b) => b.rating - a.rating);
      break;
    case 'helpful':
      sorted.sort((a, b) => b.helpful - a.helpful);
      break;
    case 'photos':
      sorted.sort((a, b) => (b.photos?.length || 0) - (a.photos?.length || 0));
      break;
  }

  return sorted;
}

/**
 * Generate review card HTML
 */
function generateReviewCard(review) {
  const staffMember = review.staffId ? staffData.find(s => s.id === review.staffId) : null;
  
  // Get translated text
  const t = window.i18n ? {
    verified: window.i18n.t('reviews.verified'),
    helpful: window.i18n.t('reviews.helpful'),
    reply: window.i18n.t('reviews.reply'),
    viewDetail: window.i18n.t('reviews.viewDetail'),
    performedBy: window.i18n.t('reviews.performedBy'),
    replyFrom: window.i18n.t('reviews.replyFrom')
  } : {
    verified: currentLanguage === 'vi' ? 'Đã xác thực' : 'Verified',
    helpful: currentLanguage === 'vi' ? 'Hữu ích' : 'Helpful',
    reply: currentLanguage === 'vi' ? 'Phản hồi từ IVY' : 'Reply from IVY',
    viewDetail: currentLanguage === 'vi' ? 'Xem chi tiết' : 'View Details',
    performedBy: currentLanguage === 'vi' ? 'Thực hiện bởi' : 'Performed by',
    replyFrom: currentLanguage === 'vi' ? 'Phản hồi từ' : 'Reply from'
  };

  const reviewerName = review.reviewerName[currentLanguage] || review.reviewerName.vi;
  const serviceName = review.serviceName[currentLanguage] || review.serviceName.vi;
  const content = review.content[currentLanguage] || review.content.vi;
  const title = review.title?.[currentLanguage] || review.title?.vi || '';

  // Format date
  const reviewDate = new Date(review.date).toLocaleDateString(currentLanguage === 'vi' ? 'vi-VN' : 'en-US');

  // Generate stars
  const starsHTML = Array(5).fill(0).map((_, i) => 
    `<span class="material-symbols-outlined ${i < review.rating ? 'filled' : 'outlined'}">star</span>`
  ).join('');

  // Staff info section (if staff assigned)
  const staffHTML = staffMember ? `
    <div class="review-staff-info">
      <img src="${staffMember.avatar}" alt="${staffMember.name}" class="staff-avatar-small" 
           onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2232%22 height=%2232%22%3E%3Ccircle cx=%2216%22 cy=%2216%22 r=%2216%22 fill=%22%230ABAB5%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2214%22 fill=%22white%22%3E${staffMember.name.charAt(0)}%3C/text%3E%3C/svg%3E'">
      <button class="staff-link" onclick="if(window.openTeamMemberModal) window.openTeamMemberModal('${review.staffId}')">
        <span class="staff-label">${t.performedBy}:</span>
        <span class="staff-name">${staffMember.name}</span>
        <span class="material-symbols-outlined">arrow_forward</span>
      </button>
    </div>
  ` : '';

  // Photos
  const photosHTML = review.photos && review.photos.length > 0 ? `
    <div class="review-photos">
      ${review.photos.map(photo => `
        <img src="${photo}" alt="Review photo" onclick="openPhotoViewer('${photo}')" loading="lazy">
      `).join('')}
    </div>
  ` : '';

  // Reply
  const replyHTML = review.response ? `
    <div class="ivy-reply" style="display: none;">
      <div class="reply-header">
        <img src="assets/images/logo-icon.png" alt="IVY Spa" class="reply-logo">
        <div>
          <strong class="font-montserrat">IVY Beauty Spa</strong>
          <span>${new Date(review.response.date).toLocaleDateString(currentLanguage === 'vi' ? 'vi-VN' : 'en-US')}</span>
        </div>
      </div>
      <p class="reply-text">${review.response.content[currentLanguage] || review.response.content.vi}</p>
    </div>
  ` : '';

  return `
    <article class="review-card" data-review-id="${review.id}">
      <div class="review-header">
        <div class="reviewer-info">
          <img src="${review.reviewerAvatar}" alt="${reviewerName}" class="reviewer-avatar" 
               onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2260%22 height=%2260%22%3E%3Ccircle cx=%2230%22 cy=%2230%22 r=%2230%22 fill=%22%230ABAB5%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2224%22 fill=%22white%22%3E${reviewerName.charAt(0)}%3C/text%3E%3C/svg%3E'">
          <div class="reviewer-details">
            <h4 class="reviewer-name font-montserrat">${reviewerName}</h4>
            <span class="review-date">${reviewDate}</span>
          </div>
        </div>
        ${review.verified ? `
          <span class="verified-badge">
            <span class="material-symbols-outlined">verified</span>
            <span>${t.verified}</span>
          </span>
        ` : ''}
      </div>

      <div class="review-rating">
        <div class="stars">${starsHTML}</div>
        <span class="service-tag">${serviceName}</span>
      </div>

      ${title ? `<h3 class="review-title font-montserrat">${title}</h3>` : ''}
      
      <p class="review-text">${content}</p>

      ${staffHTML}
      ${photosHTML}

      <div class="review-footer">
        <button class="helpful-btn" onclick="toggleHelpful(this, '${review.id}')">
          <span class="material-symbols-outlined">thumb_up</span>
          <span class="helpful-text">${t.helpful}</span>
          <span class="helpful-count">(${review.helpful})</span>
        </button>
        ${review.response ? `
          <button class="reply-toggle" onclick="toggleReply(this)">
            <span class="material-symbols-outlined">comment</span>
            <span>${t.reply}</span>
          </button>
        ` : ''}
        <button class="view-detail-btn" onclick="openReviewDetail('${review.id}')">
          <span class="material-symbols-outlined">open_in_full</span>
          <span>${t.viewDetail}</span>
        </button>
      </div>

      ${replyHTML}
    </article>
  `;
}

/**
 * Render filter dropdowns
 */
/**
 * Render dynamic filters with real counts from review data
 */
function renderFilters() {
  if (!reviewsData || !staffData) return;
  
  console.log('[Filters] Rendering dynamic filters...');

  // 1. RATING FILTER - Calculate counts for each rating
  const ratingFilterElement = document.getElementById('ratingFilterOptions');
  if (ratingFilterElement) {
    const ratingCounts = [5, 4, 3, 2, 1].map(rating => ({
      rating,
      count: reviewsData.reviews.filter(r => r.rating === rating).length
    }));

    ratingFilterElement.innerHTML = ratingCounts.map(({ rating, count }) => {
      if (count === 0) return ''; // Hide ratings with 0 reviews
      
      const stars = Array(5).fill(0).map((_, i) => {
        const filled = i < rating;
        return `<span class="material-symbols-outlined ${filled ? '' : 'outlined'}">${filled ? 'star' : 'star'}</span>`;
      }).join('');

      return `
        <label class="filter-option">
          <input type="checkbox" name="rating" value="${rating}" 
            ${currentFilter.rating === rating ? 'checked' : ''}
            onchange="if(window.applyFilter) window.applyFilter('rating', ${rating})">
          <span class="checkbox-custom"></span>
          <span class="option-label">
            <span class="stars">${stars}</span>
            <span class="count">(${count.toLocaleString()})</span>
          </span>
        </label>
      `;
    }).filter(Boolean).join('');
  }

  // 2. SERVICE FILTER - Calculate counts for each service
  const serviceFilterElement = document.getElementById('serviceFilterOptions');
  if (serviceFilterElement) {
    // Group reviews by service and count
    const serviceCounts = {};
    reviewsData.reviews.forEach(review => {
      if (review.serviceId) {
        serviceCounts[review.serviceId] = (serviceCounts[review.serviceId] || 0) + 1;
      }
    });

    // Sort by count descending and take top 10
    const topServices = Object.entries(serviceCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([serviceId, count]) => ({ serviceId, count }));

    serviceFilterElement.innerHTML = topServices.map(({ serviceId, count }) => {
      // Get service name from first review with this serviceId
      const sampleReview = reviewsData.reviews.find(r => r.serviceId === serviceId);
      const serviceName = sampleReview?.service?.[currentLanguage] || serviceId;

      return `
        <label class="filter-option">
          <input type="checkbox" name="service" value="${serviceId}" 
            ${currentFilter.service === serviceId ? 'checked' : ''}
            onchange="if(window.applyFilter) window.applyFilter('service', '${serviceId}')">
          <span class="checkbox-custom"></span>
          <span class="option-label">
            <span>${serviceName}</span>
            <span class="count">(${count.toLocaleString()})</span>
          </span>
        </label>
      `;
    }).join('');
  }

  // 3. STAFF FILTER - Dropdown with staff who have reviews
  const staffFilterElement = document.getElementById('staffFilter');
  if (staffFilterElement) {
    const staffWithReviews = staffData.filter(staff => 
      reviewsData.reviews.some(review => review.staffId === staff.id)
    ).map(staff => ({
      ...staff,
      count: reviewsData.reviews.filter(r => r.staffId === staff.id).length
    }));

    const options = [
      { value: 'all', label: currentLanguage === 'vi' ? 'Tất cả chuyên gia' : 'All Experts', count: reviewsData.reviews.length },
      ...staffWithReviews.map(staff => ({
        value: staff.id,
        label: `${staff.name} (${staff.count})`,
        count: staff.count
      }))
    ];

    staffFilterElement.innerHTML = options.map(opt => 
      `<option value="${opt.value}" ${currentFilter.staff === opt.value ? 'selected' : ''}>${opt.label}</option>`
    ).join('');
  }

  // 4. PHOTOS COUNT - Update count for "with photos" filter
  const photosCountElement = document.getElementById('photosCount');
  if (photosCountElement) {
    const photosCount = reviewsData.reviews.filter(r => r.photos && r.photos.length > 0).length;
    photosCountElement.textContent = `(${photosCount.toLocaleString()})`;
  }

  console.log('[Filters] ✅ Filters rendered');
}

/**
 * Render pagination
 */
function renderPagination() {
  if (!reviewsData) return;

  const filteredReviews = sortReviews(filterReviews(reviewsData.reviews));
  const totalPages = Math.ceil(filteredReviews.length / reviewsPerPage);

  const paginationElement = document.getElementById('reviewsPagination');
  if (!paginationElement || totalPages <= 1) {
    if (paginationElement) paginationElement.innerHTML = '';
    return;
  }

  const t = window.i18n ? {
    prev: window.i18n.t('pagination.previous'),
    next: window.i18n.t('pagination.next')
  } : {
    prev: currentLanguage === 'vi' ? 'Trước' : 'Previous',
    next: currentLanguage === 'vi' ? 'Sau' : 'Next'
  };

  let paginationHTML = `
    <button class="pagination-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="changePage(${currentPage - 1})">
      <span class="material-symbols-outlined">chevron_left</span>
      <span>${t.prev}</span>
    </button>
    <div class="pagination-numbers">
  `;

  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
      paginationHTML += `
        <button class="pagination-number ${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">${i}</button>
      `;
    } else if (i === currentPage - 2 || i === currentPage + 2) {
      paginationHTML += `<span class="pagination-ellipsis">...</span>`;
    }
  }

  paginationHTML += `
    </div>
    <button class="pagination-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="changePage(${currentPage + 1})">
      <span>${t.next}</span>
      <span class="material-symbols-outlined">chevron_right</span>
    </button>
  `;

  paginationElement.innerHTML = paginationHTML;
}

/**
 * Change page
 */
function changePage(page) {
  currentPage = page;
  renderReviews();
  renderPagination();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Apply filters
 */
function applyFilter(filterType, value) {
  currentFilter[filterType] = value;
  currentPage = 1; // Reset to first page
  renderReviews();
  renderPagination();
}

/**
 * Generate empty state
 */
function generateEmptyState() {
  const message = currentLanguage === 'vi' 
    ? 'Không tìm thấy đánh giá nào phù hợp với bộ lọc của bạn.' 
    : 'No reviews found matching your filters.';
  
  return `
    <div class="reviews-empty-state">
      <span class="material-symbols-outlined">rate_review</span>
      <p>${message}</p>
      <button class="btn-secondary" onclick="resetFilters()">${currentLanguage === 'vi' ? 'Đặt lại bộ lọc' : 'Reset Filters'}</button>
    </div>
  `;
}

/**
 * Show error state
 */
function showErrorState() {
  const gridElement = document.getElementById('reviewsGrid');
  if (gridElement) {
    gridElement.innerHTML = `
      <div class="reviews-error-state">
        <span class="material-symbols-outlined">error</span>
        <p>${currentLanguage === 'vi' ? 'Không thể tải đánh giá. Vui lòng thử lại sau.' : 'Unable to load reviews. Please try again later.'}</p>
      </div>
    `;
  }
}

/**
 * Reset filters
 */
/**
 * Reset all filters to default
 */
function resetFilters() {
  // Reset filter state
  currentFilter = { rating: 'all', service: 'all', staff: 'all', sort: 'newest', withPhotos: false };
  currentPage = 1;
  
  // Uncheck all checkboxes in the filter sidebar
  document.querySelectorAll('.reviews-filter input[type="checkbox"]').forEach(checkbox => {
    checkbox.checked = false;
  });
  
  // Reset staff dropdown to "all"
  const staffFilter = document.getElementById('staffFilter');
  if (staffFilter) {
    staffFilter.value = 'all';
  }
  
  // Re-render everything
  renderReviews();
  renderFilters();
  renderPagination();
  
  console.log('[Filters] Reset to default');
}

/**
 * Toggle helpful
 */
function toggleHelpful(button, reviewId) {
  button.classList.toggle('active');
  // In production, send to backend API
  console.log('Toggled helpful for review:', reviewId);
}

/**
 * Toggle reply visibility
 */
function toggleReply(button) {
  const reviewCard = button.closest('.review-card');
  const reply = reviewCard.querySelector('.ivy-reply');
  if (reply) {
    const isVisible = reply.style.display !== 'none';
    reply.style.display = isVisible ? 'none' : 'block';
    button.classList.toggle('active');
  }
}

/**
 * Open photo viewer
 */
function openPhotoViewer(photoUrl) {
  // Simple lightbox implementation
  const lightbox = document.createElement('div');
  lightbox.className = 'photo-lightbox';
  lightbox.innerHTML = `
    <div class="lightbox-overlay" onclick="this.parentElement.remove()"></div>
    <img src="${photoUrl}" alt="Review photo">
    <button class="lightbox-close" onclick="this.parentElement.remove()">
      <span class="material-symbols-outlined">close</span>
    </button>
  `;
  document.body.appendChild(lightbox);
}

/**
 * Open review detail modal
 */
function openReviewDetail(reviewId) {
  const review = reviewsData.reviews.find(r => r.id === reviewId);
  if (!review) return;

  console.log('Open review detail:', reviewId, review);
  // Implementation for detail modal
}

// Export functions for global access
window.initReviewSystem = initReviewSystem;
window.applyFilter = applyFilter;
window.changePage = changePage;
window.resetFilters = resetFilters;
window.toggleHelpful = toggleHelpful;
window.toggleReply = toggleReply;
window.openPhotoViewer = openPhotoViewer;
window.openReviewDetail = openReviewDetail;

// DO NOT auto-initialize - will be called manually from reviews.html after components load

})(); // End IIFE
