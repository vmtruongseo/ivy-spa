/**
 * Team Grid - Dynamic Team Member Loader
 * Loads team members from staff.json and renders grid with filtering
 * 
 * @module pages/team-grid
 * @version 2.0.0 (TypeScript)
 */

import type { Language } from '../../types/global.js';

// ========================================
// TYPE DEFINITIONS
// ========================================

/**
 * Team member/staff data structure
 */
interface TeamMember {
    id: string;
    name: string;
    role: string;
    title?: string;
    avatar?: string;
    experience?: string;
    specialties?: string[];
    featured?: boolean;
    displayOrder?: number;
    bio?: { vi: string; en: string };
    certifications?: string[];
    locations?: string[];
}

/**
 * Filter types for team grid
 */
type TeamFilter = 'all' | 'leadership' | 'aesthetician' | 'pmu' | 'lashes';

// Extend Window interface
declare global {
    interface Window {
        filterTeamMembers?: (filter: TeamFilter) => void;
        getTeamMemberById?: (memberId: string) => any;
        initTeamGrid?: () => void;
        openTeamMemberModal?: (memberId: string) => Promise<void>;
    }
}

// ========================================
// STATE
// ========================================

let staffData: TeamMember[] = [];
let currentFilter: TeamFilter = 'all';
let currentLanguage: Language = 'vi';
let dataLoaded = false;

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
 * Sort team members (featured first, then by displayOrder)
 */
function sortTeamMembers(members: TeamMember[]): TeamMember[] {
    return [...members].sort((a, b) => {
        // Featured members first
        if (a.featured !== b.featured) {
            return b.featured ? 1 : -1;
        }
        // Then by display order
        return (a.displayOrder || 999) - (b.displayOrder || 999);
    });
}

/**
 * Filter team members by category
 */
function filterTeamMembers(filter: TeamFilter): TeamMember[] {
    if (filter === 'all') {
        return sortTeamMembers(staffData);
    }
    
    const filtered = staffData.filter(member => {
        const role = member.role ? member.role.toLowerCase() : '';
        const title = member.title ? member.title.toLowerCase() : '';
        const specialties = member.specialties ? member.specialties.join(' ').toLowerCase() : '';
        
        switch(filter) {
            case 'leadership':
                return role.includes('founder') || 
                       role.includes('ceo') || 
                       role.includes('director') ||
                       title.includes('founder') ||
                       title.includes('director');
            
            case 'aesthetician':
                return role.includes('aesthetician') || 
                       role.includes('chuyên viên') ||
                       title.includes('aesthetician');
            
            case 'pmu':
                return specialties.includes('phun xăm') || 
                       specialties.includes('permanent makeup') ||
                       specialties.includes('microblading') ||
                       role.includes('phun xăm');
            
            case 'lashes':
                return specialties.includes('nối mi') || 
                       specialties.includes('lash') ||
                       specialties.includes('eyelash') ||
                       role.includes('lash');
            
            default:
                return true;
        }
    });
    
    return sortTeamMembers(filtered);
}

// ========================================
// RENDERING FUNCTIONS
// ========================================

/**
 * Render specialty tags (max 3)
 */
function renderSpecialties(specialties?: string[]): string {
    if (!specialties || specialties.length === 0) return '';
    
    return specialties.slice(0, 3).map(specialty => 
        `<span class="specialty-tag">${specialty}</span>`
    ).join('');
}

/**
 * Render individual team card
 */
function renderTeamCard(member: TeamMember): string {
    const lang = currentLanguage;
    const viewProfileText = lang === 'vi' ? 'Xem Hồ Sơ' : 'View Profile';
    
    return `
        <div class="team-card" data-id="${member.id}" onclick="if(window.openTeamMemberModal) window.openTeamMemberModal('${member.id}')">
            <div class="team-avatar">
                <img src="${member.avatar || 'assets/images/placeholders/team-placeholder.jpg'}" 
                     alt="${member.name}"
                     onerror="this.src='assets/images/placeholders/team-placeholder.jpg'">
                ${member.featured ? '<span class="badge-featured"><span class="material-icons">star</span></span>' : ''}
            </div>
            <div class="team-info">
                <h3 class="team-name">${member.name}</h3>
                <p class="team-title">${member.title || member.role}</p>
                <p class="team-experience">
                    <span class="material-icons">workspace_premium</span>
                    <span>${member.experience || '5+ năm'}</span>
                </p>
                <div class="team-specialties">
                    ${renderSpecialties(member.specialties)}
                </div>
                <button class="btn-view-profile" onclick="event.stopPropagation(); if(window.openTeamMemberModal) window.openTeamMemberModal('${member.id}')">
                    ${viewProfileText}
                </button>
            </div>
        </div>
    `;
}

