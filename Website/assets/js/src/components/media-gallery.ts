/**
 * Media Gallery Component (TypeScript)
 * Tab switching, before/after slider, video modal, image lightbox
 * IVY Beauty & Spa
 * 
 * @version 2.0.0 (TypeScript)
 * @author IVY Beauty Spa
 */

import type { Language, LocalizedString } from '../../types/global.js';

// ========================================
// TYPES
// ========================================

interface GalleryItem {
  id: string;
  before: string;
  after: string;
  caption: LocalizedString;
  categoryId: string;
  timeline?: string;
  featured?: boolean;
}

interface GalleryData {
  gallery: GalleryItem[];
}

interface LightboxImage {
  src: string;
  alt: string;
  title: string;
}

interface GalleryElements {
  galleryTabs: NodeListOf<Element>;
  galleryContents: NodeListOf<Element>;
  baCategories: NodeListOf<Element>;
  baItems: NodeListOf<Element>;
  baSliders: NodeListOf<Element>;
  videoPlayBtns: NodeListOf<Element>;
  videoModal: HTMLElement | null;
  videoPlayer: HTMLIFrameElement | null;
  videoModalClose: HTMLElement | null;
  facilityViewBtns: NodeListOf<Element>;
  imageLightbox: HTMLElement | null;
  lightboxImage: HTMLImageElement | null;
  lightboxCaption: HTMLElement | null;
  lightboxClose: HTMLElement | null;
  lightboxPrev: HTMLElement | null;
  lightboxNext: HTMLElement | null;
}

// ========================================
// STATE
// ========================================

const elements: GalleryElements = {
  galleryTabs: document.querySelectorAll('.gallery-tab'),
  galleryContents: document.querySelectorAll('.gallery-content'),
  baCategories: document.querySelectorAll('.ba-category'),
  baItems: document.querySelectorAll('.ba-item'),
  baSliders: document.querySelectorAll('.ba-slider'),
  videoPlayBtns: document.querySelectorAll('.video-play-btn'),
  videoModal: null,
  videoPlayer: null,
  videoModalClose: null,
  facilityViewBtns: document.querySelectorAll('.facility-view-btn'),
  imageLightbox: null,
  lightboxImage: null,
  lightboxCaption: null,
  lightboxClose: null,
  lightboxPrev: null,
  lightboxNext: null
};

let currentLightboxImages: LightboxImage[] = [];
let currentLightboxIndex = 0;
let allGalleryData: GalleryItem[] = [];
let itemsToShow = 6;
let currentCategory = 'all';

// ========================================
// DATA LOADING
// ========================================

/**
 * Load before/after gallery data from JSON
 */
