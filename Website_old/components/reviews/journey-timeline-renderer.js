/**
 * Journey Timeline Renderer
 * Shared logic for rendering timeline phases with stacking animation
 * Used in: beauty-journey-detail.html (page), beauty-journey-detail-modal.html (modal)
 */

/**
 * Render Timeline with Phases
 * @param {Array} timeline - Array of phase objects
 * @param {String} journeyStatus - Journey status ('Completed', 'In Progress', etc.)
 */
function renderTimeline(timeline, journeyStatus) {
    const container = document.getElementById('journey-timeline');
    if (!container) {
        console.error('Timeline container not found');
        return;
    }

    console.log('🔄 Rendering timeline with', timeline.length, 'phases');
    container.innerHTML = '';
    const template = document.getElementById('timeline-phase-template');
    
    if (!template) {
        console.error('Timeline phase template not found');
        return;
    }

    timeline.forEach((phase, index) => {
        const clone = template.content.cloneNode(true);
        const phaseEl = clone.querySelector('.timeline-phase-wrapper');

        phaseEl.setAttribute('data-phase-number', phase.phase_number);
        phaseEl.style.setProperty('--phase-index', 10 + index);

        // Phase header
        phaseEl.querySelector('.phase-icon .material-icons').textContent = phase.phase_icon || 'spa';
        phaseEl.querySelector('.phase-number').textContent = `Phase ${index + 1}`;
        phaseEl.querySelector('.phase-title').textContent = phase.phase_title;
        
        const startDate = formatDate(phase.start_date);
        const endDate = formatDate(phase.end_date);
        phaseEl.querySelector('.phase-dates').textContent = `${startDate} - ${endDate}`;
        
        // Add service info if available
        const serviceInfo = phaseEl.querySelector('.phase-service-info');
        if (serviceInfo && phase.service_ids && phase.service_ids.length > 0) {
            serviceInfo.textContent = `${phase.service_ids.length} dịch vụ`;
        }
        
        // Add treatment count if available
        const treatmentCount = phaseEl.querySelector('.phase-treatment-count');
        if (treatmentCount && phase.treatment_count) {
            treatmentCount.textContent = `${phase.treatment_count} buổi điều trị`;
        }

        // Phase content
        phaseEl.querySelector('.phase-description').textContent = phase.description;
        phaseEl.querySelector('.goal-text').textContent = phase.goals;
        phaseEl.querySelector('.result-text').textContent = phase.results_achieved;

        // Photos with fallback and lightbox functionality
        const photosContainer = phaseEl.querySelector('.phase-photos');
        if (phase.photos && phase.photos.length > 0) {
            phase.photos.forEach((photoUrl, idx) => {
                const img = document.createElement('img');
                img.className = 'phase-photo';
                img.alt = `${phase.phase_title} - Ảnh ${idx + 1}`;
                img.loading = 'lazy';
                img.src = photoUrl;
                img.dataset.fallbackAttempted = 'false';
                img.dataset.photoIndex = idx;
                img.dataset.phasePhotos = JSON.stringify(phase.photos);
                
                // Lightbox click handler
                img.addEventListener('click', () => {
                    openLightbox(phase.photos, idx);
                });
                
                // Fallback for broken images
                img.onerror = function() {
                    if (this.dataset.fallbackAttempted === 'false') {
                        this.dataset.fallbackAttempted = 'true';
                        this.src = 'assets/images/placeholder-treatment.svg';
                    }
                };
                photosContainer.appendChild(img);
            });
        }

        // Reviews with mini cards
        const reviewsContainer = phaseEl.querySelector('.phase-reviews');
        reviewsContainer.setAttribute('data-empty-message', 'Chưa có đánh giá trong giai đoạn này');
        
        if (phase.review_ids && phase.review_ids.length > 0) {
            // Load and render actual reviews (placeholder for now)
            renderPhaseReviews(reviewsContainer, phase.review_ids);
        }

        // Testimonials with mini cards
        const testimonialsContainer = phaseEl.querySelector('.phase-testimonials');
        testimonialsContainer.setAttribute('data-empty-message', 'Chưa có câu chuyện trong giai đoạn này');
        
        if (phase.testimonial_ids && phase.testimonial_ids.length > 0) {
            // Load and render actual testimonials (placeholder for now)
            renderPhaseTestimonials(testimonialsContainer, phase.testimonial_ids);
        }

        // Expand/collapse handler
        const header = phaseEl.querySelector('.phase-card-header');
        header.addEventListener('click', () => togglePhase(phaseEl));

        container.appendChild(phaseEl);
    });

    console.log('✅ Timeline rendered successfully');
    
    // Calculate and set container height based on number of phases
    const baseTop = 100; // First phase top position
    const phaseGap = 140; // Gap between phases when collapsed
    const totalHeight = baseTop + (timeline.length * phaseGap) + 300; // Extra padding
    container.style.minHeight = `${totalHeight}px`;
    
    // Render progress bar
    renderProgressBar(timeline, journeyStatus);
    
    // Initial position calculation after render
    setTimeout(() => recalculatePhasePositions(), 100);
    
    // Initialize scroll-triggered auto-expand
    initScrollAutoExpand();
}

