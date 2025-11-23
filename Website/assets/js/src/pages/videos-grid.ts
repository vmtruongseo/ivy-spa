/**
 * Videos Grid Renderer
 * Handles video listing, filtering, and modal interaction
 * 
 * @module pages/videos-grid
 * @version 1.0.0 (TypeScript)
 */

import type { Language } from '../../types/global.js';

// ========================================
// TYPE DEFINITIONS
// ========================================

interface Video {
    id: string;
    title: { vi: string; en: string };
    category: string;
    thumbnail: string;
    duration: string;
    views: string;
    publishedDate: string;
    videoUrl: string;
}

interface VideoCategory {
    id: string;
    name: { vi: string; en: string };
    icon: string;
    color: string;
}

interface VideoData {
    videos: Video[];
    categories: VideoCategory[];
}

declare global {
    interface Window {
        initVideosGrid?: () => void;
        filterVideosByCategory?: (categoryId: string) => void;
        openVideoModal?: (videoId: string) => void;
    }
}

// ========================================
// STATE
// ========================================

let videoData: VideoData | null = null;
let currentCategory: string = 'all';
let currentLang: Language = 'vi';

// ========================================
// UTILITY FUNCTIONS
// ========================================

function getCurrentLanguage(): Language {
    if (window.i18n && typeof window.i18n.getLanguage === 'function') {
        return window.i18n.getLanguage() as Language;
    }
    const stored = localStorage.getItem('language');
    return (stored === 'en' ? 'en' : 'vi') as Language;
}

function getRelativeTime(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (currentLang === 'vi') {
        if (diffDays < 7) return `${diffDays} ngày trước`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} tuần trước`;
        if (diffDays < 365) return `${Math.floor(diffDays / 30)} tháng trước`;
        return `${Math.floor(diffDays / 365)} năm trước`;
    } else {
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
        if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
        return `${Math.floor(diffDays / 365)} years ago`;
    }
}

// ========================================
// CORE FUNCTIONS
// ========================================

async function loadVideoData(): Promise<void> {
    try {
        const response = await fetch('assets/data/videos.json');
        if (!response.ok) throw new Error('Failed to load video data');
        videoData = await response.json();
        renderCategories();
        renderVideos();
    } catch (error) {
        console.error('Error loading video data:', error);
    }
}

function renderCategories(): void {
    if (!videoData) return;
    
    const container = document.getElementById('videosCategoriesList');
    if (!container) return;
    
    const allLabel = currentLang === 'vi' ? 'Tất Cả' : 'All';
    
    let html = `
        <button 
            class="category-pill ${currentCategory === 'all' ? 'active' : ''}"
            onclick="filterVideosByCategory('all')"
        >
            ${allLabel}
        </button>
    `;
    
    videoData.categories.forEach(cat => {
        const isActive = currentCategory === cat.id;
        html += `
            <button 
                class="category-pill ${isActive ? 'active' : ''}"
                onclick="filterVideosByCategory('${cat.id}')"
            >
                ${cat.name[currentLang]}
            </button>
        `;
    });
    
    container.innerHTML = html;
}

function renderVideos(): void {
    if (!videoData) return;
    
    const container = document.querySelector('.videos-grid');
    if (!container) return;
    
    const filteredVideos = currentCategory === 'all' 
        ? videoData.videos 
        : videoData.videos.filter(v => v.category === currentCategory);
        
    if (filteredVideos.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-12">
                <p class="text-gray-500 font-futura">
                    ${currentLang === 'vi' ? 'Không tìm thấy video nào.' : 'No videos found.'}
                </p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filteredVideos.map(video => {
        const category = videoData?.categories.find(c => c.id === video.category);
        const categoryName = category ? category.name[currentLang] : '';
        
        return `
            <article class="video-card" data-category="${video.category}">
                <div class="video-thumbnail" onclick="openVideoModal('${video.id}')">
                    <img 
                        src="${video.thumbnail}" 
                        alt="${video.title[currentLang]}" 
                        class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        loading="lazy"
                    >
                    <div class="play-overlay">
                        <span class="material-symbols-outlined text-5xl text-white">play_circle</span>
                    </div>
                    <div class="video-duration">${video.duration}</div>
                </div>
                <div class="video-content">
                    <span class="video-category text-spa-primary text-xs font-bold uppercase tracking-wider mb-2 block">
                        ${categoryName}
                    </span>
                    <h3 class="video-title font-playfair text-lg font-bold mb-3 line-clamp-2 group-hover:text-spa-primary transition-colors">
                        <a href="#" onclick="openVideoModal('${video.id}'); return false;">
                            ${video.title[currentLang]}
                        </a>
                    </h3>
                    <div class="video-meta flex items-center gap-4 text-gray-500 text-xs font-medium">
                        <span class="meta-item flex items-center gap-1">
                            <span class="material-symbols-outlined text-sm">visibility</span>
                            <span>${video.views}</span>
                        </span>
                        <span class="meta-item flex items-center gap-1">
                            <span class="material-symbols-outlined text-sm">schedule</span>
                            <span>${getRelativeTime(video.publishedDate)}</span>
                        </span>
                    </div>
                </div>
            </article>
        `;
    }).join('');
}

// ========================================
// EXPORTED FUNCTIONS
// ========================================

window.filterVideosByCategory = (categoryId: string) => {
    currentCategory = categoryId;
    renderCategories();
    renderVideos();
};

window.openVideoModal = (videoId: string) => {
    if (!videoData) return;
    const video = videoData.videos.find(v => v.id === videoId);
    if (!video) return;
    
    // Dispatch event for modal to handle
    const event = new CustomEvent('openVideoPlayer', { detail: { video } });
    window.dispatchEvent(event);
};

window.initVideosGrid = () => {
    currentLang = getCurrentLanguage();
    loadVideoData();
    
    // Listen for language changes
    window.addEventListener('languagechange', () => {
        currentLang = getCurrentLanguage();
        renderCategories();
        renderVideos();
    });
};

// Auto-init
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (window.initVideosGrid) window.initVideosGrid();
    });
} else {
    if (window.initVideosGrid) window.initVideosGrid();
}

export {};
