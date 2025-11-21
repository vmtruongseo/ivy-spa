/**
 * Media Gallery Component
 * Tab switching, before/after slider, video modal, image lightbox
 */

(function() {
    'use strict';
    
    // DOM Elements
    let galleryTabs;
    let galleryContents;
    let baCategories;
    let baItems;
    let baSliders;
    let videoPlayBtns;
    let videoModal;
    let videoPlayer;
    let videoModalClose;
    let facilityViewBtns;
    let imageLightbox;
    let lightboxImage;
    let lightboxCaption;
    let lightboxClose;
    let lightboxPrev;
    let lightboxNext;
    
    // Lightbox state
    let currentLightboxImages = [];
    let currentLightboxIndex = 0;
    let allGalleryData = [];
    
    /**
     * Load before/after gallery data from JSON
     */
    async function loadGalleryData() {
        try {
            const response = await fetch('assets/data/before-after-gallery.json');
            const data = await response.json();
            allGalleryData = data.gallery;
            
            console.log(`✅ Loaded ${allGalleryData.length} gallery items`);
            renderGalleryItems();
        } catch (error) {
            console.error('❌ Error loading gallery data:', error);
        }
    }
    
    /**
     * Render gallery items into DOM
     */
    function renderGalleryItems() {
        const grid = document.getElementById('baGalleryGrid');
        if (!grid) return;
        
        const lang = localStorage.getItem('language') || 'vi';
        
        // Show only featured items on homepage (or first 8)
        const itemsToShow = allGalleryData.filter(item => item.featured) || allGalleryData.slice(0, 8);
        
        let html = '';
        
        itemsToShow.forEach((item, index) => {
            const caption = item.caption?.[lang] || item.caption?.vi || '';
            const category = item.categoryId || 'facial';
            
            html += `
                <div class="ba-item" data-category="${category}" data-index="${index}">
                    <div class="ba-comparison">
                        <div class="ba-image-wrapper">
                            <img src="${item.before}" alt="Trước" class="ba-before">
                            <img src="${item.after}" alt="Sau" class="ba-after">
                            <div class="ba-slider">
                                <div class="ba-slider-handle">
                                    <span class="material-icons">compare_arrows</span>
                                </div>
                            </div>
                        </div>
                        <div class="ba-labels">
                            <span class="ba-label ba-label-before">${lang === 'vi' ? 'Trước' : 'Before'}</span>
                            <span class="ba-label ba-label-after">${lang === 'vi' ? 'Sau' : 'After'}</span>
                        </div>
                    </div>
                    <div class="ba-info">
                        <p class="ba-description">${caption}</p>
                        ${item.timeline ? `
                            <div class="ba-meta">
                                <span class="ba-meta-item">
                                    <span class="material-icons">schedule</span>
                                    ${item.timeline}
                                </span>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
        });
        
        grid.innerHTML = html;
        
        // Re-initialize sliders and items after rendering
        baItems = document.querySelectorAll('.ba-item');
        baSliders = document.querySelectorAll('.ba-slider');
        
        baSliders.forEach((slider, index) => {
            initBeforeAfterSlider(slider, index);
        });
        
        // Add click to expand
        baItems.forEach((item, index) => {
            item.addEventListener('click', function(e) {
                if (e.target.closest('.ba-slider')) return; // Don't trigger on slider drag
                
                const itemData = itemsToShow[index];
                openBeforeAfterLightbox(itemData, lang);
            });
        });
        
        console.log(`✅ Rendered ${itemsToShow.length} gallery items`);
    }
    
    /**
     * Open before/after in lightbox
     */
    function openBeforeAfterLightbox(item, lang) {
        // Similar to detail-before-after.html lightbox
        // For now, use existing image lightbox
        const caption = item.caption?.[lang] || item.caption?.vi || '';
        
        // TODO: Implement proper before/after comparison lightbox
        // For now just show after image
        openImageLightbox(item.after, caption);
    }
    
    /**
     * Initialize media gallery
     */
    function initMediaGallery() {
        // Load gallery data first
        loadGalleryData();
        
        galleryTabs = document.querySelectorAll('.gallery-tab');
        galleryContents = document.querySelectorAll('.gallery-content');
        baCategories = document.querySelectorAll('.ba-category');
        videoPlayBtns = document.querySelectorAll('.video-play-btn');
        videoModal = document.getElementById('videoModal');
        videoPlayer = document.getElementById('videoPlayer');
        facilityViewBtns = document.querySelectorAll('.facility-view-btn');
        imageLightbox = document.getElementById('imageLightbox');
        lightboxImage = document.getElementById('lightboxImage');
        lightboxCaption = document.getElementById('lightboxCaption');
        
        if (!galleryTabs.length) return;
        
        // Tab switching
        galleryTabs.forEach(tab => {
            tab.addEventListener('click', function() {
                switchTab(this.dataset.tab);
            });
        });
        
        // Before/After category filtering
        baCategories.forEach(category => {
            category.addEventListener('click', function() {
                filterBeforeAfter(this.dataset.category);
            });
        });
        
        // Video play buttons
        videoPlayBtns.forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                openVideoModal(this.dataset.video);
            });
        });
        
        // Video modal close
        if (videoModal) {
            videoModalClose = videoModal.querySelector('.video-modal-close');
            const backdrop = videoModal.querySelector('.video-modal-backdrop');
            
            if (videoModalClose) {
                videoModalClose.addEventListener('click', closeVideoModal);
            }
            if (backdrop) {
                backdrop.addEventListener('click', closeVideoModal);
            }
        }
        
        // Facility images
        facilityViewBtns.forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const facilityItem = this.closest('.facility-item');
                const img = facilityItem.querySelector('img');
                const title = facilityItem.querySelector('.facility-title').textContent;
                
                // Gather all facility images for navigation
                const allImages = Array.from(document.querySelectorAll('.facility-item img'));
                currentLightboxImages = allImages.map(img => ({
                    src: img.src,
                    alt: img.alt,
                    title: img.closest('.facility-item').querySelector('.facility-title').textContent
                }));
                currentLightboxIndex = allImages.indexOf(img);
                
                openImageLightbox(img.src, title);
            });
        });
        
        // Lightbox controls
        if (imageLightbox) {
            lightboxClose = imageLightbox.querySelector('.lightbox-close');
            lightboxPrev = imageLightbox.querySelector('.lightbox-prev');
            lightboxNext = imageLightbox.querySelector('.lightbox-next');
            const backdrop = imageLightbox.querySelector('.lightbox-backdrop');
            
            if (lightboxClose) {
                lightboxClose.addEventListener('click', closeImageLightbox);
            }
            if (backdrop) {
                backdrop.addEventListener('click', closeImageLightbox);
            }
            if (lightboxPrev) {
                lightboxPrev.addEventListener('click', showPrevImage);
            }
            if (lightboxNext) {
                lightboxNext.addEventListener('click', showNextImage);
            }
        }
        
        // Keyboard navigation
        document.addEventListener('keydown', handleKeyboard);
    }
    
    /**
     * Switch gallery tab
     */
    function switchTab(tabName) {
        // Update tabs
        galleryTabs.forEach(tab => {
            if (tab.dataset.tab === tabName) {
                tab.classList.add('gallery-tab-active');
            } else {
                tab.classList.remove('gallery-tab-active');
            }
        });
        
        // Update content
        galleryContents.forEach(content => {
            if (content.dataset.content === tabName) {
                content.classList.add('gallery-content-active');
            } else {
                content.classList.remove('gallery-content-active');
            }
        });
    }
    
    /**
     * Filter before/after items by category
     */
    function filterBeforeAfter(category) {
        // Update category buttons
        baCategories.forEach(btn => {
            if (btn.dataset.category === category) {
                btn.classList.add('ba-category-active');
            } else {
                btn.classList.remove('ba-category-active');
            }
        });
        
        // Filter items
        baItems.forEach(item => {
            if (category === 'all' || item.dataset.category === category) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }
    
    /**
     * Initialize before/after slider
     */
    function initBeforeAfterSlider(slider, index) {
        const item = slider.closest('.ba-item');
        if (!item) return;
        
        const afterImage = item.querySelector('.ba-after');
        if (!afterImage) return;
        
        let isDragging = false;
        
        // Mouse events
        slider.addEventListener('mousedown', startDrag);
        document.addEventListener('mousemove', drag);
        document.addEventListener('mouseup', stopDrag);
        
        // Touch events
        slider.addEventListener('touchstart', startDrag);
        document.addEventListener('touchmove', drag);
        document.addEventListener('touchend', stopDrag);
        
        function startDrag(e) {
            isDragging = true;
            e.preventDefault();
        }
        
        function drag(e) {
            if (!isDragging) return;
            
            const wrapper = item.querySelector('.ba-image-wrapper');
            const rect = wrapper.getBoundingClientRect();
            const x = (e.type.includes('mouse') ? e.clientX : e.touches[0].clientX) - rect.left;
            const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
            
            slider.style.left = percentage + '%';
            afterImage.style.clipPath = `inset(0 0 0 ${percentage}%)`;
        }
        
        function stopDrag() {
            isDragging = false;
        }
    }
    
    /**
     * Open video modal
     */
    function openVideoModal(videoUrl) {
        if (!videoModal || !videoPlayer) return;
        
        // Add autoplay parameter
        const autoplayUrl = videoUrl + (videoUrl.includes('?') ? '&' : '?') + 'autoplay=1';
        videoPlayer.src = autoplayUrl;
        
        videoModal.classList.add('video-modal-active');
        document.body.style.overflow = 'hidden';
    }
    
    /**
     * Close video modal
     */
    function closeVideoModal() {
        if (!videoModal || !videoPlayer) return;
        
        videoModal.classList.remove('video-modal-active');
        videoPlayer.src = '';
        document.body.style.overflow = '';
    }
    
    /**
     * Open image lightbox
     */
    function openImageLightbox(src, caption) {
        if (!imageLightbox || !lightboxImage) return;
        
        lightboxImage.src = src;
        if (lightboxCaption) {
            lightboxCaption.textContent = caption;
        }
        
        imageLightbox.classList.add('image-lightbox-active');
        document.body.style.overflow = 'hidden';
    }
    
    /**
     * Close image lightbox
     */
    function closeImageLightbox() {
        if (!imageLightbox) return;
        
        imageLightbox.classList.remove('image-lightbox-active');
        lightboxImage.src = '';
        document.body.style.overflow = '';
    }
    
    /**
     * Show previous image in lightbox
     */
    function showPrevImage() {
        if (currentLightboxImages.length === 0) return;
        
        currentLightboxIndex--;
        if (currentLightboxIndex < 0) {
            currentLightboxIndex = currentLightboxImages.length - 1;
        }
        
        const image = currentLightboxImages[currentLightboxIndex];
        lightboxImage.src = image.src;
        if (lightboxCaption) {
            lightboxCaption.textContent = image.title;
        }
    }
    
    /**
     * Show next image in lightbox
     */
    function showNextImage() {
        if (currentLightboxImages.length === 0) return;
        
        currentLightboxIndex++;
        if (currentLightboxIndex >= currentLightboxImages.length) {
            currentLightboxIndex = 0;
        }
        
        const image = currentLightboxImages[currentLightboxIndex];
        lightboxImage.src = image.src;
        if (lightboxCaption) {
            lightboxCaption.textContent = image.title;
        }
    }
    
    /**
     * Handle keyboard navigation
     */
    function handleKeyboard(e) {
        // ESC key - close modals
        if (e.key === 'Escape') {
            if (videoModal && videoModal.classList.contains('video-modal-active')) {
                closeVideoModal();
            }
            if (imageLightbox && imageLightbox.classList.contains('image-lightbox-active')) {
                closeImageLightbox();
            }
        }
        
        // Arrow keys - navigate lightbox
        if (imageLightbox && imageLightbox.classList.contains('image-lightbox-active')) {
            if (e.key === 'ArrowLeft') {
                showPrevImage();
            } else if (e.key === 'ArrowRight') {
                showNextImage();
            }
        }
    }
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initMediaGallery);
    } else {
        initMediaGallery();
    }
    
})();
