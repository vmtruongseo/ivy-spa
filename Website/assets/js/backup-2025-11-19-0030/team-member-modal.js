/**
 * Team Member Modal - Display detailed team member profile
 */

(function() {
    'use strict';
    
    let currentLanguage = 'vi';
    
    /**
     * Open team member modal
     */
    window.openTeamMemberModal = async function(memberId) {
        const modal = document.getElementById('teamMemberModalContainer');
        const loadingElement = document.getElementById('memberModalLoading');
        const contentElement = document.getElementById('teamMemberContent');
        
        if (!modal) return;
        
        // Show modal
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        
        // Show loading
        if (loadingElement) loadingElement.style.display = 'flex';
        if (contentElement) contentElement.style.display = 'none';
        
        try {
            // Get member data
            let member;
            if (typeof window.getTeamMemberById === 'function') {
                member = window.getTeamMemberById(memberId);
            } else {
                // Fallback: load from staff.json
                const response = await fetch('assets/data/staff.json');
                const staffData = await response.json();
                member = staffData.find(m => m.id === memberId);
            }
            
            if (!member) {
                throw new Error('Team member not found');
            }
            
            // Get current language from i18n or localStorage
            currentLanguage = (window.i18n && window.i18n.getLanguage()) || 
                             localStorage.getItem('language') || 
                             'vi';
            
            // Render content
            if (contentElement) {
                contentElement.innerHTML = renderMemberDetail(member);
            }
            
            // Hide loading, show content
            if (loadingElement) loadingElement.style.display = 'none';
            if (contentElement) contentElement.style.display = 'block';
            
        } catch (error) {
            console.error('Error loading team member:', error);
            if (contentElement) {
                contentElement.innerHTML = `
                    <div style="text-align: center; padding: 60px 20px;">
                        <span class="material-icons" style="font-size: 64px; color: rgba(43, 44, 40, 0.2);">error_outline</span>
                        <p style="font-family: 'Futura', sans-serif; color: rgba(43, 44, 40, 0.6); margin-top: 16px;">
                            Không thể tải thông tin chuyên gia
                        </p>
                    </div>
                `;
                contentElement.style.display = 'block';
            }
            if (loadingElement) loadingElement.style.display = 'none';
        }
    };
    
    /**
     * Close team member modal
     */
    window.closeTeamMemberModal = function() {
        const modal = document.getElementById('teamMemberModalContainer');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }
    };
    
    /**
     * Render member detail content
     */
    function renderMemberDetail(member) {
        const lang = currentLanguage;
        
        // Use i18n if available, otherwise fallback to inline translations
        const t = window.i18n ? {
            biography: window.i18n.t('team.modal.biography'),
            specialties: window.i18n.t('team.modal.specialties'),
            certifications: window.i18n.t('team.modal.certifications'),
            achievements: window.i18n.t('team.modal.achievements'),
            availableAt: window.i18n.t('team.modal.availableAt'),
            bookWith: window.i18n.t('team.modal.bookWith')
        } : {
            biography: lang === 'vi' ? 'Tiểu Sử' : 'Biography',
            specialties: lang === 'vi' ? 'Chuyên Môn' : 'Specialties',
            certifications: lang === 'vi' ? 'Chứng Chỉ' : 'Certifications',
            achievements: lang === 'vi' ? 'Thành Tựu' : 'Achievements',
            availableAt: lang === 'vi' ? 'Làm Việc Tại' : 'Available At',
            bookWith: lang === 'vi' ? 'Đặt Lịch Với' : 'Book Appointment'
        };
        
        return `
            <!-- Member Header -->
            <div class="member-header">
                <div class="member-avatar-large">
                    <img src="${member.avatar || 'assets/images/placeholders/team-placeholder.jpg'}" 
                         alt="${member.name}"
                         onerror="this.src='assets/images/placeholders/team-placeholder.jpg'">
                </div>
                <div class="member-header-info">
                    <h2 class="member-name-large" id="teamMemberName">${member.name}</h2>
                    <p class="member-title-large">${member.title || member.role}</p>
                    
                    <div class="member-meta">
                        ${member.experience ? `
                            <div class="meta-item">
                                <span class="material-icons">workspace_premium</span>
                                <span>${member.experience}</span>
                            </div>
                        ` : ''}
                        
                        ${member.education ? `
                            <div class="meta-item">
                                <span class="material-icons">school</span>
                                <span>${member.education}</span>
                            </div>
                        ` : ''}
                        
                        ${member.languages && member.languages.length > 0 ? `
                            <div class="meta-item">
                                <span class="material-icons">language</span>
                                <span>${member.languages.join(', ')}</span>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
            
            <!-- Bio Section -->
            ${member.bio ? `
                <div class="member-section">
                    <h3>
                        <span class="material-icons">person</span>
                        ${t.biography}
                    </h3>
                    <p class="member-bio">${member.bio}</p>
                </div>
            ` : ''}
            
            <!-- Specialties Section -->
            ${member.specialties && member.specialties.length > 0 ? `
                <div class="member-section">
                    <h3>
                        <span class="material-icons">stars</span>
                        ${t.specialties}
                    </h3>
                    <ul class="member-list">
                        ${member.specialties.map(s => `<li>${s}</li>`).join('')}
                    </ul>
                </div>
            ` : ''}
            
            <!-- Certifications Section -->
            ${member.certifications && member.certifications.length > 0 ? `
                <div class="member-section">
                    <h3>
                        <span class="material-icons">verified</span>
                        ${t.certifications}
                    </h3>
                    <ul class="member-list">
                        ${member.certifications.map(c => `<li>${c}</li>`).join('')}
                    </ul>
                </div>
            ` : ''}
            
            <!-- Achievements Section -->
            ${member.achievements && member.achievements.length > 0 ? `
                <div class="member-section">
                    <h3>
                        <span class="material-icons">emoji_events</span>
                        ${t.achievements}
                    </h3>
                    <ul class="member-list">
                        ${member.achievements.map(a => `<li>${a}</li>`).join('')}
                    </ul>
                </div>
            ` : ''}
            
            <!-- Locations Section -->
            ${member.locations && member.locations.length > 0 ? `
                <div class="member-section">
                    <h3>
                        <span class="material-icons">place</span>
                        ${t.availableAt}
                    </h3>
                    <div class="location-cards">
                        ${renderLocationCards(member)}
                    </div>
                </div>
            ` : ''}
            
            <!-- CTA Section -->
            <div class="member-cta">
                <button class="btn-primary-large" onclick="closeTeamMemberModal(); if (window.openBookingModal) { window.openBookingModal('${member.locations ? member.locations[0] : ''}'); }">
                    <span class="material-icons">calendar_month</span>
                    <span>${t.bookWith} ${member.name}</span>
                </button>
            </div>
        `;
    }
    
    /**
     * Render location cards for member
     */
    function renderLocationCards(member) {
        if (!member.locations || member.locations.length === 0) return '';
        
        const locationNames = {
            'scarborough': { vi: 'Scarborough', en: 'Scarborough', address: '3280 Midland Ave, Unit 19 & 20', phone: '416-397-1999' },
            'woodbridge': { vi: 'Woodbridge', en: 'Woodbridge', address: '7800 Weston Rd, Unit 19', phone: '905-850-8999' },
            'thornhill': { vi: 'Thornhill', en: 'Thornhill', address: '7163 Yonge St, Unit 222', phone: '905-597-8999' },
            'mississauga': { vi: 'Mississauga', en: 'Mississauga', address: '800 Dundas St E, Unit 101', phone: '905-232-7899' }
        };
        
        return member.locations.map(locationId => {
            const location = locationNames[locationId];
            if (!location) return '';
            
            return `
                <div class="location-card">
                    <h4>IVY ${location.vi}</h4>
                    <p>${location.address}</p>
                    <p><strong>Tel:</strong> ${location.phone}</p>
                </div>
            `;
        }).join('');
    }
    
    /**
     * Close modal on ESC key
     */
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeTeamMemberModal();
        }
    });
    
    /**
     * Listen for language changes
     */
    window.addEventListener('languageChanged', () => {
        currentLanguage = (window.i18n && window.i18n.getLanguage()) || 
                         localStorage.getItem('language') || 
                         'vi';
        // Note: Modal content will update when reopened
    });
    
})();
