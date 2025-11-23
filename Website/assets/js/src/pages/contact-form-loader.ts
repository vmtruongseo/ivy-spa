/**
 * IVY Spa - Contact Form Data Loader
 * Dynamically load locations and services from JSON data
 * 
 * @module pages/contact-form-loader
 * @version 2.0.0 (TypeScript)
 */

import type { Location, ServiceCategory, Language } from '../../types/global.js';
import { serviceRepository } from '../infrastructure/service-repository.js';

// ========================================
// STATE
// ========================================

let contactFormLocations: Location[] = [];
let contactFormServices: ServiceCategory[] = [];

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Get current language from i18n system
 */
function getContactFormLanguage(): Language {
    return window.i18n ? (window.i18n.getLanguage() as Language) : 'vi';
}

/**
 * Helper function for translations with fallback
 */
function ct(key: string): string {
    if (window.i18n) {
        return window.i18n.t(key);
    }
    // Fallback Vietnamese translations
    const fallbacks: Record<string, string> = {
        'contact.selectLocation': 'Chọn chi nhánh',
        'contact.selectService': 'Chọn dịch vụ',
        'contact.main': 'Chính',
        'contact.successMessage': '✅ Cảm ơn bạn! Chúng tôi sẽ liên hệ trong vòng 24 giờ.'
    };
    return fallbacks[key] || key;
}

// ========================================
// DATA LOADING
// ========================================

/**
 * Load locations and services data for contact form
 */
async function loadContactFormData(): Promise<void> {
    try {
        // Check if data already loaded by contact.html
        if (window.contactFormData && window.contactFormData.locations && window.contactFormData.services) {
            console.log('✅ Using pre-loaded contact form data from window.contactFormData');
            contactFormLocations = window.contactFormData.locations;
            contactFormServices = window.contactFormData.services;
        } else {
            console.log('⏳ Fetching contact form data...');
            // Load locations and categories
            const [locationsResponse, categories] = await Promise.all([
                fetch('/assets/data/locations.json'),
                serviceRepository.getAllCategories()
            ]);

            const locationsData = await locationsResponse.json();
            contactFormLocations = locationsData.locations;
            contactFormServices = categories;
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
function populateBranchSelect(): void {
    const branchSelect = document.getElementById('branch') as HTMLSelectElement | null;
    if (!branchSelect) return;

    const currentLang = getContactFormLanguage();

    // Clear existing options except the first placeholder
    branchSelect.innerHTML = '<option value="">' + ct('contact.selectLocation') + '</option>';

    // Add locations
    contactFormLocations.forEach((location, index) => {
        const option = document.createElement('option');
        option.value = location.id;
        option.textContent = location.name[currentLang] || location.name.vi;

        // Select first location by default
        if (index === 0) {
            option.selected = true;
        }

        branchSelect.appendChild(option);
    });
}

/**
 * Populate service select dropdown
 */
function populateServiceSelect(): void {
    const serviceSelect = document.getElementById('service') as HTMLSelectElement | null;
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

// ========================================
// FORM SUBMISSION
// ========================================

interface ContactFormData {
    name: string;
    phone: string;
    email: string;
    branch: string;
    service: string;
    message: string;
    locationName: string;
    locationPhone: string;
    serviceName: string;
    submittedAt: string;
}

/**
 * Handle contact form submission
 */
function handleContactSubmit(event: Event): void {
    event.preventDefault();

    const form = event.target as HTMLFormElement;

    // Get form data
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries()) as Record<string, string>;

    // Get selected location and service details
    const selectedLocation = contactFormLocations.find(loc => loc.id === data['branch']);
    const selectedService = contactFormServices.find(cat => cat.id === data['service']);

    const currentLang = getContactFormLanguage();

    // Prepare submission data
    const submissionData: ContactFormData = {
        ...data as any,
        locationName: selectedLocation ? (selectedLocation.name[currentLang] || selectedLocation.name.vi) : '',
        locationPhone: selectedLocation ? selectedLocation.phone : '',
        serviceName: selectedService ? (selectedService.name[currentLang] || selectedService.name.vi) : '',
        submittedAt: new Date().toISOString()
    };

    console.log('📧 Contact form submission:', submissionData);

    // Show success message
    const successMsg = ct('contact.successMessage');
    showContactMessage('success', successMsg);

    // Reset form
    form.reset();

    // Here you would typically send the data to a server
    // Example: sendContactFormToServer(submissionData);
}

// ========================================
// UI FEEDBACK
// ========================================

type MessageType = 'success' | 'error';

/**
 * Show message to user
 */
function showContactMessage(type: MessageType, message: string): void {
    let messageDiv = document.getElementById('contact-form-message');
    
    if (!messageDiv) {
        // Create message div if it doesn't exist
        const newMessageDiv = document.createElement('div');
        newMessageDiv.id = 'contact-form-message';
        newMessageDiv.className = 'fixed top-4 right-4 z-50 max-w-md p-4 rounded-lg shadow-lg';
        document.body.appendChild(newMessageDiv);
        messageDiv = newMessageDiv;
    }

    // Set color based on type
    if (type === 'success') {
        messageDiv.className = 'fixed top-4 right-4 z-50 max-w-md p-4 rounded-lg shadow-lg bg-green-50 border border-green-200 text-green-800';
    } else {
        messageDiv.className = 'fixed top-4 right-4 z-50 max-w-md p-4 rounded-lg shadow-lg bg-red-50 border border-red-200 text-red-800';
    }

    messageDiv.innerHTML = `
        <div class="flex items-center gap-3">
            <i class="material-icons text-2xl">${type === 'success' ? 'check_circle' : 'error'}</i>
            <p class="font-montserrat text-sm">${message}</p>
        </div>
    `;

    messageDiv.classList.remove('hidden');

    // Auto-hide after 5 seconds
    setTimeout(() => {
        messageDiv?.classList.add('hidden');
    }, 5000);
}

/**
 * Change language for contact form
 */
function setContactFormLanguage(_lang: Language): void {
    if (contactFormLocations.length > 0) {
        populateBranchSelect();
        populateServiceSelect();
    }
}

// ========================================
// INITIALIZATION & i18n SUBSCRIPTION
// ========================================

// Subscribe to language changes
if (window.i18n) {
    window.i18n.subscribe((newLang: Language) => {
        console.log('[Contact Form] Language changed to:', newLang);
        populateBranchSelect();
        populateServiceSelect();
    });
}

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadContactFormData);
} else {
    loadContactFormData();
}

// ========================================
// EXPORTS
// ========================================

export {
    loadContactFormData,
    handleContactSubmit,
    setContactFormLanguage,
    showContactMessage
};
