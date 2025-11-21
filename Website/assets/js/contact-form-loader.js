/**
 * IVY Spa - Contact Form Data Loader
 * Dynamically load locations and services from JSON data
 */

let contactFormLocations = [];
let contactFormServices = [];

// Get current language from i18n system
function getContactFormLanguage() {
    return window.i18n ? window.i18n.getLanguage() : 'vi';
}

// Helper function for translations with fallback
function ct(key) {
    if (window.i18n) {
        return window.i18n.t(key);
    }
    // Fallback Vietnamese translations
    const fallbacks = {
        'contact.selectLocation': 'Chọn chi nhánh',
        'contact.selectService': 'Chọn dịch vụ',
        'contact.main': 'Chính'
    };
    return fallbacks[key] || key;
}

// Subscribe to language changes
if (window.i18n) {
    window.i18n.subscribe((newLang) => {
        console.log('[Contact Form] Language changed to:', newLang);
        populateBranchSelect();
        populateServiceSelect();
    });
}

/**
 * Load locations and services data for contact form
 */
async function loadContactFormData() {
    try {
        // Check if data already loaded by contact.html
        if (window.contactFormData && window.contactFormData.locations && window.contactFormData.services) {
            console.log('✅ Using pre-loaded contact form data from window.contactFormData');
            contactFormLocations = window.contactFormData.locations;
            contactFormServices = window.contactFormData.services;
        } else {
            console.log('⏳ Fetching contact form data...');
            // Load locations
            const locationsResponse = await fetch('/assets/data/locations.json');
            const locationsData = await locationsResponse.json();
            contactFormLocations = locationsData.locations;
            
            // Load services
            const servicesResponse = await fetch('/assets/data/services.json');
            const servicesData = await servicesResponse.json();
            contactFormServices = servicesData.categories;
        }
        
        // Populate form dropdowns
        populateBranchSelect();
        populateServiceSelect();
        
        console.log('✅ Contact form data loaded successfully');
    } catch (error) {
        console.error('❌ Error loading contact form data:', error);
    }
}

/**
 * Populate branch/location select dropdown
 */
function populateBranchSelect() {
    const branchSelect = document.getElementById('branch');
    if (!branchSelect) return;
    
    const currentLang = getContactFormLanguage();
    
    // Clear existing options except the first placeholder
    branchSelect.innerHTML = '<option value="">' + ct('contact.selectLocation') + '</option>';
    
    // Add locations
    contactFormLocations.forEach(location => {
        const option = document.createElement('option');
        option.value = location.id;
        option.textContent = location.name[currentLang] || location.name.vi;
        
        // Mark primary location
        if (location.isPrimary) {
            option.textContent += ' (' + ct('contact.main') + ')';
        }
        
        branchSelect.appendChild(option);
    });
}

/**
 * Populate service select dropdown
 */
function populateServiceSelect() {
    const serviceSelect = document.getElementById('service');
    if (!serviceSelect) return;
    
    const currentLang = getContactFormLanguage();
    
    // Clear existing options except the first placeholder
    serviceSelect.innerHTML = '<option value="">' + ct('contact.selectService') + '</option>';
    
    // Add service categories
    contactFormServices.forEach(category => {
        const option = document.createElement('option');
        option.value = category.id;
        option.textContent = category.name[currentLang] || category.name.vi;
        serviceSelect.appendChild(option);
    });
}

/**
 * Handle contact form submission
 */
function handleContactSubmit(event) {
    event.preventDefault();
    
    // Get form data
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());
    
    // Get selected location and service details
    const selectedLocation = contactFormLocations.find(loc => loc.id === data.branch);
    const selectedService = contactFormServices.find(cat => cat.id === data.service);
    
    const currentLang = getContactFormLanguage();
    
    // Prepare submission data
    const submissionData = {
        ...data,
        locationName: selectedLocation ? (selectedLocation.name[currentLang] || selectedLocation.name.vi) : '',
        locationPhone: selectedLocation ? selectedLocation.phone : '',
        serviceName: selectedService ? (selectedService.name[currentLang] || selectedService.name.vi) : '',
        submittedAt: new Date().toISOString()
    };
    
    console.log('📧 Contact form submission:', submissionData);
    
    // Show success message
    const successMsg = window.i18n ? window.i18n.t('contact.successMessage') : 
        '✅ Cảm ơn bạn! Chúng tôi sẽ liên hệ trong vòng 24 giờ.';
    showContactMessage('success', successMsg);
    
    // Reset form
    event.target.reset();
    
    // Here you would typically send the data to a server
    // Example: sendContactFormToServer(submissionData);
}

/**
 * Show message to user
 */
function showContactMessage(type, message) {
    const messageDiv = document.getElementById('contact-form-message');
    if (!messageDiv) {
        // Create message div if it doesn't exist
        const newMessageDiv = document.createElement('div');
        newMessageDiv.id = 'contact-form-message';
        newMessageDiv.className = 'fixed top-4 right-4 z-50 max-w-md p-4 rounded-lg shadow-lg';
        document.body.appendChild(newMessageDiv);
    }
    
    const msgDiv = document.getElementById('contact-form-message');
    
    // Set color based on type
    if (type === 'success') {
        msgDiv.className = 'fixed top-4 right-4 z-50 max-w-md p-4 rounded-lg shadow-lg bg-green-50 border border-green-200 text-green-800';
    } else if (type === 'error') {
        msgDiv.className = 'fixed top-4 right-4 z-50 max-w-md p-4 rounded-lg shadow-lg bg-red-50 border border-red-200 text-red-800';
    }
    
    msgDiv.innerHTML = `
        <div class="flex items-center gap-3">
            <i class="material-icons text-2xl">${type === 'success' ? 'check_circle' : 'error'}</i>
            <p class="font-montserrat text-sm">${message}</p>
        </div>
    `;
    
    msgDiv.classList.remove('hidden');
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        msgDiv.classList.add('hidden');
    }, 5000);
}

/**
 * Change language for contact form
 */
function setContactFormLanguage(lang) {
    contactFormCurrentLang = lang;
    if (contactFormLocations.length > 0) {
        populateBranchSelect();
        populateServiceSelect();
    }
}

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadContactFormData);
} else {
    loadContactFormData();
}