/**
 * Render team grid with optional filter
 */
function renderTeamGrid(filter: TeamFilter = 'all'): void {
    const gridContainer = document.getElementById('teamMembersGrid');
    const loadingElement = document.getElementById('teamGridLoading');
    const emptyElement = document.getElementById('teamGridEmpty');
    
    if (!gridContainer) return;
    
    // Filter team members
    const filteredStaff = filterTeamMembers(filter);
    
    // Hide loading
    if (loadingElement) loadingElement.style.display = 'none';
    
    // Check if empty
    if (filteredStaff.length === 0) {
        gridContainer.style.display = 'none';
        if (emptyElement) emptyElement.style.display = 'flex';
        return;
    }
    
    // Show grid
    gridContainer.style.display = 'grid';
    if (emptyElement) emptyElement.style.display = 'none';
    
    // Render cards
    gridContainer.innerHTML = filteredStaff.map(member => renderTeamCard(member)).join('');
}

/**
 * Show error state
 */
function showError(): void {
    const gridContainer = document.getElementById('teamMembersGrid');
    const loadingElement = document.getElementById('teamGridLoading');
    
    if (loadingElement) loadingElement.style.display = 'none';
    
    if (gridContainer) {
        const errorMessage = currentLanguage === 'vi' 
            ? 'Không thể tải dữ liệu đội ngũ. Vui lòng thử lại sau.'
            : 'Unable to load team data. Please try again later.';
        
        gridContainer.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
                <span class="material-icons" style="font-size: 64px; color: rgba(43, 44, 40, 0.2); margin-bottom: 16px;">error_outline</span>
                <p style="font-family: 'Futura', sans-serif; color: rgba(43, 44, 40, 0.6);">
                    ${errorMessage}
                </p>
            </div>
        `;
        gridContainer.style.display = 'grid';
    }
}

// ========================================
// DATA LOADING
// ========================================

/**
 * Load team data from staff.json
 */
async function loadTeamData(): Promise<void> {
    // Show loading state
    const gridContainer = document.getElementById('teamMembersGrid');
    const loadingElement = document.getElementById('teamGridLoading');
    
    if (loadingElement) loadingElement.style.display = 'flex';
    if (gridContainer) gridContainer.style.display = 'none';
    
    try {
        const response = await fetch('assets/data/staff.json');
        if (!response.ok) throw new Error('Failed to load staff data');
        
        staffData = await response.json();
        dataLoaded = true;
        
        // Get current language
        currentLanguage = getCurrentLanguage();
        
        // Listen for language changes
        window.addEventListener('languageChanged', () => {
            currentLanguage = getCurrentLanguage();
            if (dataLoaded) {
                renderTeamGrid(currentFilter);
            }
        });
        
        // Initial render only after data is fully loaded
        await new Promise(resolve => setTimeout(resolve, 100)); // Small delay for DOM readiness
        renderTeamGrid('all');
        
    } catch (error) {
        console.error('Error loading team data:', error);
        showError();
    }
}

// ========================================
// GLOBAL FUNCTIONS
// ========================================

/**
 * Public filter function for filter buttons
 */
function filterTeamMembersGlobal(filter: TeamFilter): void {
    currentFilter = filter;
    renderTeamGrid(filter);
    
    // Update active filter button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-filter') === filter) {
            btn.classList.add('active');
        }
    });
}

/**
 * Get team member by ID (used by modal)
 */
function getTeamMemberById(memberId: string): TeamMember | undefined {
    return staffData.find(member => member.id === memberId);
}

/**
 * Initialize team grid - expose globally to be called after DOM ready
 */
function initTeamGrid(): void {
    console.log('[Team Grid] Manual init called');
    loadTeamData();
}

// Expose to window
window.filterTeamMembers = filterTeamMembersGlobal;
window.getTeamMemberById = getTeamMemberById;
window.initTeamGrid = initTeamGrid;

// Export for module usage
export {
    initTeamGrid,
    loadTeamData,
    renderTeamGrid,
    filterTeamMembers,
    getTeamMemberById
};

// DO NOT auto-init - will be called manually from team.html after components load
