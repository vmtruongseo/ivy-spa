/**
 * Aftercare Renderer
 * Loads and displays post-treatment care instructions from aftercare.json
 * 
 * @module pages/aftercare-renderer
 * @version 2.0.0 (TypeScript)
 */

import type { Language } from '../../types/global.js';

// ========================================
// TYPE DEFINITIONS
// ========================================

/**
 * Timeline instruction
 */
interface TimelineInstruction {
    timeline: string;
    dos: string[];
    donts: string[];
}

/**
 * Follow-up information
 */
interface FollowUpInfo {
    schedule: string;
    note?: string;
    phone: string;
}

/**
 * Aftercare content
 */
interface AftercareContent {
    instructions: TimelineInstruction[];
    generalTips?: string[];
    warningSigns?: string[];
    followUp?: FollowUpInfo;
}

/**
 * Aftercare instructions by language
 */
interface AftercareInstructions {
    vi: AftercareContent;
    en: AftercareContent;
}

/**
 * Aftercare data structure
 */
interface AftercareData {
    aftercareInstructions: Record<string, AftercareInstructions>;
}

/**
 * Translation strings
 */
interface AftercareTranslations {
    title: string;
    subtitle: string;
    dos: string;
    donts: string;
    generalTips: string;
    warningSigns: string;
    warningNote: string;
    followupTitle: string;
    bookFollowup: string;
    callNow: string;
}

// ========================================
// STATE
// ========================================

let aftercareData: AftercareData | null = null;
let currentLanguage: Language = 'vi';
let dataLoaded = false;

// ========================================
// DATA LOADING
// ========================================

/**
 * Load aftercare data from JSON file
 */
async function loadAftercareData(): Promise<AftercareData | null> {
    if (aftercareData) return aftercareData; // Return cached data
    
    try {
        const response = await fetch('/assets/data/aftercare.json');
        if (!response.ok) throw new Error('Failed to load aftercare data');
        aftercareData = await response.json();
        dataLoaded = true;
        return aftercareData;
    } catch (error) {
        console.error('Error loading aftercare data:', error);
        dataLoaded = false;
        return null;
    }
}

/**
 * Get aftercare instructions for specific service
 */
function getAftercareForService(serviceId: string): AftercareInstructions | null {
    if (!aftercareData || !aftercareData.aftercareInstructions) return null;
    
    // Service IDs are case-insensitive and normalized
    const normalizedServiceId = serviceId.toLowerCase().trim();
    return aftercareData.aftercareInstructions[normalizedServiceId] || null;
}

// ========================================
// TRANSLATION HELPERS
// ========================================

/**
 * Get translation strings
 */
function getTranslations(): AftercareTranslations {
    // Use i18n if available, otherwise fallback to inline translations
    if (window.i18n && typeof window.i18n.t === 'function') {
        return {
            title: window.i18n.t('aftercare.title'),
            subtitle: window.i18n.t('aftercare.subtitle'),
            dos: window.i18n.t('aftercare.dos'),
            donts: window.i18n.t('aftercare.donts'),
            generalTips: window.i18n.t('aftercare.generalTips'),
            warningSigns: window.i18n.t('aftercare.warningSigns'),
            warningNote: window.i18n.t('aftercare.warningNote'),
            followupTitle: window.i18n.t('aftercare.followupTitle'),
            bookFollowup: window.i18n.t('aftercare.bookFollowup'),
            callNow: window.i18n.t('aftercare.callNow')
        };
    }
    
    // Fallback translations
    return {
        title: currentLanguage === 'vi' ? 'Chăm Sóc Sau Liệu Trình' : 'Aftercare Instructions',
        subtitle: currentLanguage === 'vi' ? 'Hướng dẫn chi tiết để đạt kết quả tốt nhất' : 'Detailed guidelines for best results',
        dos: currentLanguage === 'vi' ? 'NÊN LÀM' : 'DO',
        donts: currentLanguage === 'vi' ? 'KHÔNG NÊN' : "DON'T",
        generalTips: currentLanguage === 'vi' ? 'Lưu Ý Chung' : 'General Tips',
        warningSigns: currentLanguage === 'vi' ? 'Dấu Hiệu Cần Chú Ý' : 'Warning Signs',
        warningNote: currentLanguage === 'vi' ? 'Nếu bạn gặp bất kỳ triệu chứng nào sau đây, vui lòng liên hệ ngay với IVY Beauty & Spa:' : 'If you experience any of the following symptoms, please contact IVY Beauty & Spa immediately:',
        followupTitle: currentLanguage === 'vi' ? 'Lịch Tái Khám' : 'Follow-up Schedule',
        bookFollowup: currentLanguage === 'vi' ? 'Đặt Lịch Tái Khám' : 'Book Follow-up',
        callNow: currentLanguage === 'vi' ? 'Gọi Ngay' : 'Call Now'
    };
}

