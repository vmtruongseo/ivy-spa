(function() {
    'use strict';
    
    // Location tab switching
    const locationTabs = document.querySelectorAll('.location-tab');
    const locationContents = document.querySelectorAll('.location-content');
    
    locationTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const targetLocation = this.getAttribute('data-location');
            
            // Remove active class from all tabs and contents
            locationTabs.forEach(t => t.classList.remove('active'));
            locationContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding content
            this.classList.add('active');
            document.getElementById(targetLocation).classList.add('active');
        });
    });
    
    // Optional: Image lightbox for gallery items (can be expanded later)
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    galleryItems.forEach(item => {
        item.addEventListener('click', function() {
            // Placeholder for future lightbox functionality
            console.log('Gallery item clicked - lightbox feature to be implemented');
        });
    });
})();
