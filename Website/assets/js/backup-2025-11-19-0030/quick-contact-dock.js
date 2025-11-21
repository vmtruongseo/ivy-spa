/**
 * IVY Spa - Quick Contact Dock Component
 * Consolidated design with toggle menu
 */

(function() {
    'use strict';
    
    // Use a global flag to prevent multiple initializations
    if (window.quickContactDockInitialized) {
        console.log('⚠️ Quick contact dock already initialized, skipping...');
        return;
    }
    
    // Retry initialization with timeout (for dynamically loaded components)
    function tryInit(attempts = 0) {
        const toggleBtn = document.getElementById('quick-contact-toggle');
        const menu = document.getElementById('quick-contact-menu');
        const dock = document.getElementById('quick-contact-dock');
        
        // Debug logging
        console.log(`🔍 Quick contact dock init attempt ${attempts + 1}:`, {
            toggleBtn: !!toggleBtn,
            menu: !!menu,
            dock: !!dock
        });
        
        // If elements not found and we haven't exceeded max attempts, retry
        if ((!toggleBtn || !menu) && attempts < 10) {
            setTimeout(() => tryInit(attempts + 1), 100);
            return;
        }
        
        // If still not found after retries, give up
        if (!toggleBtn || !menu) {
            console.error('❌ Quick contact dock elements not found after 10 attempts');
            console.log('Available elements:', {
                'quick-contact-toggle': document.getElementById('quick-contact-toggle'),
                'quick-contact-menu': document.getElementById('quick-contact-menu'),
                'quick-contact-dock': document.getElementById('quick-contact-dock')
            });
            return;
        }
        
        // Mark as initialized
        window.quickContactDockInitialized = true;
        
        // Toggle menu handler
        const handleToggleClick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('🖱️ Toggle button clicked');
            
            const isOpen = menu.classList.contains('open');
            
            if (isOpen) {
                closeMenu();
            } else {
                isMenuJustOpened = true; // Set flag before opening
                openMenu();
            }
        };
        
        // Remove any existing listener (prevent duplicates)
        toggleBtn.removeEventListener('click', handleToggleClick);
        toggleBtn.addEventListener('click', handleToggleClick);
        
        console.log('✅ Toggle button listener attached');
        
        function openMenu() {
            console.log('📂 Opening contact menu');
            menu.classList.add('open');
            toggleBtn.classList.add('active');
            
            // Delay adding click-outside listener to prevent immediate close
            // This prevents the same click event that opened the menu from closing it
            setTimeout(() => {
                isMenuJustOpened = false;
            }, 100);
        }
        
        function closeMenu() {
            console.log('📁 Closing contact menu');
            menu.classList.remove('open');
            toggleBtn.classList.remove('active');
            isMenuJustOpened = false;
        }
        
        // Flag to prevent immediate close after opening
        let isMenuJustOpened = false;
        
        // Close when clicking outside
        document.addEventListener('click', (e) => {
            // Don't close if menu was just opened
            if (isMenuJustOpened) {
                console.log('⏸️ Menu just opened, ignoring click outside');
                return;
            }
            
            if (dock && !dock.contains(e.target)) {
                const menuWasOpen = menu.classList.contains('open');
                if (menuWasOpen) {
                    console.log('🖱️ Clicked outside, closing menu');
                    closeMenu();
                }
            }
        });
        
        // Close on ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && menu.classList.contains('open')) {
                console.log('⌨️ ESC pressed, closing menu');
                closeMenu();
            }
        });
        
        // Track contact method clicks
        const menuItems = menu.querySelectorAll('.contact-menu-item');
        console.log(`📋 Found ${menuItems.length} contact menu items`);
        
        menuItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const label = item.getAttribute('data-label');
                console.log('📞 Contact method clicked:', label);
                closeMenu();
            });
        });
        
        console.log('✅ Quick contact dock fully initialized (consolidated design)');
    }
    
    // Expose global init function
    window.initQuickContactDock = function() {
        console.log('🚀 Manual quick contact dock initialization called');
        if (document.readyState === 'loading') {
            console.log('⏳ DOM loading, waiting for DOMContentLoaded...');
            document.addEventListener('DOMContentLoaded', () => tryInit());
        } else {
            console.log('✅ DOM ready, initializing with delay...');
            setTimeout(() => tryInit(), 100);
        }
    };
    
    // Auto-init if script loaded after DOM ready
    if (document.readyState !== 'loading') {
        window.initQuickContactDock();
    } else {
        document.addEventListener('DOMContentLoaded', window.initQuickContactDock);
    }
})();