/**
 * Initialize scroll listener for auto-expanding phases
 */
function initScrollAutoExpand() {
    let isScrolling;
    let currentActivePhase = null; // Track currently active phase
    
    window.addEventListener('scroll', () => {
        // Clear timeout to debounce scroll events
        clearTimeout(isScrolling);
        
        isScrolling = setTimeout(() => {
            const phases = document.querySelectorAll('.timeline-phase-wrapper');
            const viewportMiddle = window.scrollY + (window.innerHeight / 2);
            let newActivePhase = null;
            
            // Find which phase is currently in view
            phases.forEach((phase) => {
                const phaseNumber = parseInt(phase.getAttribute('data-phase-number'));
                const phaseTop = phase.getBoundingClientRect().top + window.scrollY;
                const phaseHeight = phase.offsetHeight;
                const phaseMiddle = phaseTop + (phaseHeight / 2);
                
                // Check if phase is in viewport middle area (±300px tolerance)
                const isInView = Math.abs(viewportMiddle - phaseMiddle) < 300;
                
                if (isInView) {
                    newActivePhase = phase;
                }
            });
            
            // If we found a phase in view
            if (newActivePhase) {
                const newPhaseNumber = parseInt(newActivePhase.getAttribute('data-phase-number'));
                
                // If it's different from current active phase
                if (currentActivePhase !== newActivePhase) {
                    // Close all other phases except the new active one
                    phases.forEach((phase) => {
                        const phaseNumber = parseInt(phase.getAttribute('data-phase-number'));
                        
                        if (phase === newActivePhase) {
                            // Expand new active phase if not already expanded
                            if (!phase.classList.contains('expanded')) {
                                console.log(`📜 Auto-expanding Phase ${phaseNumber} on scroll`);
                                togglePhase(phase);
                            }
                        } else {
                            // Close other phases if they are expanded
                            if (phase.classList.contains('expanded')) {
                                console.log(`📦 Auto-collapsing Phase ${phaseNumber}`);
                                togglePhase(phase);
                            }
                        }
                    });
                    
                    currentActivePhase = newActivePhase;
                }
            }
        }, 150); // Debounce delay
    }, { passive: true });
    
    console.log('✅ Scroll auto-expand initialized');
}

/**
 * Render horizontal progress bar with phase dots
 * @param {Array} timeline - Array of phase objects
 * @param {String} journeyStatus - Journey status
 */
function renderProgressBar(timeline, journeyStatus) {
    const container = document.getElementById('progress-phases');
    if (!container) return;
    
    container.innerHTML = '';
    
    // Calculate completed phases
    const totalPhases = timeline.length;
    const completedPhases = journeyStatus === 'Completed' ? totalPhases : 
                           journeyStatus === 'In Progress' ? Math.floor(totalPhases * 0.6) : 0;
    
    timeline.forEach((phase, index) => {
        const dot = document.createElement('div');
        dot.className = 'progress-phase-dot';
        dot.setAttribute('data-phase-number', phase.phase_number);
        
        // Set state based on completion
        if (index < completedPhases) {
            dot.classList.add('completed');
        } else if (index === completedPhases) {
            dot.classList.add('active');
        }
        
        // Add phase label
        const label = document.createElement('span');
        label.className = 'phase-number';
        label.textContent = `Tháng ${phase.phase_number}`;
        dot.appendChild(label);
        
        // Click handler - scroll to phase and expand
        dot.addEventListener('click', () => {
            const phaseEl = document.querySelector(`.timeline-phase-wrapper[data-phase-number="${phase.phase_number}"]`);
            if (phaseEl) {
                // Calculate offset position (100px from top for header clearance)
                const offsetTop = phaseEl.getBoundingClientRect().top + window.scrollY - 100;
                window.scrollTo({ top: offsetTop, behavior: 'smooth' });
                
                // Wait for scroll animation to complete before expanding
                setTimeout(() => {
                    if (!phaseEl.classList.contains('expanded')) {
                        togglePhase(phaseEl);
                    }
                }, 600); // Slightly longer delay for smoother experience
            }
        });
        
        container.appendChild(dot);
    });
    
    // Update progress fill
    updateProgressBar(completedPhases, totalPhases);
}

/**
 * Update progress bar fill percentage
 * @param {Number} completedPhases - Number of completed phases
 * @param {Number} totalPhases - Total number of phases
 */