// ========================================
// HTML GENERATION
// ========================================

/**
 * Generate HTML for aftercare content
 */
function generateAftercareHTML(content: AftercareContent): string {
    const t = getTranslations();

    let html = `
        <div class="aftercare-header">
            <div class="aftercare-icon">
                <span class="material-icons">health_and_safety</span>
            </div>
            <h2>${t.title}</h2>
            <p>${t.subtitle}</p>
        </div>

        <div class="aftercare-timeline">
    `;

    // Timeline cards
    content.instructions.forEach((timeline, index) => {
        const iconMap: Record<number, string> = {
            0: 'schedule',
            1: 'calendar_today',
            2: 'event_available'
        };
        const icon = iconMap[index] || 'info';

        html += `
            <div class="aftercare-card">
                <div class="timeline-header">
                    <div class="timeline-badge">
                        <span class="material-icons">${icon}</span>
                    </div>
                    <h3 class="timeline-title">${timeline.timeline}</h3>
                </div>

                <div class="dos-donts-grid">
                    <div class="dos-section">
                        <div class="section-title">
                            <span class="material-icons">check_circle</span>
                            ${t.dos}
                        </div>
                        <ul class="instruction-list">
                            ${timeline.dos.map(item => `<li>${item}</li>`).join('')}
                        </ul>
                    </div>

                    <div class="donts-section">
                        <div class="section-title">
                            <span class="material-icons">cancel</span>
                            ${t.donts}
                        </div>
                        <ul class="instruction-list">
                            ${timeline.donts.map(item => `<li>${item}</li>`).join('')}
                        </ul>
                    </div>
                </div>
            </div>
        `;
    });

    html += '</div>'; // Close timeline

    // General Tips
    if (content.generalTips && content.generalTips.length > 0) {
        html += `
            <div class="general-tips">
                <h3>
                    <span class="material-icons">lightbulb</span>
                    ${t.generalTips}
                </h3>
                <ul class="tips-list">
                    ${content.generalTips.map(tip => `<li>${tip}</li>`).join('')}
                </ul>
            </div>
        `;
    }

    // Warning Signs
    if (content.warningSigns && content.warningSigns.length > 0) {
        html += `
            <div class="warning-signs">
                <h3>
                    <span class="material-icons">warning</span>
                    ${t.warningSigns}
                </h3>
                <p>${t.warningNote}</p>
                <ul class="warning-list">
                    ${content.warningSigns.map(sign => `<li>${sign}</li>`).join('')}
                </ul>
            </div>
        `;
    }

    // Follow-up CTA
    if (content.followUp) {
        html += `
            <div class="followup-cta">
                <h3>${t.followupTitle}</h3>
                <p>${content.followUp.schedule}</p>
                ${content.followUp.note ? `<p style="font-size: 14px; opacity: 0.9;">${content.followUp.note}</p>` : ''}
                <div class="cta-buttons">
                    <button class="btn-followup" onclick="if (window.openBookingModal) { window.openBookingModal(); }">
                        <span class="material-icons">event</span>
                        ${t.bookFollowup}
                    </button>
                    <a href="tel:${content.followUp.phone}" class="btn-followup">
                        <span class="material-icons">phone</span>
                        ${t.callNow}
                    </a>
                </div>
            </div>
        `;
    }

    return html;
}

