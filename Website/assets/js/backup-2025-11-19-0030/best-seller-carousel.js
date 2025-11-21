(function() {
    'use strict';
    
    let currentSlide = 0;
    let bestSellerServices = [];
    let slidesPerView = 3;
    let autoplayInterval = null;
    const autoplayDelay = 5000; // 5 seconds
    let i18nReady = false;
    
    // Check if i18n is ready
    function checkI18nReady() {
        return window.i18n && window.i18n.t && typeof window.i18n.getLanguage === 'function';
    }
    
    // Get current language
    function getCurrentLanguage() {
        return window.i18n ? window.i18n.getLanguage() : 'vi';
    }
    
    // Get translation with fallback
    function t(key) {
        // Try to get from i18n first
        if (window.i18n && window.i18n.t && typeof window.i18n.t === 'function') {
            const translation = window.i18n.t(key);
            // Check if translation was found (not returning the key itself)
            if (translation && translation !== key) {
                return translation;
            }
        }
        
        // Fallback translations if i18n not ready or key not found
        const fallbacks = {
            'bestSeller.badge': 'Dịch Vụ Nổi Bật',
            'bestSeller.title': 'Best Seller Services',
            'bestSeller.subtitle': 'Những dịch vụ được yêu thích nhất',
            'bestSeller.ribbon': 'Best Seller',
            'bestSeller.viewDetails': 'Chi Tiết',
            'bestSeller.bookNow': 'Đặt Lịch'
        };
        
        const fallback = fallbacks[key];
        if (!fallback) {
            console.warn(`[Best Seller Carousel] Translation not found: ${key}`);
        }
        return fallback || key;
    }
    
    // Initialize carousel
    async function initBestSellerCarousel() {
        console.log('[Best Seller Carousel] Initializing...');
        
        try {
            const baseUrl = window.BASE_URL || '';
            const response = await fetch(`${baseUrl}/assets/data/services.json`);
            
            if (!response.ok) {
                throw new Error(`Failed to load services: ${response.status}`);
            }
            
            const data = await response.json();
            const { categories = [], services = [] } = data;
            
            // Filter best seller services (you can add isBestSeller flag to services.json)
            // For now, we'll take the first 6 services with images or high prices
            bestSellerServices = services
                .filter(service => service.image || service.price >= 200)
                .slice(0, 8);
            
            console.log('[Best Seller Carousel] Found', bestSellerServices.length, 'best seller services');
            
            if (bestSellerServices.length === 0) {
                console.warn('[Best Seller Carousel] No best seller services found');
                return;
            }
            
            // Store categories for lookup
            window._carouselCategories = categories;
            
            // Wait for i18n before initial render
            if (!checkI18nReady()) {
                console.log('[Best Seller Carousel] Waiting for i18n to be ready...');
                
                // Listen for i18nReady event
                const onI18nReady = () => {
                    console.log('[Best Seller Carousel] i18n is now ready, rendering with translations...');
                    i18nReady = true;
                    renderCarousel();
                    updateHeaderText();
                    document.removeEventListener('i18nReady', onI18nReady);
                };
                
                document.addEventListener('i18nReady', onI18nReady);
                
                // Fallback 1: Check multiple times with increasing delays
                let retryCount = 0;
                const maxRetries = 5;
                const retryDelays = [300, 500, 800, 1200, 2000];
                
                const retryI18nCheck = () => {
                    if (!i18nReady && checkI18nReady()) {
                        console.log(`[Best Seller Carousel] i18n ready detected via retry ${retryCount + 1}, re-rendering...`);
                        i18nReady = true;
                        renderCarousel();
                        updateHeaderText();
                        return;
                    }
                    
                    retryCount++;
                    if (retryCount < maxRetries) {
                        setTimeout(retryI18nCheck, retryDelays[retryCount]);
                    } else {
                        console.warn('[Best Seller Carousel] i18n not ready after max retries, using fallback');
                    }
                };
                
                setTimeout(retryI18nCheck, retryDelays[0]);
                
                // Initial render with fallback
                renderCarousel();
            } else {
                // i18n already ready
                console.log('[Best Seller Carousel] i18n already ready at init');
                i18nReady = true;
                renderCarousel();
            }
            
            updateCarouselControls();
            
            // Handle window resize
            window.addEventListener('resize', handleResize);
            
            // Start autoplay
            startAutoplay();
            
            // Subscribe to language changes
            if (window.i18n) {
                window.i18n.subscribe(() => {
                    console.log('[Best Seller Carousel] Language changed, waiting before re-rendering...');
                    // Wait a bit for translations to be loaded
                    setTimeout(() => {
                        console.log('[Best Seller Carousel] Re-rendering with new language...');
                        renderCarousel();
                        updateHeaderText();
                    }, 100);
                });
            }
            
            console.log('[Best Seller Carousel] ✅ Initialized successfully');
            
        } catch (error) {
            console.error('[Best Seller Carousel] Error loading services:', error);
        }
    }
    
    // Update header text with i18n
    function updateHeaderText() {
        const badge = document.querySelector('.best-seller-badge span:last-child');
        const title = document.querySelector('.best-seller-section h2');
        const subtitle = document.querySelector('.best-seller-subtitle');
        
        if (badge) badge.textContent = t('bestSeller.badge');
        if (title) title.textContent = t('bestSeller.title');
        if (subtitle) subtitle.textContent = t('bestSeller.subtitle');
    }
    
    // Calculate slides per view based on window width
    function calculateSlidesPerView() {
        const width = window.innerWidth;
        if (width < 768) return 1;
        if (width < 1024) return 2;
        return 3;
    }
    
    // Handle window resize
    function handleResize() {
        const newSlidesPerView = calculateSlidesPerView();
        if (newSlidesPerView !== slidesPerView) {
            slidesPerView = newSlidesPerView;
            currentSlide = Math.min(currentSlide, getMaxSlide());
            updateCarouselPosition();
            updateCarouselControls();
        }
    }
    
    // Get maximum slide index
    function getMaxSlide() {
        return Math.max(0, bestSellerServices.length - slidesPerView);
    }
    
    // Render carousel
    function renderCarousel() {
        const track = document.getElementById('bestSellerCarouselTrack');
        if (!track) return;
        
        const lang = getCurrentLanguage();
        const baseUrl = window.BASE_URL || '';
        
        track.innerHTML = bestSellerServices.map((service, index) => {
            const serviceName = service.name?.[lang] || service.name?.vi || 'Service';
            const description = service.description?.[lang] || service.description?.vi || '';
            const category = getCategoryById(service.categoryId);
            const categoryName = category?.name?.[lang] || category?.name?.vi || 'Services';
            const categoryIcon = category?.icon || 'spa';
            const imageUrl = service.image || getDefaultServiceImage(service.categoryId);
            
            return `
                <div class="carousel-slide">
                    <div class="best-seller-card" data-card-index="${index}">
                        <div class="card-image-wrapper">
                            <img src="${imageUrl}" 
                                 alt="${serviceName}"
                                 loading="lazy"
                                 onerror="handleCarouselImageError(this, '${categoryIcon}')">
                            <div class="best-seller-ribbon">
                                <span class="material-icons">star</span>
                                <span>${t('bestSeller.ribbon')}</span>
                            </div>
                        </div>
                        
                        <!-- Single content card with all info -->
                        <div class="card-content">
                            <div class="card-category">
                                <span class="material-icons">${categoryIcon}</span>
                                <span>${categoryName}</span>
                            </div>
                            
                            <h3 class="card-title">${serviceName}</h3>
                            
                            <p class="card-description">${description}</p>
                            
                            <div class="card-meta">
                                ${service.duration ? `
                                    <div class="card-duration">
                                        <span class="material-icons">schedule</span>
                                        <span>${formatDuration(service.duration)}</span>
                                    </div>
                                ` : '<div></div>'}
                                
                                <div class="card-price">${formatPrice(service.price, service.isFree)}</div>
                            </div>
                            
                            <div class="card-footer">
                                <a href="${baseUrl}/service-detail.html?id=${service.id}" class="btn btn-secondary">
                                    <span class="material-icons">info</span>
                                    <span>${t('bestSeller.viewDetails')}</span>
                                </a>
                                <button class="btn btn-primary" onclick="event.stopPropagation(); if (window.openBookingModalWithService) { window.openBookingModalWithService('${service.id}'); } else { console.error('Booking modal not available'); }">
                                    <span class="material-icons">calendar_month</span>
                                    <span>${t('bestSeller.bookNow')}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        // Render dots
        renderDots();
        
        // Add touch event listeners for mobile
        addCardTouchListeners();
    }
    
    // Get category by ID
    function getCategoryById(categoryId) {
        if (!window._carouselCategories) return null;
        return window._carouselCategories.find(cat => cat.id === categoryId);
    }
    
    // Get default service image based on category
    function getDefaultServiceImage(categoryId) {
        const imageMap = {
            'facial': 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&h=600&fit=crop',
            'medical-treatment': 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=800&h=600&fit=crop',
            'anti-aging': 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=800&h=600&fit=crop',
            'pmu': 'https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=800&h=600&fit=crop',
            'lashes': 'https://images.unsplash.com/photo-1583001224736-5e4043b210c9?w=800&h=600&fit=crop',
            'massage': 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&h=600&fit=crop'
        };
        return imageMap[categoryId] || 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&h=600&fit=crop';
    }
    
    // Format price
    function formatPrice(price, isFree) {
        const lang = getCurrentLanguage();
        if (isFree) return lang === 'vi' ? 'Miễn Phí' : 'Free';
        if (!price || price === 0) return lang === 'vi' ? 'Liên hệ' : 'Contact';
        return `$${price}`;
    }
    
    // Format duration
    function formatDuration(minutes) {
        const lang = getCurrentLanguage();
        const unit = lang === 'vi' ? 'phút' : 'mins';
        return `${minutes} ${unit}`;
    }
    
    // Render dots
    function renderDots() {
        const dotsContainer = document.getElementById('carouselDots');
        if (!dotsContainer) return;
        
        const maxSlide = getMaxSlide();
        const dotsHtml = Array.from({ length: maxSlide + 1 }, (_, i) => `
            <div class="carousel-dot ${i === currentSlide ? 'active' : ''}" 
                 onclick="goToSlide(${i})"></div>
        `).join('');
        
        dotsContainer.innerHTML = dotsHtml;
    }
    
    // Navigate carousel
    function navigateCarousel(direction) {
        stopAutoplay();
        console.log('[Carousel] Manual navigation - autoplay paused temporarily');
        
        const maxSlide = getMaxSlide();
        currentSlide = Math.max(0, Math.min(currentSlide + direction, maxSlide));
        
        updateCarouselPosition();
        updateCarouselControls();
        
        // Resume autoplay after 3 seconds
        setTimeout(() => {
            startAutoplay();
            console.log('[Carousel] Autoplay resumed after manual navigation');
        }, 3000);
    }
    
    // Go to specific slide
    function goToSlide(index) {
        stopAutoplay();
        console.log('[Carousel] Dot clicked - autoplay paused temporarily');
        
        currentSlide = index;
        updateCarouselPosition();
        updateCarouselControls();
        
        // Resume autoplay after 3 seconds
        setTimeout(() => {
            startAutoplay();
            console.log('[Carousel] Autoplay resumed after dot click');
        }, 3000);
    }
    
    // Update carousel position
    function updateCarouselPosition() {
        const track = document.getElementById('bestSellerCarouselTrack');
        if (!track) return;
        
        slidesPerView = calculateSlidesPerView();
        const slideWidth = 100 / slidesPerView;
        const offset = -(currentSlide * slideWidth);
        
        track.style.transform = `translateX(${offset}%)`;
    }
    
    // Update carousel controls
    function updateCarouselControls() {
        const prevBtn = document.getElementById('carouselPrevBtn');
        const nextBtn = document.getElementById('carouselNextBtn');
        const maxSlide = getMaxSlide();
        
        if (prevBtn) {
            prevBtn.disabled = currentSlide === 0;
        }
        
        if (nextBtn) {
            nextBtn.disabled = currentSlide >= maxSlide;
        }
        
        // Update dots
        const dots = document.querySelectorAll('.carousel-dot');
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === currentSlide);
        });
    }
    
    // Start autoplay
    function startAutoplay() {
        stopAutoplay();
        autoplayInterval = setInterval(() => {
            const maxSlide = getMaxSlide();
            if (currentSlide >= maxSlide) {
                currentSlide = 0;
            } else {
                currentSlide++;
            }
            updateCarouselPosition();
            updateCarouselControls();
        }, autoplayDelay);
    }
    
    // Stop autoplay
    function stopAutoplay() {
        if (autoplayInterval) {
            clearInterval(autoplayInterval);
            autoplayInterval = null;
        }
    }
    
    // Handle image error
    window.handleCarouselImageError = function(img, icon) {
        const container = img.parentElement;
        container.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; background: linear-gradient(135deg, rgba(10, 186, 181, 0.08) 0%, rgba(191, 152, 80, 0.08) 100%);">
                <span class="material-icons" style="font-size: 80px; color: var(--color-primary, #0ABAB5); opacity: 0.4;">${icon || 'spa'}</span>
            </div>
            <div class="best-seller-ribbon">
                <span class="material-icons">star</span>
                <span>${t('bestSeller.ribbon')}</span>
            </div>
        `;
    };
    
    // Add touch event listeners for mobile card toggle
    function addCardTouchListeners() {
        const cards = document.querySelectorAll('.best-seller-card');
        const carouselContainer = document.querySelector('.carousel-wrapper');
        
        // Pause autoplay when hovering over carousel
        if (carouselContainer) {
            carouselContainer.addEventListener('mouseenter', function() {
                stopAutoplay();
                console.log('[Carousel] Autoplay paused - user hovering');
            });
            
            carouselContainer.addEventListener('mouseleave', function() {
                startAutoplay();
                console.log('[Carousel] Autoplay resumed');
            });
        }
        
        cards.forEach(card => {
            // For mobile/touch devices
            card.addEventListener('click', function(e) {
                // Don't toggle if clicking on buttons or links
                if (e.target.closest('.btn') || e.target.closest('a')) {
                    return;
                }
                
                // Only on mobile (touch devices)
                if (window.innerWidth <= 768 || 'ontouchstart' in window) {
                    e.preventDefault();
                    
                    // Pause autoplay when interacting with card
                    stopAutoplay();
                    
                    // Close other cards
                    cards.forEach(otherCard => {
                        if (otherCard !== card) {
                            otherCard.classList.remove('show-description');
                        }
                    });
                    
                    // Toggle current card
                    card.classList.toggle('show-description');
                    
                    // Resume autoplay after 3 seconds
                    setTimeout(() => {
                        startAutoplay();
                    }, 3000);
                }
            });
            
            // For desktop - use mouseenter/mouseleave for smoother experience
            if (window.innerWidth > 768) {
                card.addEventListener('mouseenter', function() {
                    this.classList.add('show-description');
                    stopAutoplay(); // Pause when hovering over card
                });
                
                card.addEventListener('mouseleave', function() {
                    this.classList.remove('show-description');
                    startAutoplay(); // Resume when leaving card
                });
            }
        });
    }
    
    // Close all descriptions when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.best-seller-card')) {
            document.querySelectorAll('.best-seller-card').forEach(card => {
                card.classList.remove('show-description');
            });
        }
    });
    
    // Open booking modal with service
    window.openBookingWithService = function(serviceId) {
        console.log('[Carousel] Opening booking with service:', serviceId);
        if (typeof window.openBookingModalWithService === 'function') {
            window.openBookingModalWithService(serviceId);
        } else {
            console.error('[Carousel] openBookingModalWithService not found');
            // Fallback - just open modal
            if (typeof window.openBookingModal === 'function') {
                window.openBookingModal();
            }
        }
    };
    
    // Export navigate functions
    window.navigateCarousel = navigateCarousel;
    window.goToSlide = goToSlide;
    
    // Initialize when DOM is ready AND i18n is available
    async function init() {
        console.log('[Best Seller Carousel] Script loaded, checking initialization conditions...');
        
        // Wait for DOM
        if (document.readyState === 'loading') {
            await new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve));
        }
        console.log('[Best Seller Carousel] DOM ready');
        
        // If i18n not ready yet, wait for it
        if (!checkI18nReady()) {
            console.log('[Best Seller Carousel] Waiting for i18n to be available...');
            await new Promise((resolve) => {
                let attempts = 0;
                const maxAttempts = 100; // 5 seconds total
                
                const checkInterval = setInterval(() => {
                    attempts++;
                    if (checkI18nReady()) {
                        console.log('[Best Seller Carousel] i18n now available after', attempts * 50, 'ms');
                        clearInterval(checkInterval);
                        resolve();
                    } else if (attempts >= maxAttempts) {
                        console.warn('[Best Seller Carousel] i18n not available after 5s, continuing anyway');
                        clearInterval(checkInterval);
                        resolve();
                    }
                }, 50);
            });
        } else {
            console.log('[Best Seller Carousel] i18n already available');
        }
        
        // Now initialize
        initBestSellerCarousel();
    }
    
    init();
    
    // Stop autoplay when page is hidden
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            stopAutoplay();
        } else {
            startAutoplay();
        }
    });
})();