function updateProgressBar(completedPhases, totalPhases) {
    const progressFill = document.querySelector('.progress-fill');
    if (!progressFill) return;
    
    const percentage = (completedPhases / totalPhases) * 100;
    progressFill.style.width = `${percentage}%`;
}

/**
 * Toggle phase expand/collapse
 * @param {HTMLElement} phaseEl - Phase wrapper element
 */
function togglePhase(phaseEl) {
    const isExpanded = phaseEl.classList.contains('expanded');
    const content = phaseEl.querySelector('.phase-card-content');
    const phaseNumber = parseInt(phaseEl.getAttribute('data-phase-number'));
    const verticalDot = phaseEl.querySelector('.vertical-dot');

    console.log('🔄 Toggling phase', phaseNumber, '- Currently expanded:', isExpanded);

    if (isExpanded) {
        phaseEl.classList.remove('expanded');
        if (verticalDot) verticalDot.classList.remove('expanded');
    } else {
        phaseEl.classList.add('expanded');
        if (verticalDot) verticalDot.classList.add('expanded');
        
        // Update progress bar - mark this phase and all previous as completed
        const allDots = document.querySelectorAll('.progress-phase-dot');
        allDots.forEach((dot, index) => {
            const dotPhaseNum = parseInt(dot.getAttribute('data-phase-number'));
            
            if (dotPhaseNum <= phaseNumber) {
                if (!dot.classList.contains('completed')) {
                    dot.classList.remove('active');
                    dot.classList.add('completed');
                }
            } else if (dotPhaseNum === phaseNumber + 1) {
                dot.classList.add('active');
            }
        });
        
        // Update progress fill
        const totalPhases = allDots.length;
        updateProgressBar(phaseNumber, totalPhases);
    }
    
    // Use requestAnimationFrame for smooth, synchronized position updates
    requestAnimationFrame(() => {
        recalculatePhasePositions();
        
        // Recalculate again after transition for final accuracy
        setTimeout(() => recalculatePhasePositions(), 550);
    });
}

/**
 * Recalculate all phase positions to prevent overlap when expanding
 */
function recalculatePhasePositions() {
    const allPhases = document.querySelectorAll('.timeline-phase-wrapper');
    let cumulativeTop = 100; // Starting position
    
    allPhases.forEach((phase, index) => {
        // Set position
        phase.style.top = `${cumulativeTop}px`;
        
        // Calculate next position
        const header = phase.querySelector('.phase-card-header');
        const content = phase.querySelector('.phase-card-content');
        const contentInner = phase.querySelector('.phase-content-inner');
        const isExpanded = phase.classList.contains('expanded');
        
        // Get actual heights - use scrollHeight for accurate measurement
        const headerHeight = header ? header.offsetHeight : 100;
        let contentHeight = 0;
        
        if (isExpanded && contentInner) {
            // Use scrollHeight of inner content + padding
            contentHeight = contentInner.scrollHeight + 48; // 24px padding top + 24px bottom
        }
        
        // Add to cumulative (header + content + gap)
        const gap = isExpanded ? 48 : 32;
        cumulativeTop += headerHeight + contentHeight + gap;
    });
    
    // Update timeline container height to fit all content
    const timeline = document.querySelector('.journey-timeline');
    if (timeline && allPhases.length > 0) {
        timeline.style.minHeight = `${cumulativeTop + 100}px`;
    }
}

/**
 * Format date to DD/MM/YYYY
function recalculatePhasePositions() {
    const allPhases = document.querySelectorAll('.timeline-phase-wrapper');
    let cumulativeTop = 100; // Starting position
    
    allPhases.forEach((phase, index) => {
        // Set position
        phase.style.top = `${cumulativeTop}px`;
        
        // Calculate next position
        const header = phase.querySelector('.phase-card-header');
        const content = phase.querySelector('.phase-card-content');
        const contentInner = phase.querySelector('.phase-content-inner');
        const isExpanded = phase.classList.contains('expanded');
        
        // Get actual heights - use scrollHeight for accurate measurement
        const headerHeight = header ? header.offsetHeight : 100;
        let contentHeight = 0;
        
        if (isExpanded && contentInner) {
            // Use scrollHeight of inner content + padding
            contentHeight = contentInner.scrollHeight + 48; // 24px padding top + 24px bottom
        }
        
        // Add to cumulative (header + content + gap)
        const gap = isExpanded ? 48 : 32;
        cumulativeTop += headerHeight + contentHeight + gap;
    });
    
    // Update timeline container height to fit all content
    const timeline = document.querySelector('.journey-timeline');
    if (timeline && allPhases.length > 0) {
        timeline.style.minHeight = `${cumulativeTop + 100}px`;
    }
}

/**
 * Format date to DD/MM/YYYY
 * @param {String} dateString - ISO date string
 * @returns {String} Formatted date
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
}

/**
 * Load image with fallback (one-time to prevent infinity loop)
 * @param {HTMLImageElement} img - Image element
 * @param {String} url - Image URL
 * @param {String} alt - Alt text
 */