/**
 * Render message when no aftercare available
 */
function renderNoAftercareMessage(container: HTMLElement): void {
    const t = window.i18n && typeof window.i18n.t === 'function' ? {
        title: window.i18n.t('aftercare.notAvailable'),
        message: window.i18n.t('aftercare.notAvailableMessage'),
        contact: window.i18n.t('aftercare.contactUs')
    } : {
        title: currentLanguage === 'vi' ? 'Chưa Có Hướng Dẫn Chăm Sóc' : 'Aftercare Instructions Not Available',
        message: currentLanguage === 'vi' ? 'Hướng dẫn chăm sóc sau liệu trình cho dịch vụ này đang được cập nhật. Vui lòng liên hệ với chúng tôi để biết thêm chi tiết.' : 'Aftercare instructions for this service are being updated. Please contact us for more details.',
        contact: currentLanguage === 'vi' ? 'Liên Hệ Tư Vấn' : 'Contact Us'
    };

    container.innerHTML = `
        <div class="aftercare-header">
            <div class="aftercare-icon">
                <span class="material-icons">info</span>
            </div>
            <h2>${t.title}</h2>
            <p>${t.message}</p>
        </div>
        <div style="text-align: center; padding: 40px 0;">
            <a href="contact.html" class="btn-followup" style="display: inline-flex;">
                <span class="material-icons">support_agent</span>
                ${t.contact}
            </a>
        </div>
    `;
}

// ========================================
// RENDERING
// ========================================

/**
 * Render aftercare content for current service
 */
async function renderAftercareContent(): Promise<void> {
    // Get service ID from URL params
    const urlParams = new URLSearchParams(window.location.search);
    const serviceId = urlParams.get('id');
    
    const container = document.getElementById('aftercareContent');
    if (!container) {
        console.error('Aftercare content container not found');
        return;
    }

    // CRITICAL: Load data FIRST before rendering
    if (!aftercareData) {
        container.innerHTML = '<div class="aftercare-loading"><div class="spinner"></div><p>Loading aftercare instructions...</p></div>';
        await loadAftercareData();
    }

    // Get current language from i18n or localStorage
    if (window.i18n && typeof window.i18n.getLanguage === 'function') {
        currentLanguage = window.i18n.getLanguage() as Language;
    } else {
        const stored = localStorage.getItem('language');
        currentLanguage = (stored === 'en' ? 'en' : 'vi') as Language;
    }

    if (!serviceId) {
        renderNoAftercareMessage(container);
        return;
    }

    // Get aftercare for this service
    const serviceAftercare = getAftercareForService(serviceId);

    if (!serviceAftercare) {
        renderNoAftercareMessage(container);
        return;
    }

    const content = serviceAftercare[currentLanguage];
    if (!content) {
        renderNoAftercareMessage(container);
        return;
    }

    // Render full aftercare content
    container.innerHTML = generateAftercareHTML(content);
}

/**
 * Listen for language changes
 */
function initAftercareLanguageListener(): void {
    window.addEventListener('languageChanged', () => {
        if (window.i18n && typeof window.i18n.getLanguage === 'function') {
            currentLanguage = window.i18n.getLanguage() as Language;
        } else {
            const stored = localStorage.getItem('language');
            currentLanguage = (stored === 'en' ? 'en' : 'vi') as Language;
        }
        
        if (dataLoaded) {
            renderAftercareContent();
        }
    });
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize aftercare renderer
 */
async function initAftercareRenderer(): Promise<void> {
    // Wait for i18n to be ready
    if (window.i18n && typeof window.i18n.getLanguage !== 'function') {
        // i18n not ready, wait a bit
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    await renderAftercareContent();
    initAftercareLanguageListener();
}

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAftercareRenderer);
} else {
    initAftercareRenderer();
}

// Export for module usage
export { initAftercareRenderer };
