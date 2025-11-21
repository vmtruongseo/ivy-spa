/**
 * Team Grid - Dynamic Team Member Loader
 * Loads team members from staff.json and renders grid with filtering
 */

(function() {
    'use strict';
    
    let staffData = [];
    let currentFilter = 'all';
    let currentLanguage = 'vi';
    let dataLoaded = false;
    
    /**
     * Load team data from staff.json
     */
    async function loadTeamData() {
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
            
            // Get current language from i18n or localStorage
            currentLanguage = (window.i18n && window.i18n.getLanguage()) || 
                            localStorage.getItem('language') || 
                            'vi';
            
            // Listen for language changes
            window.addEventListener('languageChanged', () => {
                currentLanguage = (window.i18n && window.i18n.getLanguage()) || 
                                localStorage.getItem('language') || 
                                'vi';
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
    
    /**
     * Render team grid with optional filter
     */
    function renderTeamGrid(filter = 'all') {
        const gridContainer = document.getElementById('teamMembersGrid');
        const loadingElement = document.getElementById('teamGridLoading');
        const emptyElement = document.getElementById('teamGridEmpty');
        
        if (!gridContainer) return;
        
        // Filter team members
        let filteredStaff = filterTeamMembers(filter);
        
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
     * Filter team members by category
     */
    function filterTeamMembers(filter) {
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
    
    /**
     * Sort team members (featured first, then by displayOrder)
     */
    function sortTeamMembers(members) {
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
     * Render individual team card
     */
    function renderTeamCard(member) {
        const lang = currentLanguage;
        
        return `
            <div class="team-card" data-id="${member.id}" onclick="openTeamMemberModal('${member.id}')">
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
                    <button class="btn-view-profile" onclick="event.stopPropagation(); openTeamMemberModal('${member.id}')">
                        ${lang === 'vi' ? 'Xem Hồ Sơ' : 'View Profile'}
                    </button>
                </div>
            </div>
        `;
    }
    
    /**
     * Render specialty tags (max 3)
     */
    function renderSpecialties(specialties) {
        if (!specialties || specialties.length === 0) return '';
        
        return specialties.slice(0, 3).map(specialty => 
            `<span class="specialty-tag">${specialty}</span>`
        ).join('');
    }
    
    /**
     * Show error state
     */
    function showError() {
        const gridContainer = document.getElementById('teamMembersGrid');
        const loadingElement = document.getElementById('teamGridLoading');
        
        if (loadingElement) loadingElement.style.display = 'none';
        
        if (gridContainer) {
            gridContainer.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
                    <span class="material-icons" style="font-size: 64px; color: rgba(43, 44, 40, 0.2); margin-bottom: 16px;">error_outline</span>
                    <p style="font-family: 'Futura', sans-serif; color: rgba(43, 44, 40, 0.6);">
                        Không thể tải dữ liệu đội ngũ. Vui lòng thử lại sau.
                    </p>
                </div>
            `;
            gridContainer.style.display = 'grid';
        }
    }
    
    /**
     * Public filter function for filter buttons
     */
    window.filterTeamMembers = function(filter) {
        currentFilter = filter;
        renderTeamGrid(filter);
        
        // Update active filter button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.getAttribute('data-filter') === filter) {
                btn.classList.add('active');
            }
        });
    };
    
    /**
     * Get team member by ID (used by modal)
     */
    window.getTeamMemberById = function(memberId) {
        return staffData.find(member => member.id === memberId);
    };
    
    /**
     * Initialize team grid - expose globally to be called after DOM ready
     */
    window.initTeamGrid = function() {
        console.log('[Team Grid] Manual init called');
        loadTeamData();
    };
    
    // DO NOT auto-init - will be called manually from team.html after components load
    
})();