function loadImageWithFallback(img, url, alt) {
    img.src = url;
    img.alt = alt;
    img.dataset.fallbackAttempted = 'false';
    img.onerror = function() {
        if (this.dataset.fallbackAttempted === 'false') {
            this.dataset.fallbackAttempted = 'true';
            this.src = 'assets/images/placeholder-treatment.svg';
        }
    };
}

/**
 * Open lightbox for photo viewing
 * @param {Array} photos - Array of photo URLs
 * @param {Number} startIndex - Starting photo index
 */
function openLightbox(photos, startIndex = 0) {
    const lightbox = document.getElementById('photo-lightbox');
    const lightboxImg = document.getElementById('lightbox-image');
    const closeBtn = lightbox.querySelector('.lightbox-close');
    const prevBtn = lightbox.querySelector('.lightbox-nav.prev');
    const nextBtn = lightbox.querySelector('.lightbox-nav.next');
    
    let currentIndex = startIndex;
    
    function showPhoto(index) {
        currentIndex = index;
        lightboxImg.src = photos[index];
        
        // Hide/show nav buttons based on position
        prevBtn.style.display = index === 0 ? 'none' : 'block';
        nextBtn.style.display = index === photos.length - 1 ? 'none' : 'block';
    }
    
    function close() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    // Event listeners
    closeBtn.onclick = close;
    lightbox.onclick = (e) => {
        if (e.target === lightbox) close();
    };
    
    prevBtn.onclick = (e) => {
        e.stopPropagation();
        if (currentIndex > 0) showPhoto(currentIndex - 1);
    };
    
    nextBtn.onclick = (e) => {
        e.stopPropagation();
        if (currentIndex < photos.length - 1) showPhoto(currentIndex + 1);
    };
    
    // Keyboard navigation
    const handleKeyboard = (e) => {
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowLeft' && currentIndex > 0) showPhoto(currentIndex - 1);
        if (e.key === 'ArrowRight' && currentIndex < photos.length - 1) showPhoto(currentIndex + 1);
    };
    
    document.addEventListener('keydown', handleKeyboard);
    lightbox.addEventListener('close', () => {
        document.removeEventListener('keydown', handleKeyboard);
    });
    
    // Open lightbox
    showPhoto(startIndex);
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
}

/**
 * Render reviews for a phase
 * @param {HTMLElement} container - Reviews container
 * @param {Array} reviewIds - Array of review IDs
 */
async function renderPhaseReviews(container, reviewIds) {
    try {
        const response = await fetch('assets/data/reviews.json');
        const data = await response.json();
        
        const reviews = data.reviews.filter(r => reviewIds.includes(r.id));
        
        if (reviews.length === 0) return;
        
        reviews.forEach(review => {
            const card = document.createElement('div');
            card.className = 'review-mini-card';
            card.innerHTML = `
                <div class="review-header">
                    <img class="review-avatar" src="${review.reviewerAvatar}" alt="${review.reviewerName.vi}" onerror="this.src='assets/images/placeholder-avatar.svg'">
                    <div class="review-info">
                        <h5>${review.reviewerName.vi}</h5>
                        <div class="review-rating">
                            ${Array(review.rating).fill('<span class="material-icons">star</span>').join('')}
                        </div>
                    </div>
                </div>
                <p class="review-content">${review.content.vi}</p>
            `;
            container.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading reviews:', error);
    }
}

/**
 * Render testimonials for a phase
 * @param {HTMLElement} container - Testimonials container
 * @param {Array} testimonialIds - Array of testimonial IDs
 */
async function renderPhaseTestimonials(container, testimonialIds) {
    // Placeholder - will be implemented when testimonials data is available
    console.log('Testimonials feature ready for data:', testimonialIds);
}

// Export functions for use in other scripts
if (typeof window !== 'undefined') {
    window.renderTimeline = renderTimeline;
    window.renderProgressBar = renderProgressBar;
    window.updateProgressBar = updateProgressBar;
    window.togglePhase = togglePhase;
    window.recalculatePhasePositions = recalculatePhasePositions;
    window.initScrollAutoExpand = initScrollAutoExpand;
    window.formatDate = formatDate;
    window.loadImageWithFallback = loadImageWithFallback;
    window.openLightbox = openLightbox;
    window.renderPhaseReviews = renderPhaseReviews;
    window.renderPhaseTestimonials = renderPhaseTestimonials;
}