async function loadGalleryData(): Promise<void> {
  try {
    const baseUrl = window.BASE_URL || '';
    const response = await fetch(`${baseUrl}/assets/data/before-after-gallery.json`);
    
    if (!response.ok) {
      throw new Error(`Failed to load gallery data: ${response.status}`);
    }
    
    const data: GalleryData = await response.json();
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
function renderGalleryItems(): void {
  const grid = document.getElementById('baGalleryGrid');
  if (!grid) return;
  
  const lang: Language = (localStorage.getItem('language') as Language) || 'vi';
  
  // Filter by category
  let filteredItems = currentCategory === 'all' 
    ? allGalleryData 
    : allGalleryData.filter(item => item.categoryId === currentCategory);
  
  // Limit to itemsToShow count
  const itemsToRender = filteredItems.slice(0, itemsToShow);
  
  let html = '';
  
  itemsToRender.forEach((item, index) => {
    const caption = item.caption?.[lang] || item.caption?.vi || '';
    const category = item.categoryId || 'facial';
    
    html += `
      <div class="ba-item" data-category="${category}" data-index="${index}">
        <div class="ba-comparison">
          <div class="ba-image-wrapper">
            <img src="${item.before}" alt="Trước" class="ba-before" loading="lazy">
            <img src="${item.after}" alt="Sau" class="ba-after" loading="lazy">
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
  
  // Show/hide load more button
  const loadMoreBtn = document.getElementById('loadMoreGallery');
  if (loadMoreBtn) {
    loadMoreBtn.style.display = filteredItems.length > itemsToShow ? 'inline-flex' : 'none';
  }
  
  // Re-initialize sliders and items after rendering
  elements.baItems = document.querySelectorAll('.ba-item');
  elements.baSliders = document.querySelectorAll('.ba-slider');
  
  elements.baSliders.forEach((slider, index) => {
    initBeforeAfterSlider(slider as HTMLElement, index);
  });
  
  // Add click to expand
  elements.baItems.forEach((item, index) => {
    item.addEventListener('click', function(e: Event) {
      const target = e.target as HTMLElement;
      if (target.closest('.ba-slider')) return; // Don't trigger on slider drag
      
      const itemData = itemsToRender[index];
      if (itemData) {
        openBeforeAfterLightbox(itemData, lang);
      }
    });
  });
  
  console.log(`✅ Rendered ${itemsToRender.length} of ${filteredItems.length} gallery items`);
}

/**
 * Open before/after in lightbox
 */
function openBeforeAfterLightbox(item: GalleryItem, lang: Language): void {
  // Similar to detail-before-after.html lightbox
  // For now, use existing image lightbox
  const caption = item.caption?.[lang] || item.caption?.vi || '';
  
  // TODO: Implement proper before/after comparison lightbox
  // For now just show after image
  openImageLightbox(item.after, caption);
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize media gallery
 */
function initMediaGallery(): void {
  console.log('[Media Gallery] Initializing...');
  
  // Load gallery data first
  loadGalleryData();
  
  elements.galleryTabs = document.querySelectorAll('.gallery-tab');
  elements.galleryContents = document.querySelectorAll('.gallery-content');
  elements.baCategories = document.querySelectorAll('.ba-category');
  elements.videoPlayBtns = document.querySelectorAll('.video-play-btn');
  elements.videoModal = document.getElementById('videoModal');
  elements.videoPlayer = document.getElementById('videoPlayer') as HTMLIFrameElement | null;
  elements.facilityViewBtns = document.querySelectorAll('.facility-view-btn');
  elements.imageLightbox = document.getElementById('imageLightbox');
  elements.lightboxImage = document.getElementById('lightboxImage') as HTMLImageElement | null;
  elements.lightboxCaption = document.getElementById('lightboxCaption');
  
  if (elements.galleryTabs.length === 0) {
    console.warn('[Media Gallery] No gallery tabs found');
    return;
  }
  
  // Tab switching
  elements.galleryTabs.forEach(tab => {
    tab.addEventListener('click', function(this: Element) {
      const htmlElement = this as HTMLElement;
      const tabName = htmlElement.dataset['tab'];
      if (tabName) {
        switchTab(tabName);
      }
    });
  });
  
  // Before/After category filtering
  elements.baCategories.forEach(category => {
    category.addEventListener('click', function(this: Element) {
      const htmlElement = this as HTMLElement;
      const categoryName = htmlElement.dataset['category'];
      if (categoryName) {
        filterBeforeAfter(categoryName);
      }
    });
  });
  
  // Load More button
  const loadMoreBtn = document.getElementById('loadMoreGallery');
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
      itemsToShow += 6;
      renderGalleryItems();
    });
  }
  
  // Video play buttons
  elements.videoPlayBtns.forEach(btn => {
    btn.addEventListener('click', function(this: Element, e: Event) {
      e.preventDefault();
      const htmlElement = this as HTMLElement;
      const videoUrl = htmlElement.dataset['video'];
      if (videoUrl) {
        openVideoModal(videoUrl);
      }
    });
  });
  
  // Video modal close
  if (elements.videoModal) {
    elements.videoModalClose = elements.videoModal.querySelector('.video-modal-close');
    const backdrop = elements.videoModal.querySelector('.video-modal-backdrop');
    
    if (elements.videoModalClose) {
      elements.videoModalClose.addEventListener('click', closeVideoModal);
    }
    if (backdrop) {
      backdrop.addEventListener('click', closeVideoModal);
    }
  }
  
  // Facility images
  elements.facilityViewBtns.forEach(btn => {
    btn.addEventListener('click', function(this: Element, e: Event) {
      e.preventDefault();
      const facilityItem = (this as HTMLElement).closest('.facility-item');
      if (!facilityItem) return;
      
      const img = facilityItem.querySelector('img');
      const titleEl = facilityItem.querySelector('.facility-title');
      if (!img || !titleEl) return;
      
      const title = titleEl.textContent || '';
      
      // Gather all facility images for navigation
      const allImages = Array.from(document.querySelectorAll('.facility-item img')) as HTMLImageElement[];
      currentLightboxImages = allImages.map(img => {
        const item = img.closest('.facility-item');
        const titleElement = item?.querySelector('.facility-title');
        return {
          src: img.src,
          alt: img.alt,
          title: titleElement?.textContent || ''
        };
      });
      currentLightboxIndex = allImages.indexOf(img);
      
      openImageLightbox(img.src, title);
    });
  });
  
  // Lightbox controls
  if (elements.imageLightbox) {
    elements.lightboxClose = elements.imageLightbox.querySelector('.lightbox-close');
    elements.lightboxPrev = elements.imageLightbox.querySelector('.lightbox-prev');
    elements.lightboxNext = elements.imageLightbox.querySelector('.lightbox-next');
    const backdrop = elements.imageLightbox.querySelector('.lightbox-backdrop');
    
    if (elements.lightboxClose) {
      elements.lightboxClose.addEventListener('click', closeImageLightbox);
    }
    if (backdrop) {
      backdrop.addEventListener('click', closeImageLightbox);
    }
    if (elements.lightboxPrev) {
      elements.lightboxPrev.addEventListener('click', showPrevImage);
    }
    if (elements.lightboxNext) {
      elements.lightboxNext.addEventListener('click', showNextImage);
    }
  }
  
  // Keyboard navigation
  document.addEventListener('keydown', handleKeyboard);
  
  console.log('[Media Gallery] ✅ Initialized successfully');
}

// ========================================
// TAB & FILTER FUNCTIONS
// ========================================

/**
 * Switch gallery tab
 */
function switchTab(tabName: string): void {
  // Update tabs
  elements.galleryTabs.forEach(tab => {
    const htmlElement = tab as HTMLElement;
    if (htmlElement.dataset['tab'] === tabName) {
      tab.classList.add('gallery-tab-active');
    } else {
      tab.classList.remove('gallery-tab-active');
    }
  });
  
  // Update content
  elements.galleryContents.forEach(content => {
    const htmlElement = content as HTMLElement;
    if (htmlElement.dataset['content'] === tabName) {
      content.classList.add('gallery-content-active');
    } else {
      content.classList.remove('gallery-content-active');
    }
  });
}

/**
 * Filter before/after items by category
 */
function filterBeforeAfter(category: string): void {
  currentCategory = category;
  itemsToShow = 6; // Reset to initial count
  
  // Update category buttons
  elements.baCategories.forEach(btn => {
    const htmlElement = btn as HTMLElement;
    if (htmlElement.dataset['category'] === category) {
      btn.classList.add('ba-category-active');
    } else {
      btn.classList.remove('ba-category-active');
    }
  });
  
  // Re-render with new filter
  renderGalleryItems();
}

// ========================================
// BEFORE/AFTER SLIDER
// ========================================

/**
 * Initialize before/after slider
 */
function initBeforeAfterSlider(slider: HTMLElement, _index: number): void {
  const item = slider.closest('.ba-item') as HTMLElement | null;
  if (!item) return;
  
  const afterImage = item.querySelector('.ba-after') as HTMLElement | null;
  if (!afterImage) return;
  
  let isDragging = false;
  
  // Mouse events
  const startDrag = (e: MouseEvent | TouchEvent): void => {
    isDragging = true;
    e.preventDefault();
  };
  
  const drag = (e: MouseEvent | TouchEvent): void => {
    if (!isDragging) return;
    
    const wrapper = item.querySelector('.ba-image-wrapper');
    if (!wrapper) return;
    
    const rect = wrapper.getBoundingClientRect();
    const clientX = e.type.includes('mouse') 
      ? (e as MouseEvent).clientX 
      : (e as TouchEvent).touches[0]?.clientX || 0;
    
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    
    slider.style.left = percentage + '%';
    afterImage.style.clipPath = `inset(0 0 0 ${percentage}%)`;
  };
  
  const stopDrag = (): void => {
    isDragging = false;
  };
  
  // Attach event listeners
  slider.addEventListener('mousedown', startDrag as EventListener);
  document.addEventListener('mousemove', drag as EventListener);
  document.addEventListener('mouseup', stopDrag);
  
  // Touch events
  slider.addEventListener('touchstart', startDrag as EventListener);
  document.addEventListener('touchmove', drag as EventListener);
  document.addEventListener('touchend', stopDrag);
}

// ========================================
// VIDEO MODAL
// ========================================

/**
 * Open video modal
 */
function openVideoModal(videoUrl: string): void {
  if (!elements.videoModal || !elements.videoPlayer) return;
  
  // Add autoplay parameter
  const autoplayUrl = videoUrl + (videoUrl.includes('?') ? '&' : '?') + 'autoplay=1';
  elements.videoPlayer.src = autoplayUrl;
  
  elements.videoModal.classList.add('video-modal-active');
  document.body.style.overflow = 'hidden';
}

/**
 * Close video modal
 */
function closeVideoModal(): void {
  if (!elements.videoModal || !elements.videoPlayer) return;
  
  elements.videoModal.classList.remove('video-modal-active');
  elements.videoPlayer.src = '';
  document.body.style.overflow = '';
}

// ========================================
// IMAGE LIGHTBOX
// ========================================

/**
 * Open image lightbox
 */
function openImageLightbox(src: string, caption: string): void {
  if (!elements.imageLightbox || !elements.lightboxImage) return;
  
  elements.lightboxImage.src = src;
  if (elements.lightboxCaption) {
    elements.lightboxCaption.textContent = caption;
  }
  
  elements.imageLightbox.classList.add('image-lightbox-active');
  document.body.style.overflow = 'hidden';
}

/**
 * Close image lightbox
 */
function closeImageLightbox(): void {
  if (!elements.imageLightbox || !elements.lightboxImage) return;
  
  elements.imageLightbox.classList.remove('image-lightbox-active');
  elements.lightboxImage.src = '';
  document.body.style.overflow = '';
}

/**
 * Show previous image in lightbox
 */
function showPrevImage(): void {
  if (currentLightboxImages.length === 0 || !elements.lightboxImage) return;
  
  currentLightboxIndex--;
  if (currentLightboxIndex < 0) {
    currentLightboxIndex = currentLightboxImages.length - 1;
  }
  
  const image = currentLightboxImages[currentLightboxIndex];
  if (!image) return;
  
  elements.lightboxImage.src = image.src;
  if (elements.lightboxCaption) {
    elements.lightboxCaption.textContent = image.title;
  }
}

/**
 * Show next image in lightbox
 */
function showNextImage(): void {
  if (currentLightboxImages.length === 0 || !elements.lightboxImage) return;
  
  currentLightboxIndex++;
  if (currentLightboxIndex >= currentLightboxImages.length) {
    currentLightboxIndex = 0;
  }
  
  const image = currentLightboxImages[currentLightboxIndex];
  if (!image) return;
  
  elements.lightboxImage.src = image.src;
  if (elements.lightboxCaption) {
    elements.lightboxCaption.textContent = image.title;
  }
}

// ========================================
// KEYBOARD NAVIGATION
// ========================================

/**
 * Handle keyboard navigation
 */
function handleKeyboard(e: KeyboardEvent): void {
  // ESC key - close modals
  if (e.key === 'Escape') {
    if (elements.videoModal && elements.videoModal.classList.contains('video-modal-active')) {
      closeVideoModal();
    }
    if (elements.imageLightbox && elements.imageLightbox.classList.contains('image-lightbox-active')) {
      closeImageLightbox();
    }
  }
  
  // Arrow keys - navigate lightbox
  if (elements.imageLightbox && elements.imageLightbox.classList.contains('image-lightbox-active')) {
    if (e.key === 'ArrowLeft') {
      showPrevImage();
    } else if (e.key === 'ArrowRight') {
      showNextImage();
    }
  }
}

// ========================================
// AUTO-INITIALIZATION
// ========================================

/**
 * Initialize when DOM is ready
 */
function init(): void {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMediaGallery);
  } else {
    initMediaGallery();
  }
}

init();

// ========================================
// EXPORTS
// ========================================

export {
  initMediaGallery,
  loadGalleryData,
  switchTab,
  filterBeforeAfter,
  openVideoModal,
  closeVideoModal,
  openImageLightbox,
  closeImageLightbox
};
