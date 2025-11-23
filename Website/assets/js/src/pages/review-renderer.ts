/**
 * Review Renderer
 * Dynamically loads and renders reviews with staff integration
 * Features: Staff linking, filtering, sorting, pagination
 * 
 * @module pages/review-renderer
 * @version 2.0.0 (TypeScript)
 */

import type { Language } from '../../types/global.js';

// ========================================
// TYPE DEFINITIONS
// ========================================

/**
 * Review data structure
 */
interface Review {
    id: string;
    reviewerName: { vi: string; en: string };
    reviewerAvatar: string;
    rating: number;
    date: string;
    serviceId: string;
    serviceName: { vi: string; en: string };
    title?: { vi: string; en: string };
    content: { vi: string; en: string };
    verified: boolean;
    helpful: number;
    photos?: string[];
    staffId?: string;
    response?: {
        date: string;
        content: { vi: string; en: string };
    };
}

/**
 * Staff member (minimal for reviews)
 */
interface StaffMember {
    id: string;
    name: string;
    avatar: string;
    role?: string;
    title?: string;
}

/**
 * Review filter state
 */
interface ReviewFilter {
    rating: 'all' | number;
    service: 'all' | string;
    staff: 'all' | string;
    sort: 'newest' | 'highest' | 'helpful' | 'photos';
    withPhotos: boolean;
}

/**
 * Reviews data from JSON
 */
interface ReviewsData {
    reviews: Review[];
}

/**
 * Translation keys
 */
interface ReviewTranslations {
    verified: string;
    helpful: string;
    reply: string;
    viewDetail: string;
    performedBy: string;
    replyFrom: string;
    prev?: string;
    next?: string;
}

// Extend Window interface
declare global {
    interface Window {
        initReviewSystem?: () => Promise<void>;
        applyFilter?: (filterType: keyof ReviewFilter, value: string | number | boolean) => void;
        changePage?: (page: number) => void;
        resetFilters?: () => void;
        toggleHelpful?: (button: HTMLElement, reviewId: string) => void;
        toggleReply?: (button: HTMLElement) => void;
        openPhotoViewer?: (photoUrl: string) => void;
        openReviewDetail?: (reviewId: string) => void;
    }
}

// ========================================
// STATE
// ========================================

let reviewsData: ReviewsData | null = null;
let staffData: StaffMember[] | null = null;
let currentFilter: ReviewFilter = {
    rating: 'all',
    service: 'all',
    staff: 'all',
    sort: 'newest',
    withPhotos: false
};
let currentLanguage: Language = 'vi';
let currentPage: number = 1;
const reviewsPerPage: number = 10;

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
 * Get translations
 */
function getTranslations(): ReviewTranslations {
    if (window.i18n && typeof window.i18n.t === 'function') {
        return {
            verified: window.i18n.t('reviews.verified'),
            helpful: window.i18n.t('reviews.helpful'),
            reply: window.i18n.t('reviews.reply'),
            viewDetail: window.i18n.t('reviews.viewDetail'),
            performedBy: window.i18n.t('reviews.performedBy'),
            replyFrom: window.i18n.t('reviews.replyFrom'),
            prev: window.i18n.t('pagination.previous'),
            next: window.i18n.t('pagination.next')
        };
    }
    
    return {
        verified: currentLanguage === 'vi' ? 'Đã xác thực' : 'Verified',
        helpful: currentLanguage === 'vi' ? 'Hữu ích' : 'Helpful',
        reply: currentLanguage === 'vi' ? 'Phản hồi từ IVY' : 'Reply from IVY',
        viewDetail: currentLanguage === 'vi' ? 'Xem chi tiết' : 'View Details',
        performedBy: currentLanguage === 'vi' ? 'Thực hiện bởi' : 'Performed by',
        replyFrom: currentLanguage === 'vi' ? 'Phản hồi từ' : 'Reply from',
        prev: currentLanguage === 'vi' ? 'Trước' : 'Previous',
        next: currentLanguage === 'vi' ? 'Sau' : 'Next'
    };
}

/**
 * Generate avatar fallback SVG
 */
function generateAvatarFallback(name: string, size: number): string {
    const initial = name.charAt(0).toUpperCase();
    return `data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22${size}%22 height=%22${size}%22%3E%3Ccircle cx=%22${size/2}%22 cy=%22${size/2}%22 r=%22${size/2}%22 fill=%22%230ABAB5%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%22${size*0.4}%22 fill=%22white%22%3E${initial}%3C/text%3E%3C/svg%3E`;
}

// ========================================
// FILTERING & SORTING
// ========================================

/**
 * Filter reviews based on current filters
 */
function filterReviews(reviews: Review[]): Review[] {
    return reviews.filter(review => {
        // Rating filter
        if (currentFilter.rating !== 'all' && review.rating !== currentFilter.rating) {
            return false;
        }

        // Service filter
        if (currentFilter.service !== 'all' && review.serviceId !== currentFilter.service) {
            return false;
        }

        // Staff filter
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
function sortReviews(reviews: Review[]): Review[] {
    const sorted = [...reviews];

    switch (currentFilter.sort) {
        case 'newest':
            sorted.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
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

// ========================================
// RENDERING FUNCTIONS
// ========================================

/**
 * Generate star rating HTML
 */
function generateStarsHTML(rating: number): string {
    return Array(5).fill(0).map((_, i) => 
        `<span class="material-symbols-outlined ${i < rating ? 'filled' : 'outlined'}">star</span>`
    ).join('');
}

/**
 * Generate review card HTML
 */
function generateReviewCard(review: Review): string {
    const staffMember = review.staffId && staffData 
        ? staffData.find(s => s.id === review.staffId) 
        : null;
    
    const t = getTranslations();

    const reviewerName = review.reviewerName[currentLanguage] || review.reviewerName.vi;
    const serviceName = review.serviceName[currentLanguage] || review.serviceName.vi;
    const content = review.content[currentLanguage] || review.content.vi;
    const title = review.title?.[currentLanguage] || review.title?.vi || '';

    // Format date
    const reviewDate = new Date(review.date).toLocaleDateString(
        currentLanguage === 'vi' ? 'vi-VN' : 'en-US'
    );

    // Generate stars
    const starsHTML = generateStarsHTML(review.rating);

    // Staff info section
    const staffHTML = staffMember ? `
        <div class="review-staff-info">
            <img src="${staffMember.avatar}" alt="${staffMember.name}" class="staff-avatar-small" 
                 onerror="this.src='${generateAvatarFallback(staffMember.name, 32)}'">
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
                <img src="${photo}" alt="Review photo" 
                     onclick="if(window.openPhotoViewer) window.openPhotoViewer('${photo}')" 
                     loading="lazy">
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
                    <span>${new Date(review.response.date).toLocaleDateString(
                        currentLanguage === 'vi' ? 'vi-VN' : 'en-US'
                    )}</span>
                </div>
            </div>
            <p class="reply-text">${review.response.content[currentLanguage] || review.response.content.vi}</p>
        </div>
    ` : '';

    const avatarFallback = generateAvatarFallback(reviewerName, 60);

    return `
        <article class="review-card" data-review-id="${review.id}">
            <div class="review-header">
                <div class="reviewer-info">
                    <img src="${review.reviewerAvatar}" alt="${reviewerName}" class="reviewer-avatar" 
                         onerror="this.src='${avatarFallback}'">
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
                <button class="helpful-btn" onclick="if(window.toggleHelpful) window.toggleHelpful(this, '${review.id}')">
                    <span class="material-symbols-outlined">thumb_up</span>
                    <span class="helpful-text">${t.helpful}</span>
                    <span class="helpful-count">(${review.helpful})</span>
                </button>
                ${review.response ? `
                    <button class="reply-toggle" onclick="if(window.toggleReply) window.toggleReply(this)">
                        <span class="material-symbols-outlined">comment</span>
                        <span>${t.reply}</span>
                    </button>
                ` : ''}
                <button class="view-detail-btn" onclick="if(window.openReviewDetail) window.openReviewDetail('${review.id}')">
                    <span class="material-symbols-outlined">open_in_full</span>
                    <span>${t.viewDetail}</span>
                </button>
            </div>

            ${replyHTML}
        </article>
    `;
}

/**
 * Render reviews grid
 */
function renderReviews(): void {
    console.log('[renderReviews] Called');
    
    if (!reviewsData || !staffData) {
        console.warn('[renderReviews] ⚠️ Data not loaded yet');
        return;
    }

    const gridElement = document.getElementById('reviewsGrid');
    if (!gridElement) {
        console.error('[renderReviews] ❌ #reviewsGrid element not found');
        return;
    }
    
    console.log('[renderReviews] ✅ Grid element found, starting render...');

    // Filter and sort
    let filteredReviews = filterReviews(reviewsData.reviews);
    console.log('[renderReviews] Filtered reviews:', filteredReviews.length);

    filteredReviews = sortReviews(filteredReviews);

    // Pagination
    const startIndex = (currentPage - 1) * reviewsPerPage;
    const endIndex = startIndex + reviewsPerPage;
    const paginatedReviews = filteredReviews.slice(startIndex, endIndex);
    console.log('[renderReviews] Paginated reviews:', paginatedReviews.length);

    // Render
    if (paginatedReviews.length === 0) {
        console.log('[renderReviews] No reviews - displaying empty state');
        gridElement.innerHTML = generateEmptyState();
        return;
    }

    console.log('[renderReviews] 🎨 Rendering', paginatedReviews.length, 'review cards...');
    gridElement.innerHTML = paginatedReviews.map(review => generateReviewCard(review)).join('');
    console.log('[renderReviews] ✅ Render complete');
}

/**
 * Render dynamic filters with real counts
 */
function renderFilters(): void {
    if (!reviewsData || !staffData) return;
    
    console.log('[Filters] Rendering dynamic filters...');

    // 1. RATING FILTER
    const ratingFilterElement = document.getElementById('ratingFilterOptions');
    if (ratingFilterElement) {
        const ratingCounts = [5, 4, 3, 2, 1].map(rating => ({
            rating,
            count: reviewsData!.reviews.filter(r => r.rating === rating).length
        }));

        ratingFilterElement.innerHTML = ratingCounts.map(({ rating, count }) => {
            if (count === 0) return '';
            
            const stars = generateStarsHTML(rating);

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

    // 2. SERVICE FILTER
    const serviceFilterElement = document.getElementById('serviceFilterOptions');
    if (serviceFilterElement) {
        const serviceCounts: Record<string, number> = {};
        reviewsData.reviews.forEach(review => {
            if (review.serviceId) {
                serviceCounts[review.serviceId] = (serviceCounts[review.serviceId] || 0) + 1;
            }
        });

        const topServices = Object.entries(serviceCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([serviceId, count]) => ({ serviceId, count }));

        serviceFilterElement.innerHTML = topServices.map(({ serviceId, count }) => {
            const sampleReview = reviewsData!.reviews.find(r => r.serviceId === serviceId);
            const serviceName = sampleReview?.serviceName?.[currentLanguage] || serviceId;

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

    // 3. STAFF FILTER
    const staffFilterElement = document.getElementById('staffFilter');
    if (staffFilterElement && reviewsData && staffData) {
        const reviewsDataLocal = reviewsData; // Store in local const for TypeScript
        const staffWithReviews = staffData.filter(staff => 
            reviewsDataLocal.reviews.some(review => review.staffId === staff.id)
        ).map(staff => ({
            ...staff,
            count: reviewsDataLocal.reviews.filter(r => r.staffId === staff.id).length
        }));

        const allLabel = currentLanguage === 'vi' ? 'Tất cả chuyên gia' : 'All Experts';
        const options = [
            { value: 'all', label: allLabel, count: reviewsDataLocal.reviews.length },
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

    // 4. PHOTOS COUNT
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
function renderPagination(): void {
    if (!reviewsData) return;

    const filteredReviews = sortReviews(filterReviews(reviewsData.reviews));
    const totalPages = Math.ceil(filteredReviews.length / reviewsPerPage);

    const paginationElement = document.getElementById('reviewsPagination');
    if (!paginationElement || totalPages <= 1) {
        if (paginationElement) paginationElement.innerHTML = '';
        return;
    }

    const t = getTranslations();

    let paginationHTML = `
        <button class="pagination-btn" ${currentPage === 1 ? 'disabled' : ''} 
                onclick="if(window.changePage) window.changePage(${currentPage - 1})">
            <span class="material-symbols-outlined">chevron_left</span>
            <span>${t.prev}</span>
        </button>
        <div class="pagination-numbers">
    `;

    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            paginationHTML += `
                <button class="pagination-number ${i === currentPage ? 'active' : ''}" 
                        onclick="if(window.changePage) window.changePage(${i})">${i}</button>
            `;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            paginationHTML += `<span class="pagination-ellipsis">...</span>`;
        }
    }

    paginationHTML += `
        </div>
        <button class="pagination-btn" ${currentPage === totalPages ? 'disabled' : ''} 
                onclick="if(window.changePage) window.changePage(${currentPage + 1})">
            <span>${t.next}</span>
            <span class="material-symbols-outlined">chevron_right</span>
        </button>
    `;

    paginationElement.innerHTML = paginationHTML;
}

/**
 * Generate empty state
 */
function generateEmptyState(): string {
    const message = currentLanguage === 'vi' 
        ? 'Không tìm thấy đánh giá nào phù hợp với bộ lọc của bạn.' 
        : 'No reviews found matching your filters.';
    const resetText = currentLanguage === 'vi' ? 'Đặt lại bộ lọc' : 'Reset Filters';
    
    return `
        <div class="reviews-empty-state">
            <span class="material-symbols-outlined">rate_review</span>
            <p>${message}</p>
            <button class="btn-secondary" onclick="if(window.resetFilters) window.resetFilters()">${resetText}</button>
        </div>
    `;
}

/**
 * Show error state
 */
function showErrorState(): void {
    const gridElement = document.getElementById('reviewsGrid');
    if (gridElement) {
        const errorMessage = currentLanguage === 'vi' 
            ? 'Không thể tải đánh giá. Vui lòng thử lại sau.' 
            : 'Unable to load reviews. Please try again later.';
        
        gridElement.innerHTML = `
            <div class="reviews-error-state">
                <span class="material-symbols-outlined">error</span>
                <p>${errorMessage}</p>
            </div>
        `;
    }
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize review system
 */
async function initReviewSystem(): Promise<void> {
    try {
        console.log('[Review System] 🚀 Initializing...');
        
        // Check grid element
        const gridElement = document.getElementById('reviewsGrid');
        if (!gridElement) {
            console.error('[Review System] ❌ #reviewsGrid element not found');
            return;
        }
        console.log('[Review System] ✅ Grid element found');

        // Detect language
        currentLanguage = getCurrentLanguage();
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
        
        if (!reviewsData || !staffData) {
            throw new Error('Invalid data format');
        }
        
        console.log('[Review System] ✅ Data loaded:', reviewsData.reviews.length, 'reviews,', staffData.length, 'staff');

        // Wait for DOM readiness
        await new Promise(resolve => setTimeout(resolve, 100));

        // Initial render
        console.log('[Review System] 🎨 Rendering...');
        renderReviews();
        renderFilters();
        renderPagination();

        // Listen for language changes
        window.addEventListener('languageChanged', (e) => {
            const customEvent = e as CustomEvent<{ language: Language }>;
            currentLanguage = customEvent.detail.language;
            renderReviews();
            renderFilters();
        });

        console.log('[Review System] ✅ Initialized successfully');
    } catch (error) {
        console.error('[Review System] ❌ Error:', error);
        showErrorState();
    }
}

// ========================================
// GLOBAL FUNCTIONS
// ========================================

/**
 * Apply filter
 */
function applyFilter(filterType: keyof ReviewFilter, value: string | number | boolean): void {
    (currentFilter as any)[filterType] = value;
    currentPage = 1;
    renderReviews();
    renderPagination();
}

/**
 * Change page
 */
function changePage(page: number): void {
    currentPage = page;
    renderReviews();
    renderPagination();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Reset all filters
 */
function resetFilters(): void {
    currentFilter = {
        rating: 'all',
        service: 'all',
        staff: 'all',
        sort: 'newest',
        withPhotos: false
    };
    currentPage = 1;
    
    // Uncheck all checkboxes
    document.querySelectorAll<HTMLInputElement>('.reviews-filter input[type="checkbox"]').forEach(checkbox => {
        checkbox.checked = false;
    });
    
    // Reset staff dropdown
    const staffFilter = document.getElementById('staffFilter') as HTMLSelectElement;
    if (staffFilter) {
        staffFilter.value = 'all';
    }
    
    renderReviews();
    renderFilters();
    renderPagination();
    
    console.log('[Filters] Reset to default');
}

/**
 * Toggle helpful
 */
function toggleHelpful(button: HTMLElement, reviewId: string): void {
    button.classList.toggle('active');
    console.log('Toggled helpful for review:', reviewId);
}

/**
 * Toggle reply visibility
 */
function toggleReply(button: HTMLElement): void {
    const reviewCard = button.closest('.review-card');
    const reply = reviewCard?.querySelector<HTMLElement>('.ivy-reply');
    if (reply) {
        const isVisible = reply.style.display !== 'none';
        reply.style.display = isVisible ? 'none' : 'block';
        button.classList.toggle('active');
    }
}

/**
 * Open photo viewer
 */
function openPhotoViewer(photoUrl: string): void {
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
function openReviewDetail(reviewId: string): void {
    const review = reviewsData?.reviews.find(r => r.id === reviewId);
    if (!review) return;

    console.log('Open review detail:', reviewId, review);
    // Implementation for detail modal
}

// Export functions to window
window.initReviewSystem = initReviewSystem;
window.applyFilter = applyFilter;
window.changePage = changePage;
window.resetFilters = resetFilters;
window.toggleHelpful = toggleHelpful;
window.toggleReply = toggleReply;
window.openPhotoViewer = openPhotoViewer;
window.openReviewDetail = openReviewDetail;

// Export for module usage
export {
    initReviewSystem,
    applyFilter,
    changePage,
    resetFilters,
    toggleHelpful,
    toggleReply,
    openPhotoViewer,
    openReviewDetail
};

// Auto-init removed - will be called from reviews.html after components load
