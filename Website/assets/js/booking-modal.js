/**
 * IVY Spa - Booking Modal Component
 * Multi-step booking form with validation and progressive disclosure
 * Enhanced with smooth transitions, service categories, and GPS location
 */

// Booking state
let bookingStep = 1;
const totalSteps = 5; // Added GPS location step
const bookingData = {
    location: '',
    locationId: '',
    categoryFilter: '', // Changed: category is now just a filter
    services: [], // Changed: now stores array of selected service IDs
    selectedServices: [], // Array of service objects
    staff: '',
    staffId: '',
    date: '',
    time: '',
    name: '',
    phone: '',
    isFirstTime: true,
    gpsLocation: null
};

// UI state for filters
let isFilterExpanded = false; // Category filter collapsed by default
let searchQuery = ''; // Search query for services

// Data loaded from JSON
let serviceCategories = [];
let allServices = [];
let locations = [];
let allStaff = []; // Staff data from staff.json

// Get current language from i18n system (wait for it to be initialized)
function getCurrentLanguage() {
    return window.i18n ? window.i18n.getLanguage() : 'vi';
}

// BACKWARD COMPATIBILITY ALIAS - for code that still uses currentLanguage variable
// This creates a getter that always returns the current language dynamically
Object.defineProperty(window, 'currentLanguage', {
    get: function() {
        return getCurrentLanguage();
    },
    configurable: true
});

// Helper function to get translation with fallback
function t(key, vars = {}) {
    if (window.i18n) {
        return window.i18n.t(key, vars);
    }
    // Fallback Vietnamese translations
    const fallbacks = {
        'common.free': 'Miễn phí',
        'common.min': 'phút',
        'booking.searchServices': 'Tìm Kiếm Dịch Vụ',
        'booking.searchPlaceholder': 'Nhập tên dịch vụ...',
        'booking.filterByCategory': 'Lọc Theo Nhóm Dịch Vụ',
        'booking.allServices': 'Tất Cả Dịch Vụ',
        'booking.selectService': 'Chọn Dịch Vụ',
        'booking.selectOneOrMore': 'Có thể chọn nhiều dịch vụ',
        'booking.selectedServices': 'Dịch Vụ Đã Chọn',
        'booking.clearAll': 'Xóa tất cả',
        'booking.noServicesFound': 'Không tìm thấy dịch vụ nào',
        'booking.freeSkinAnalysis': 'Bạn sẽ nhận được Phân Tích Da Miễn Phí!',
        'booking.freeSkinAnalysisOffer': 'Mỗi khách hàng đặt lịch sẽ được tặng dịch vụ Phân Tích Da Chuyên Sâu hoàn toàn miễn phí trước khi thực hiện liệu trình.',
        'booking.confirmation': 'Xác Nhận Thông Tin Đặt Lịch',
        'booking.location': 'Chi Nhánh:',
        'booking.services': 'Dịch Vụ:',
        'booking.totalDuration': 'Tổng Thời Gian:',
        'booking.totalPrice': 'Tổng Giá:',
        'booking.freeBadge': 'MIỄN PHÍ'
    };
    return fallbacks[key] || key;
}

// Subscribe to language changes
if (window.i18n) {
    window.i18n.subscribe((newLang) => {
        console.log('[Booking Modal] Language changed to:', newLang);
        // Re-render the current step with new language
        if (bookingStep > 0) {
            updateBookingUI();
        }
    });
}

/**
 * Load data from JSON files
 */
async function loadBookingData() {
    try {
        // Load services data
        const servicesResponse = await fetch('/assets/data/services.json');
        const servicesData = await servicesResponse.json();
        
        // Load locations data
        const locationsResponse = await fetch('/assets/data/locations.json');
        const locationsData = await locationsResponse.json();
        
        // Load staff data
        const staffResponse = await fetch('/assets/data/staff.json');
        const staffData = await staffResponse.json();
        
        // Process services data
        serviceCategories = servicesData.categories;
        allServices = servicesData.services;
        
        // Process staff data
        allStaff = staffData.filter(staff => staff.available !== false);
        
        // Store raw locations data (with bilingual names)
        locations = locationsData.locations.map(loc => ({
            id: loc.id,
            name: loc.name, // Keep as object {en: "...", vi: "..."}
            address: loc.address.full, // Keep as object
            lat: loc.googleMaps.coordinates.lat,
            lng: loc.googleMaps.coordinates.lng,
            phone: loc.phone,
            isPrimary: loc.isPrimary || false
        }));
        
        console.log('✅ Booking data loaded successfully');
        return true;
    } catch (error) {
        console.error('❌ Error loading booking data:', error);
        // Fallback to hardcoded data if JSON loading fails
        return false;
    }
}

// Helper function to get localized location name
function getLocationName(location) {
    const lang = getCurrentLanguage();
    return location.name[lang] || location.name.vi || location.name;
}

// Helper function to get localized address
function getLocationAddress(location) {
    const lang = getCurrentLanguage();
    return location.address[lang] || location.address.vi || location.address;
}


let isBookingModalInitialized = false;
let bookingModalHandlers = null; // Store handlers for cleanup

/**
 * Initialize booking modal functionality
 */
async function initBookingModal() {
    // Prevent double initialization
    if (isBookingModalInitialized) {
        console.log('⚠️ Booking modal already initialized - skipping duplicate init');
        return;
    }
    
    // Load data from JSON first
    await loadBookingData();
    
    isBookingModalInitialized = true;
    console.log('✅ Booking modal initialized successfully');
    
    // Modal functionality
    const modal = document.getElementById('booking-modal');
    const openModalBtns = document.querySelectorAll('[data-booking-modal-open]');
    const closeModalBtn = document.getElementById('close-booking-modal');

    const openModal = (preselectedLocation = null) => {
        if (!modal) return;
        modal.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        // Reset booking to step 1 when opening modal
        bookingStep = 1;
        
        // Priority: preselected > localStorage > none
        let selectedLocationId = preselectedLocation;
        
        // If no preselected location, check localStorage
        if (!selectedLocationId) {
            const savedLocation = localStorage.getItem('ivySelectedLocation');
            if (savedLocation) {
                selectedLocationId = savedLocation;
                console.log('[Booking Modal] Pre-selected location from localStorage:', selectedLocationId);
            }
        }
        
        // Set location if found
        if (selectedLocationId) {
            const location = locations.find(loc => loc.id === selectedLocationId);
            if (location) {
                bookingData.location = getLocationName(location);
                bookingData.locationId = location.id;
                console.log('[Booking Modal] Location pre-selected:', bookingData.location);
            }
        }
        
        updateBookingUI();
    };

    const closeModal = () => {
        if (!modal) return;
        modal.classList.remove('is-open');
        document.body.style.overflow = '';
    };

    const confirmCloseModal = () => {
        // Check if user has made any selections
        const hasData = bookingData.locationId || bookingData.services.length > 0 || 
                       bookingData.name || bookingData.phone;
        
        if (hasData) {
            // Show confirmation dialog with i18n
            const message = window.i18n ? window.i18n.t('booking.unsavedChanges') : 
                'Bạn có thông tin chưa hoàn tất. Bạn có chắc muốn đóng?';
            if (confirm(message)) {
                closeModal();
            }
        } else {
            closeModal();
        }
    };

    // Event handler functions (stored for potential cleanup)
    const handleModalOverlayClick = (e) => {
        if (e.target === modal) {
            confirmCloseModal();
        }
    };

    const handleEscapeKey = (e) => {
        if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) {
            confirmCloseModal();
        }
    };

    // Store handlers for potential cleanup
    bookingModalHandlers = {
        handleModalOverlayClick,
        handleEscapeKey
    };

    // Attach event listeners to all booking buttons
    openModalBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            openModal();
        });
    });

    if (closeModalBtn) {
        // Remove any existing listener first (prevent duplicates)
        closeModalBtn.removeEventListener('click', confirmCloseModal);
        closeModalBtn.addEventListener('click', confirmCloseModal);
    }

    // Close modal on overlay click
    if (modal) {
        modal.removeEventListener('click', handleModalOverlayClick);
        modal.addEventListener('click', handleModalOverlayClick);
    }

    // Close modal on ESC key
    document.removeEventListener('keydown', handleEscapeKey);
    document.addEventListener('keydown', handleEscapeKey);

    // Initialize booking UI
    if (document.getElementById('booking-steps-container')) {
        updateBookingUI();
    }
    
    // Make openModal globally accessible
    window.openBookingModalWithLocation = openModal;
}

/**
 * Update booking UI based on current step
 */
function updateBookingUI() {
    const stepContainer = document.getElementById('booking-steps-container');
    const indicator = document.getElementById('booking-step-indicator');
    const stepTitle = document.getElementById('booking-step-title');
    const currentStepDisplay = document.getElementById('booking-current-step');
    const nextButton = document.getElementById('booking-next-btn');
    const prevButton = document.getElementById('booking-prev-btn');

    if (!stepContainer) return;

    // Update step title
    let title = '';
    switch(bookingStep) {
        case 1: title = t('booking.step1Title'); break;
        case 2: title = t('booking.step2Title'); break;
        case 3: title = t('booking.step3Title'); break;
        case 4: title = t('booking.step4Title'); break;
        case 5: title = t('booking.step5Title'); break;
    }
    stepTitle.textContent = title;
    currentStepDisplay.textContent = bookingStep;

    // Update progress bar
    indicator.style.width = `${((bookingStep - 1) / (totalSteps - 1)) * 100}%`;
    
    // Add slide transition
    stepContainer.style.opacity = '0';
    stepContainer.style.transform = 'translateX(20px)';
    
    setTimeout(() => {
        // Clear old content
        stepContainer.innerHTML = '';
        
        // Render content based on step
        let content = '';
        
        // STEP 1: Location Selection with GPS
        if (bookingStep === 1) {
            content = `
                <div class="mb-6 p-4 rounded-xl bg-gradient-to-r from-spa-primary/10 to-spa-gold/10 border border-spa-primary/20">
                    <div class="flex items-start gap-3 mb-3">
                        <i class="material-icons text-spa-primary text-3xl">celebration</i>
                        <div class="flex-1">
                            <h4 class="font-montserrat font-semibold text-spa-ink text-base mb-2">${t('booking.newCustomerPromo')}</h4>
                            <p class="text-sm text-gray-700 leading-relaxed">${t('booking.freeSkinAnalysisOffer')}</p>
                        </div>
                    </div>
                    <label class="flex items-start gap-3 cursor-pointer p-3 rounded-lg bg-white/60 hover:bg-white transition-colors">
                        <input type="checkbox" id="first-time-checkbox" class="form-checkbox rounded border-gray-300 text-spa-primary focus:ring-spa-primary mt-0.5 flex-shrink-0" ${bookingData.isFirstTime ? 'checked' : ''} onchange="updateFirstTimeStatus()">
                        <span class="text-sm text-gray-700 leading-relaxed">${t('booking.firstTimeCheckbox')}</span>
                    </label>
                </div>
                
                <div class="space-y-6">
                    <div class="form-group">
                        <label class="form-label text-sm font-montserrat font-semibold text-spa-ink mb-3 flex items-center gap-2">
                            <i class="material-icons text-spa-primary text-xl">location_on</i>
                            ${t('booking.chooseBranchLabel')}
                        </label>
                        <div id="location-grid" class="grid md:grid-cols-2 gap-4">
                            ${locations.map(loc => {
                                const isSelected = bookingData.locationId === loc.id;
                                const locationName = getLocationName(loc);
                                const locationAddress = getLocationAddress(loc);
                                return `
                                <button type="button" 
                                    class="location-card p-4 rounded-xl border-2 ${isSelected ? 'border-spa-primary bg-spa-primary/5' : 'border-gray-200'} text-left transition-all hover:border-spa-primary hover:shadow-lg hover:scale-[1.02]"
                                    data-location-id="${loc.id}"
                                    onclick="selectLocation('${loc.id}')">
                                    <div class="flex items-start gap-3">
                                        <i class="material-icons text-spa-primary text-4xl">store</i>
                                        <div class="flex-1 min-w-0">
                                            <h4 class="font-montserrat font-semibold text-spa-ink text-base mb-2">${locationName}</h4>
                                            <p class="text-sm text-gray-600 flex items-start gap-2 leading-relaxed">
                                                <i class="material-icons text-base mt-0.5 flex-shrink-0">place</i>
                                                <span class="flex-1">${locationAddress}</span>
                                            </p>
                                        </div>
                                        ${isSelected ? '<i class="material-icons text-spa-primary text-2xl">check_circle</i>' : ''}
                                    </div>
                                </button>`;
                            }).join('')}
                        </div>
                    </div>
                    
                    <div class="p-4 bg-spa-subtle rounded-xl border border-spa-secondary/20">
                        <button type="button" onclick="useMyLocation()" class="w-full flex items-center justify-center gap-3 py-1 text-spa-primary hover:text-spa-primary-dark transition-colors">
                            <i class="material-icons text-xl">my_location</i>
                            <span class="font-montserrat font-medium text-sm">${window.i18n ? window.i18n.t('booking.findNearestLocation') : 'Chọn địa điểm gần tôi nhất'}</span>
                        </button>
                        <p class="text-xs text-gray-500 text-center mt-2">
                            ${window.i18n ? window.i18n.t('booking.locationPermissionInfo') : 'Cho phép trình duyệt truy cập vị trí của bạn để tìm chi nhánh gần nhất'}
                        </p>
                        <p class="text-xs text-gray-400 text-center italic mt-1">
                            ${window.i18n ? window.i18n.t('booking.orSelectManually') : 'hoặc chọn chi nhánh thủ công bên dưới'}
                        </p>
                    </div>
                </div>
            `;
        }
        
        // STEP 2: Service Category Filter & Multi-Service Selection
        else if (bookingStep === 2) {
            const selectedFilter = bookingData.categoryFilter;
            
            // Filter services based on search and category
            let filteredServices = allServices;
            
            // Apply category filter
            if (selectedFilter) {
                filteredServices = filteredServices.filter(service => service.categoryId === selectedFilter);
            }
            
            // Apply search filter
            if (searchQuery.trim()) {
                const query = searchQuery.toLowerCase();
                filteredServices = filteredServices.filter(service => {
                    const nameVi = (service.name.vi || '').toLowerCase();
                    const nameEn = (service.name.en || '').toLowerCase();
                    const descVi = (service.description?.vi || '').toLowerCase();
                    const descEn = (service.description?.en || '').toLowerCase();
                    return nameVi.includes(query) || nameEn.includes(query) || 
                           descVi.includes(query) || descEn.includes(query);
                });
            }
            
            // Get service name helper
            const getServiceName = (service) => service.name[currentLanguage] || service.name.vi;
            const getCategoryName = (catId) => {
                const cat = serviceCategories.find(c => c.id === catId);
                return cat ? (cat.name[currentLanguage] || cat.name.vi) : '';
            };
            const formatPrice = (service) => {
                if (service.isFree || service.price === 0) {
                    return t('common.free');
                }
                if (service.priceMax) {
                    return `$${service.price} - $${service.priceMax}`;
                }
                if (service.priceNote) {
                    const note = service.priceNote[getCurrentLanguage()] || service.priceNote.vi;
                    return `${note} $${service.price}`;
                }
                return `$${service.price}`;
            };
            const formatDuration = (minutes) => {
                if (!minutes || minutes === 0) return '';
                return `${minutes} ${t('common.min')}`;
            };
                
            content = `
                <div class="space-y-4">
                    <!-- Search Box -->
                    <div class="form-group">
                        <label class="form-label text-sm font-montserrat font-semibold text-spa-ink mb-2 flex items-center gap-2">
                            <i class="material-icons text-spa-primary text-xl">search</i>
                            ${t('booking.searchServices')}
                        </label>
                        <div class="relative">
                            <input type="text" 
                                id="service-search-input"
                                placeholder="${t('booking.searchPlaceholder')}"
                                value="${searchQuery}"
                                oninput="handleServiceSearch(this.value)"
                                class="w-full px-4 py-3 pl-12 pr-10 text-sm bg-gray-50 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-spa-primary focus:border-spa-primary transition-all duration-300">
                            <i class="material-icons absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl">search</i>
                            ${searchQuery ? `
                                <button type="button" onclick="clearServiceSearch()" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-spa-primary transition-colors">
                                    <i class="material-icons text-xl">close</i>
                                </button>
                            ` : ''}
                        </div>
                        ${searchQuery ? `
                            <p class="text-xs text-gray-500 mt-2">
                                ${t('booking.foundResults', { count: filteredServices.length })}
                            </p>
                        ` : ''}
                    </div>
                    
                    <!-- Category Filter - Collapsible -->
                    <div class="form-group">
                        <button type="button" 
                            onclick="toggleFilterExpanded()"
                            class="w-full flex items-center justify-between text-sm font-montserrat font-semibold text-spa-ink mb-3 p-3 rounded-xl bg-spa-subtle hover:bg-spa-primary/10 transition-colors">
                            <span class="flex items-center gap-2">
                                <i class="material-icons text-spa-primary text-xl">filter_list</i>
                                ${t('booking.filterByCategory')}
                                ${selectedFilter ? `<span class="text-xs bg-spa-primary text-white px-2 py-0.5 rounded-full">${getCategoryName(selectedFilter)}</span>` : ''}
                            </span>
                            <i class="material-icons text-gray-500 transition-transform ${isFilterExpanded ? 'rotate-180' : ''}" id="filter-expand-icon">expand_more</i>
                        </button>
                        
                        <div id="category-filter-panel" class="overflow-hidden transition-all duration-300 ${isFilterExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}">
                            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 pt-2">
                                <!-- All Services Option -->
                                <button type="button"
                                    class="category-filter-btn px-2 py-2 rounded-lg border ${!selectedFilter ? 'border-spa-primary bg-spa-primary/10' : 'border-gray-200'} text-center transition-all hover:border-spa-primary"
                                    onclick="clearCategoryFilter()">
                                    <i class="material-icons text-spa-primary text-lg mb-0.5 block">apps</i>
                                    <p class="font-montserrat font-medium text-xs text-spa-ink leading-tight">${t('booking.allServices')}</p>
                                </button>
                                
                                ${serviceCategories.map(cat => {
                                    const isActive = selectedFilter === cat.id;
                                    const catName = cat.name[currentLanguage] || cat.name.vi;
                                    return `
                                    <button type="button"
                                        class="category-filter-btn px-2 py-2 rounded-lg border ${isActive ? 'border-spa-primary bg-spa-primary/10' : 'border-gray-200'} text-center transition-all hover:border-spa-primary"
                                        onclick="filterByCategory('${cat.id}')">
                                        <i class="material-icons text-spa-primary text-lg mb-0.5 block">${cat.icon}</i>
                                        <p class="font-montserrat font-medium text-xs text-spa-ink leading-tight">${catName}</p>
                                    </button>
                                `;
                                }).join('')}
                            </div>
                        </div>
                    </div>
                    
                    <!-- Multi-Select Services -->
                    <div class="form-group">
                        <label class="form-label text-sm font-montserrat font-semibold text-spa-ink mb-4 block">
                            ${t('booking.selectService')} 
                            <span class="text-xs font-normal text-gray-500 ml-2">(${t('booking.selectOneOrMore')})</span>
                        </label>
                        
                        ${bookingData.services.length > 0 ? `
                        <div class="mb-4 p-4 rounded-xl bg-spa-primary/5 border border-spa-primary/20">
                            <div class="flex items-center justify-between mb-2">
                                <span class="font-montserrat font-semibold text-sm text-spa-ink">
                                    ${t('booking.selectedServices')}: ${bookingData.services.length}
                                </span>
                                <button type="button" onclick="clearAllServices()" class="text-xs text-spa-primary hover:text-spa-primary-dark font-medium">
                                    ${t('booking.clearAll')}
                                </button>
                            </div>
                            <div id="selected-services-badges" class="flex flex-wrap gap-2">
                                ${bookingData.selectedServices.map(service => `
                                    <span class="inline-flex items-center gap-2 px-3 py-1.5 bg-white rounded-lg border border-spa-primary text-sm">
                                        <span class="font-futura text-spa-ink">${getServiceName(service)}</span>
                                        <button type="button" onclick="toggleService('${service.id}')" class="text-spa-primary hover:text-red-500 transition-colors">
                                            <i class="material-icons text-base">close</i>
                                        </button>
                                    </span>
                                `).join('')}
                            </div>
                        </div>
                        ` : ''}
                        
                        <div id="services-list" class="space-y-2 max-h-[320px] overflow-y-auto pr-2 custom-scrollbar">
                            ${filteredServices.map(service => {
                                const isSelected = bookingData.services.includes(service.id);
                                const serviceName = getServiceName(service);
                                const categoryName = getCategoryName(service.categoryId);
                                const price = formatPrice(service);
                                const duration = formatDuration(service.duration);
                                const category = serviceCategories.find(c => c.id === service.categoryId);
                                const categoryIcon = category ? category.icon : 'spa';
                                const isFreeService = service.isFree || service.price === 0;
                                
                                return `
                                <button type="button"
                                    class="service-card w-full p-3 rounded-lg border ${isSelected ? 'border-spa-primary bg-spa-primary/5' : isFreeService ? 'border-spa-gold bg-spa-gold/10' : 'border-gray-200'} text-left transition-all hover:border-spa-primary hover:shadow-sm"
                                    data-service-id="${service.id}"
                                    onclick="toggleService('${service.id}')">
                                    <div class="flex items-center gap-3">
                                        <!-- Service Image / Category Icon -->
                                        <div class="flex-shrink-0">
                                            ${service.image ? `
                                                <img src="${service.image}" alt="${serviceName}" 
                                                    class="w-12 h-12 rounded-lg object-cover ${isFreeService ? 'ring-2 ring-spa-gold' : ''}"
                                                    onerror="this.onerror=null; this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                                <div class="w-12 h-12 rounded-lg ${isFreeService ? 'bg-gradient-to-br from-spa-gold to-amber-400' : 'bg-spa-primary/10'} items-center justify-center hidden">
                                                    <i class="material-icons ${isFreeService ? 'text-white' : 'text-spa-primary'} text-2xl">${categoryIcon}</i>
                                                </div>
                                            ` : `
                                                <div class="w-12 h-12 rounded-lg ${isFreeService ? 'bg-gradient-to-br from-spa-gold to-amber-400' : 'bg-spa-primary/10'} flex items-center justify-center">
                                                    <i class="material-icons ${isFreeService ? 'text-white' : 'text-spa-primary'} text-2xl">${categoryIcon}</i>
                                                </div>
                                            `}
                                        </div>
                                        
                                        <div class="flex-1 min-w-0">
                                            <div class="flex items-center justify-between gap-2 mb-0.5">
                                                <h4 class="font-montserrat font-semibold text-spa-ink text-sm leading-tight">${serviceName}</h4>
                                                <!-- Checkbox moved to right -->
                                                <div class="w-6 h-6 rounded-full ${isSelected ? 'bg-spa-primary' : 'bg-gray-200'} flex items-center justify-center transition-colors flex-shrink-0">
                                                    <i class="material-icons text-white text-base">${isSelected ? 'check' : 'add'}</i>
                                                </div>
                                            </div>
                                            <!-- Category, Duration, Price on ONE row -->
                                            <div class="flex items-center gap-2 text-xs flex-wrap">
                                                <span class="text-gray-500 max-w-[140px] truncate flex-shrink-0" title="${categoryName}">${categoryName}</span>
                                                ${duration ? `
                                                    <span class="text-gray-400">•</span>
                                                    <span class="flex items-center gap-0.5 text-gray-600">
                                                        <i class="material-icons text-sm">schedule</i>
                                                        ${duration}
                                                    </span>
                                                ` : ''}
                                                <span class="text-gray-400">•</span>
                                                <span class="font-semibold ${isFreeService ? 'text-spa-gold' : 'text-spa-primary'}">${price}</span>
                                                ${service.isBestSeller ? '<span class="text-gray-400">•</span><span class="text-xs bg-spa-gold text-white px-1.5 py-0.5 rounded font-medium whitespace-nowrap">Best</span>' : ''}
                                                ${isFreeService ? '<span class="text-gray-400">•</span><span class="text-xs bg-spa-gold text-white px-1.5 py-0.5 rounded font-medium">' + (currentLanguage === 'en' ? 'FREE' : 'MIỄN PHÍ') + '</span>' : ''}
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            `;
                            }).join('')}
                            
                            ${filteredServices.length === 0 ? `
                                <div class="text-center py-12">
                                    <i class="material-icons text-gray-300 text-6xl mb-4">search_off</i>
                                    <p class="text-gray-500 font-futura">${currentLanguage === 'en' ? 'No services found' : 'Không tìm thấy dịch vụ nào'}</p>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        }
        
        // STEP 3: Staff & DateTime
        else if (bookingStep === 3) {
            const today = new Date();
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            const nextWeek = new Date(today);
            nextWeek.setDate(nextWeek.getDate() + 7);
            
            const formatDate = (date) => date.toISOString().split('T')[0];
            const formatDisplayDate = (date) => {
                const day = date.getDate().toString().padStart(2, '0');
                const month = (date.getMonth() + 1).toString().padStart(2, '0');
                return `${day}/${month}`;
            };
            
            content = `
                <div class="space-y-4">
                    <div class="form-group">
                        <label for="select-staff" class="form-label text-sm font-montserrat font-medium text-spa-ink mb-2 block">Chọn Chuyên Viên</label>
                        <select id="select-staff" class="form-select w-full">
                            <option value="any" selected>Bất kỳ (Tự động chọn chuyên viên phù hợp)</option>
                            ${renderStaffOptions()}
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label text-sm font-montserrat font-medium text-spa-ink mb-2 block">Chọn Nhanh Ngày</label>
                        <div class="grid grid-cols-4 gap-2 mb-2">
                            <button type="button" onclick="quickSelectDate('${formatDate(today)}')" 
                                class="quick-date-btn py-2 px-3 rounded-lg border-2 border-gray-200 text-sm font-montserrat font-medium transition-all hover:border-spa-primary hover:bg-spa-subtle">
                                <div class="text-xs text-gray-500">Hôm nay</div>
                                <div class="text-spa-ink">${formatDisplayDate(today)}</div>
                            </button>
                            <button type="button" onclick="quickSelectDate('${formatDate(tomorrow)}')" 
                                class="quick-date-btn py-2 px-3 rounded-lg border-2 border-gray-200 text-sm font-montserrat font-medium transition-all hover:border-spa-primary hover:bg-spa-subtle">
                                <div class="text-xs text-gray-500">Ngày mai</div>
                                <div class="text-spa-ink">${formatDisplayDate(tomorrow)}</div>
                            </button>
                            <button type="button" onclick="quickSelectDate('${formatDate(nextWeek)}')" 
                                class="quick-date-btn py-2 px-3 rounded-lg border-2 border-gray-200 text-sm font-montserrat font-medium transition-all hover:border-spa-primary hover:bg-spa-subtle">
                                <div class="text-xs text-gray-500">Tuần sau</div>
                                <div class="text-spa-ink">${formatDisplayDate(nextWeek)}</div>
                            </button>
                            <button type="button" onclick="showDatePicker()" 
                                class="quick-date-btn py-2 px-3 rounded-lg border-2 border-gray-200 text-sm font-montserrat font-medium transition-all hover:border-spa-primary hover:bg-spa-subtle">
                                <i class="material-icons text-lg text-spa-primary">calendar_today</i>
                                <div class="text-xs text-gray-500 mt-0.5">Ngày khác</div>
                            </button>
                        </div>
                        <input type="date" id="select-date" class="form-input w-full hidden" min="${formatDate(today)}" onchange="updateDateSelection()">
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label text-sm font-montserrat font-medium text-spa-ink mb-2 block">Chọn Nhanh Thời Điểm</label>
                        <div class="grid grid-cols-5 gap-2 mb-2">
                            <button type="button" onclick="quickSelectTime('morning')" 
                                class="quick-time-btn py-3 rounded-lg border-2 border-gray-200 text-center transition-all hover:border-spa-primary hover:bg-spa-subtle">
                                <i class="material-icons text-2xl text-spa-primary">wb_sunny</i>
                                <div class="text-xs font-montserrat font-medium text-spa-ink mt-1">Sáng</div>
                                <div class="text-xs text-gray-500">8-11h</div>
                            </button>
                            <button type="button" onclick="quickSelectTime('noon')" 
                                class="quick-time-btn py-3 rounded-lg border-2 border-gray-200 text-center transition-all hover:border-spa-primary hover:bg-spa-subtle">
                                <i class="material-icons text-2xl text-spa-primary">light_mode</i>
                                <div class="text-xs font-montserrat font-medium text-spa-ink mt-1">Trưa</div>
                                <div class="text-xs text-gray-500">11-14h</div>
                            </button>
                            <button type="button" onclick="quickSelectTime('afternoon')" 
                                class="quick-time-btn py-3 rounded-lg border-2 border-gray-200 text-center transition-all hover:border-spa-primary hover:bg-spa-subtle">
                                <i class="material-icons text-2xl text-spa-primary">wb_twilight</i>
                                <div class="text-xs font-montserrat font-medium text-spa-ink mt-1">Chiều</div>
                                <div class="text-xs text-gray-500">14-17h</div>
                            </button>
                            <button type="button" onclick="quickSelectTime('evening')" 
                                class="quick-time-btn py-3 rounded-lg border-2 border-gray-200 text-center transition-all hover:border-spa-primary hover:bg-spa-subtle">
                                <i class="material-icons text-2xl text-spa-primary">nights_stay</i>
                                <div class="text-xs font-montserrat font-medium text-spa-ink mt-1">Tối</div>
                                <div class="text-xs text-gray-500">17-20h</div>
                            </button>
                            <button type="button" onclick="showTimePicker()" 
                                class="quick-time-btn py-3 rounded-lg border-2 border-gray-200 text-center transition-all hover:border-spa-primary hover:bg-spa-subtle">
                                <i class="material-icons text-2xl text-spa-primary">schedule</i>
                                <div class="text-xs font-montserrat font-medium text-spa-ink mt-1">Giờ khác</div>
                            </button>
                        </div>
                        <select id="select-time" class="form-select w-full hidden" onchange="updateTimeSelection()">
                            <option value="">-- Chọn giờ cụ thể --</option>
                            <optgroup label="Sáng (8-11h)">
                                <option value="8:00">08:00</option>
                                <option value="8:30">08:30</option>
                                <option value="9:00">09:00</option>
                                <option value="9:30">09:30</option>
                                <option value="10:00">10:00</option>
                                <option value="10:30">10:30</option>
                                <option value="11:00">11:00</option>
                            </optgroup>
                            <optgroup label="Trưa (11-14h)">
                                <option value="11:30">11:30</option>
                                <option value="12:00">12:00</option>
                                <option value="12:30">12:30</option>
                                <option value="13:00">13:00</option>
                                <option value="13:30">13:30</option>
                                <option value="14:00">14:00</option>
                            </optgroup>
                            <optgroup label="Chiều (14-17h)">
                                <option value="14:30">14:30</option>
                                <option value="15:00">15:00</option>
                                <option value="15:30">15:30</option>
                                <option value="16:00">16:00</option>
                                <option value="16:30">16:30</option>
                                <option value="17:00">17:00</option>
                            </optgroup>
                            <optgroup label="Tối (17-20h)">
                                <option value="17:30">17:30</option>
                                <option value="18:00">18:00</option>
                                <option value="18:30">18:30</option>
                                <option value="19:00">19:00</option>
                                <option value="19:30">19:30</option>
                                <option value="20:00">20:00</option>
                            </optgroup>
                        </select>
                    </div>
                </div>
            `;
        }
        
        // STEP 4: Personal Info
        else if (bookingStep === 4) {
            content = `
                <div class="space-y-4">
                    <div class="form-group">
                        <label for="input-name" class="form-label text-sm font-montserrat font-semibold text-spa-ink mb-2 block">Họ và Tên *</label>
                        <input type="text" id="input-name" class="form-input w-full py-3 px-4" placeholder="VD: Nguyễn Văn A" value="${bookingData.name || ''}">
                    </div>
                    <div class="form-group">
                        <label for="input-phone" class="form-label text-sm font-montserrat font-semibold text-spa-ink mb-2 block">Số Điện Thoại *</label>
                        <input type="tel" id="input-phone" class="form-input w-full py-3 px-4" placeholder="VD: 0912345678" value="${bookingData.phone || ''}">
                    </div>
                    
                    <!-- GDPR Consent Checkbox -->
                    <div class="form-group mt-6 p-4 bg-spa-subtle rounded-lg border border-spa-secondary/20">
                        <label class="flex items-start gap-3 cursor-pointer group">
                            <input type="checkbox" id="booking-consent" class="mt-1 w-5 h-5 text-spa-primary border-gray-300 rounded focus:ring-spa-primary focus:ring-2" ${bookingData.consent ? 'checked' : ''} required>
                            <span class="font-futura text-sm text-spa-ink leading-relaxed">
                                ${t('consent.bookingAgree')} 
                                <a href="/privacy-policy.html" target="_blank" class="text-spa-primary hover:underline font-montserrat font-semibold">
                                    ${t('consent.bookingPrivacy')} ${t('privacy.policyLink')}
                                </a>
                            </span>
                        </label>
                    </div>
                </div>
            `;
        }
        
        // STEP 5: Confirmation
        else if (bookingStep === totalSteps) {
            // Helper functions for display
            const getServiceName = (service) => service.name[currentLanguage] || service.name.vi;
            const formatPrice = (service) => {
                if (service.isFree || service.price === 0) return currentLanguage === 'en' ? 'Free' : 'Miễn phí';
                if (service.priceMax) return `$${service.price} - $${service.priceMax}`;
                return `$${service.price}`;
            };
            const formatDuration = (minutes) => {
                if (!minutes || minutes === 0) return '';
                return `${minutes} ${currentLanguage === 'en' ? 'min' : 'phút'}`;
            };
            
            // Calculate total
            let totalDuration = 0;
            let totalPrice = 0;
            bookingData.selectedServices.forEach(service => {
                totalDuration += service.duration || 0;
                if (!service.isFree && service.price) {
                    totalPrice += service.price;
                }
            });
                
            content = `
                <div class="space-y-6">
                    ${bookingData.isFirstTime ? `
                    <div class="p-5 rounded-xl bg-gradient-to-r from-spa-primary/10 to-spa-gold/10 border border-spa-primary/20 text-center">
                        <i class="material-icons text-spa-primary text-4xl mb-3">card_giftcard</i>
                        <p class="font-montserrat font-semibold text-spa-ink text-base">🎉 ${t('booking.freeSkinAnalysis')}</p>
                    </div>
                    ` : ''}
                    
                    <div class="p-6 rounded-xl bg-spa-subtle border border-spa-secondary/20">
                        <h4 class="font-playfair font-semibold text-2xl text-spa-ink mb-5 text-center pb-3 border-b border-gray-200">
                            ${t('booking.confirmation')}
                        </h4>
                        <div class="space-y-4">
                            <div class="flex justify-between items-start py-2 border-b border-gray-200">
                                <span class="font-montserrat font-semibold text-sm text-gray-600 min-w-[120px]">
                                    ${t('booking.location')}
                                </span>
                                <span class="font-futura text-spa-ink text-right flex-1 text-base">${bookingData.location}</span>
                            </div>
                            
                            <div class="py-2 border-b border-gray-200">
                                <span class="font-montserrat font-semibold text-sm text-gray-600 mb-2 block">
                                    ${t('booking.services')} (${bookingData.selectedServices.length})
                                </span>
                                <div class="space-y-2">
                                    ${bookingData.selectedServices.map(service => `
                                        <div class="flex justify-between items-start gap-4 pl-4 py-2 bg-white rounded-lg">
                                            <div class="flex-1">
                                                <p class="font-futura text-spa-ink text-sm font-medium">${getServiceName(service)}</p>
                                                <div class="flex items-center gap-3 mt-1 text-xs text-gray-500">
                                                    ${service.duration ? `<span>${formatDuration(service.duration)}</span>` : ''}
                                                    <span class="text-spa-primary font-semibold">${formatPrice(service)}</span>
                                                </div>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                            
                            <div class="flex justify-between items-start py-2 border-b border-gray-200 bg-spa-primary/5 px-4 rounded-lg">
                                <span class="font-montserrat font-semibold text-sm text-gray-600">
                                    ${t('booking.totalDuration')}
                                </span>
                                <span class="font-futura text-spa-ink font-semibold text-base">${formatDuration(totalDuration)}</span>
                            </div>
                            
                            <div class="flex justify-between items-start py-2 border-b border-gray-200 bg-spa-primary/5 px-4 rounded-lg">
                                <span class="font-montserrat font-semibold text-sm text-gray-600">
                                    ${t('booking.totalPrice')}
                                </span>
                                <span class="font-futura text-spa-primary font-bold text-lg">$${totalPrice}</span>
                            </div>                            <div class="flex justify-between items-start py-2 border-b border-gray-200">
                                <span class="font-montserrat font-semibold text-sm text-gray-600 min-w-[120px]">
                                    ${currentLanguage === 'en' ? 'Specialist:' : 'Chuyên Viên:'}
                                </span>
                                <span class="font-futura text-spa-ink flex-1 text-right text-base">${bookingData.staff}</span>
                            </div>
                            <div class="flex justify-between items-start py-2 border-b border-gray-200">
                                <span class="font-montserrat font-semibold text-sm text-gray-600 min-w-[120px]">
                                    ${currentLanguage === 'en' ? 'Date/Time:' : 'Ngày/Giờ:'}
                                </span>
                                <span class="font-futura text-spa-ink flex-1 text-right text-base">${bookingData.date} - ${bookingData.time}</span>
                            </div>
                            <div class="flex justify-between items-start py-2 border-b border-gray-200">
                                <span class="font-montserrat font-semibold text-sm text-gray-600 min-w-[120px]">
                                    ${currentLanguage === 'en' ? 'Name:' : 'Họ Tên:'}
                                </span>
                                <span class="font-futura text-spa-ink flex-1 text-right text-base">${bookingData.name}</span>
                            </div>
                            <div class="flex justify-between items-start py-2">
                                <span class="font-montserrat font-semibold text-sm text-gray-600 min-w-[120px]">
                                    ${currentLanguage === 'en' ? 'Phone:' : 'SĐT:'}
                                </span>
                                <span class="font-futura text-spa-ink flex-1 text-right text-base">${bookingData.phone}</span>
                            </div>
                        </div>
                    </div>
                    <div class="text-center p-3 bg-white rounded-xl border border-spa-secondary/20">
                        <div class="flex items-center justify-center gap-2 text-spa-secondary">
                            <i class="material-icons text-xl">info</i>
                            <p class="font-futura text-sm text-gray-600">
                                ${currentLanguage === 'en' ? 'IVY Spa will contact you for confirmation within 30 minutes' : 'IVY Spa sẽ liên hệ xác nhận trong vòng 30 phút'}
                            </p>
                        </div>
                    </div>
                </div>
            `;
        }
        
        stepContainer.innerHTML = content;

        // Animate in
        setTimeout(() => {
            stepContainer.style.opacity = '1';
            stepContainer.style.transform = 'translateX(0)';
        }, 50);
    }, 200);

    // Handle navigation buttons
    if (prevButton) {
        prevButton.style.display = bookingStep > 1 && bookingStep < totalSteps ? 'inline-flex' : 'none';
    }
    
    if (nextButton) {
        if (bookingStep === totalSteps) {
            nextButton.innerHTML = `<i class="material-icons mr-2">check_circle</i> ${t('booking.booking').toUpperCase()}`;
        } else {
            nextButton.innerHTML = `${t('booking.next').toUpperCase()} <i class="material-icons ml-2">arrow_forward</i>`;
        }
    }
}

// Helper functions for UI interactions
function selectLocation(locationId) {
    // Find the location object
    const location = locations.find(loc => loc.id === locationId);
    if (!location) return;
    
    bookingData.locationId = locationId;
    bookingData.location = getLocationName(location); // Get localized name
    
    // Visual feedback - update all location cards
    document.querySelectorAll('.location-card').forEach(card => {
        card.classList.remove('border-spa-primary', 'bg-spa-subtle');
        if (card.dataset.locationId === locationId) {
            card.classList.add('border-spa-primary', 'bg-spa-subtle');
        }
    });
    
    // Auto advance after selection
    setTimeout(() => handleNextStep(), 500);
}

/**
 * Filter services by category
 */
function filterByCategory(categoryId) {
    // Toggle filter - if clicking same category, clear it
    if (bookingData.categoryFilter === categoryId) {
        bookingData.categoryFilter = '';
    } else {
        bookingData.categoryFilter = categoryId;
    }
    // Update services list without full re-render
    updateServicesListOnly();
}

/**
 * Clear category filter
 */
function clearCategoryFilter() {
    bookingData.categoryFilter = '';
    // Update services list without full re-render
    updateServicesListOnly();
}

/**
 * Toggle service selection (multi-select)
 */
function toggleService(serviceId) {
    const index = bookingData.services.indexOf(serviceId);
    
    if (index > -1) {
        // Remove service
        bookingData.services.splice(index, 1);
        const serviceIndex = bookingData.selectedServices.findIndex(s => s.id === serviceId);
        if (serviceIndex > -1) {
            bookingData.selectedServices.splice(serviceIndex, 1);
        }
    } else {
        // Add service
        bookingData.services.push(serviceId);
        const serviceObj = allServices.find(s => s.id === serviceId);
        if (serviceObj) {
            bookingData.selectedServices.push(serviceObj);
        }
    }
    
    // Update only the services list to avoid flashing
    updateServicesListOnly();
}

/**
 * Update only the services list without re-rendering entire step
 * This prevents flashing when toggling services
 */
function updateServicesListOnly() {
    const servicesList = document.getElementById('services-list');
    const selectedBadges = document.querySelector('.bg-spa-primary\\/5.border-spa-primary\\/20');
    
    if (!servicesList) return;
    
    // Get current filter and search state
    const selectedFilter = bookingData.categoryFilter;
    let filteredServices = allServices;
    
    // Apply category filter
    if (selectedFilter) {
        filteredServices = filteredServices.filter(service => service.categoryId === selectedFilter);
    }
    
    // Apply search filter
    if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        filteredServices = filteredServices.filter(service => {
            const nameVi = (service.name.vi || '').toLowerCase();
            const nameEn = (service.name.en || '').toLowerCase();
            const descVi = (service.description?.vi || '').toLowerCase();
            const descEn = (service.description?.en || '').toLowerCase();
            return nameVi.includes(query) || nameEn.includes(query) || 
                   descVi.includes(query) || descEn.includes(query);
        });
    }
    
    // Helper functions
    const getServiceName = (service) => service.name[currentLanguage] || service.name.vi;
    const getCategoryName = (catId) => {
        const cat = serviceCategories.find(c => c.id === catId);
        return cat ? (cat.name[currentLanguage] || cat.name.vi) : '';
    };
    const formatPrice = (service) => {
        if (service.isFree || service.price === 0) {
            return currentLanguage === 'en' ? 'Free' : 'Miễn phí';
        }
        if (service.priceMax) {
            return `$${service.price} - $${service.priceMax}`;
        }
        if (service.priceNote) {
            const note = service.priceNote[currentLanguage] || service.priceNote.vi;
            return `${note} $${service.price}`;
        }
        return `$${service.price}`;
    };
    const formatDuration = (minutes) => {
        if (!minutes || minutes === 0) return '';
        return `${minutes} ${currentLanguage === 'en' ? 'min' : 'phút'}`;
    };
    
    // Update services list
    servicesList.innerHTML = filteredServices.map(service => {
        const isSelected = bookingData.services.includes(service.id);
        const serviceName = getServiceName(service);
        const categoryName = getCategoryName(service.categoryId);
        const price = formatPrice(service);
        const duration = formatDuration(service.duration);
        const category = serviceCategories.find(c => c.id === service.categoryId);
        const categoryIcon = category ? category.icon : 'spa';
        const isFreeService = service.isFree || service.price === 0;
        
        return `
        <button type="button"
            class="service-card w-full p-3 rounded-lg border ${isSelected ? 'border-spa-primary bg-spa-primary/5' : isFreeService ? 'border-spa-gold bg-spa-gold/10' : 'border-gray-200'} text-left transition-all hover:border-spa-primary hover:shadow-sm"
            data-service-id="${service.id}"
            onclick="toggleService('${service.id}')">
            <div class="flex items-center gap-3">
                <!-- Service Image / Category Icon -->
                <div class="flex-shrink-0">
                    ${service.image ? `
                        <img src="${service.image}" alt="${serviceName}" 
                            class="w-12 h-12 rounded-lg object-cover ${isFreeService ? 'ring-2 ring-spa-gold' : ''}"
                            onerror="this.onerror=null; this.style.display='none'; this.nextElementSibling.style.display='flex';">
                        <div class="w-12 h-12 rounded-lg ${isFreeService ? 'bg-gradient-to-br from-spa-gold to-amber-400' : 'bg-spa-primary/10'} items-center justify-center hidden">
                            <i class="material-icons ${isFreeService ? 'text-white' : 'text-spa-primary'} text-2xl">${categoryIcon}</i>
                        </div>
                    ` : `
                        <div class="w-12 h-12 rounded-lg ${isFreeService ? 'bg-gradient-to-br from-spa-gold to-amber-400' : 'bg-spa-primary/10'} flex items-center justify-center">
                            <i class="material-icons ${isFreeService ? 'text-white' : 'text-spa-primary'} text-2xl">${categoryIcon}</i>
                        </div>
                    `}
                </div>
                
                <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between gap-2 mb-0.5">
                        <h4 class="font-montserrat font-semibold text-spa-ink text-sm leading-tight">${serviceName}</h4>
                        <!-- Checkbox moved to right -->
                        <div class="w-6 h-6 rounded-full ${isSelected ? 'bg-spa-primary' : 'bg-gray-200'} flex items-center justify-center transition-colors flex-shrink-0">
                            <i class="material-icons text-white text-base">${isSelected ? 'check' : 'add'}</i>
                        </div>
                    </div>
                    <!-- Category, Duration, Price on ONE row -->
                    <div class="flex items-center gap-2 text-xs flex-wrap">
                        <span class="text-gray-500">${categoryName}</span>
                        ${duration ? `
                            <span class="text-gray-400">•</span>
                            <span class="flex items-center gap-0.5 text-gray-600">
                                <i class="material-icons text-sm">schedule</i>
                                ${duration}
                            </span>
                        ` : ''}
                        <span class="text-gray-400">•</span>
                        <span class="font-semibold ${isFreeService ? 'text-spa-gold' : 'text-spa-primary'}">${price}</span>
                        ${service.isBestSeller ? '<span class="text-gray-400">•</span><span class="text-xs bg-spa-gold text-white px-1.5 py-0.5 rounded font-medium whitespace-nowrap">Best</span>' : ''}
                        ${isFreeService ? '<span class="text-gray-400">•</span><span class="text-xs bg-spa-gold text-white px-1.5 py-0.5 rounded font-medium">' + (currentLanguage === 'en' ? 'FREE' : 'MIỄN PHÍ') + '</span>' : ''}
                    </div>
                </div>
            </div>
        </button>
        `;
    }).join('') || `
        <div class="text-center py-12">
            <i class="material-icons text-gray-300 text-6xl mb-4">search_off</i>
            <p class="text-gray-500 font-futura">${currentLanguage === 'en' ? 'No services found' : 'Không tìm thấy dịch vụ nào'}</p>
        </div>
    `;
    
    // Update selected badges if container exists
    const badgesContainer = document.getElementById('selected-services-badges');
    if (badgesContainer) {
        const parent = badgesContainer.closest('.bg-spa-primary\\/5');
        if (parent) {
            // Hide container if no services selected
            if (bookingData.services.length === 0) {
                parent.style.display = 'none';
            } else {
                parent.style.display = 'block';
                parent.querySelector('.font-montserrat.font-semibold').textContent = 
                    `${currentLanguage === 'en' ? 'Selected Services' : 'Dịch Vụ Đã Chọn'}: ${bookingData.services.length}`;
                
                badgesContainer.innerHTML = bookingData.selectedServices.map(service => `
                    <span class="inline-flex items-center gap-2 px-3 py-1.5 bg-white rounded-lg border border-spa-primary text-sm">
                        <span class="font-futura text-spa-ink">${getServiceName(service)}</span>
                        <button type="button" onclick="toggleService('${service.id}')" class="text-spa-primary hover:text-red-500 transition-colors">
                            <i class="material-icons text-base">close</i>
                        </button>
                    </span>
                `).join('');
            }
        }
    }
}

/**
 * Handle service search input
 */
function handleServiceSearch(value) {
    searchQuery = value;
    updateServicesListOnly();
    
    // Update search result count
    const searchInput = document.getElementById('service-search-input');
    if (searchInput) {
        const resultsCount = document.querySelector('.text-xs.text-gray-500');
        if (value.trim()) {
            let filteredCount = allServices.filter(service => {
                const nameVi = (service.name.vi || '').toLowerCase();
                const nameEn = (service.name.en || '').toLowerCase();
                const descVi = (service.description?.vi || '').toLowerCase();
                const descEn = (service.description?.en || '').toLowerCase();
                const query = value.toLowerCase();
                return nameVi.includes(query) || nameEn.includes(query) || 
                       descVi.includes(query) || descEn.includes(query);
            }).length;
            
            // Update clear button visibility
            const parent = searchInput.parentElement;
            const clearBtn = parent.querySelector('button[onclick="clearServiceSearch()"]');
            if (!clearBtn) {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.onclick = clearServiceSearch;
                btn.className = 'absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-spa-primary transition-colors';
                btn.innerHTML = '<i class="material-icons text-xl">close</i>';
                parent.appendChild(btn);
            }
        } else {
            const parent = searchInput.parentElement;
            const clearBtn = parent.querySelector('button[onclick="clearServiceSearch()"]');
            if (clearBtn) clearBtn.remove();
        }
    }
}

/**
 * Clear service search
 */
function clearServiceSearch() {
    searchQuery = '';
    const searchInput = document.getElementById('service-search-input');
    if (searchInput) {
        searchInput.value = '';
        const parent = searchInput.parentElement;
        const clearBtn = parent.querySelector('button[onclick="clearServiceSearch()"]');
        if (clearBtn) clearBtn.remove();
    }
    updateServicesListOnly();
}

/**
 * Toggle filter panel expanded/collapsed
 */
function toggleFilterExpanded() {
    isFilterExpanded = !isFilterExpanded;
    
    const panel = document.getElementById('category-filter-panel');
    const icon = document.getElementById('filter-expand-icon');
    
    if (panel && icon) {
        if (isFilterExpanded) {
            panel.classList.remove('max-h-0', 'opacity-0');
            panel.classList.add('max-h-96', 'opacity-100');
            icon.classList.add('rotate-180');
        } else {
            panel.classList.remove('max-h-96', 'opacity-100');
            panel.classList.add('max-h-0', 'opacity-0');
            icon.classList.remove('rotate-180');
        }
    }
}

/**
 * Clear all selected services
 */
function clearAllServices() {
    bookingData.services = [];
    bookingData.selectedServices = [];
    // Update services list without full re-render
    updateServicesListOnly();
}

/**
 * Render staff options for dropdown
 */
function renderStaffOptions() {
    if (!allStaff || allStaff.length === 0) {
        return '<option value="any">Chưa có chuyên viên</option>';
    }
    
    // Sort staff by displayOrder and featured status
    const sortedStaff = [...allStaff].sort((a, b) => {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return (a.displayOrder || 999) - (b.displayOrder || 999);
    });
    
    return sortedStaff.map(staff => {
        const stars = staff.featured ? ' ⭐⭐⭐⭐⭐' : '';
        const title = staff.title || staff.role || 'Chuyên Viên';
        return `<option value="${staff.id}">${staff.name} - ${title}${stars}</option>`;
    }).join('');
}

/**
 * Deprecated - kept for backward compatibility
 */
function selectCategory(categoryId) {
    filterByCategory(categoryId);
}

function backToCategories() {
    clearCategoryFilter();
}

function selectService(serviceId, serviceName) {
    // For backward compatibility, toggle the service
    toggleService(serviceId);
}

function useMyLocation() {
    if (navigator.geolocation) {
        showMessage('🔍 Đang xác định vị trí của bạn...');
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const userLat = position.coords.latitude;
                const userLng = position.coords.longitude;
                
                // Find nearest location
                let nearest = locations[0];
                let minDistance = getDistance(userLat, userLng, nearest.lat, nearest.lng);
                
                locations.forEach(loc => {
                    const distance = getDistance(userLat, userLng, loc.lat, loc.lng);
                    if (distance < minDistance) {
                        minDistance = distance;
                        nearest = loc;
                    }
                });
                
                bookingData.gpsLocation = { lat: userLat, lng: userLng };
                bookingData.locationId = nearest.id;
                bookingData.location = getLocationName(nearest); // Use helper function for localized name
                
                // Visual feedback - highlight selected location
                document.querySelectorAll('.location-card').forEach(card => {
                    card.classList.remove('border-spa-primary', 'bg-spa-subtle');
                    if (card.dataset.locationId === nearest.id) {
                        card.classList.add('border-spa-primary', 'bg-spa-subtle');
                    }
                });
                
                const locationName = getLocationName(nearest);
                showMessage(`✅ Đã chọn chi nhánh gần nhất: ${locationName} (${minDistance.toFixed(1)}km)`);
                
                // Do NOT auto advance - user must click TIẾP TỤC button
            },
            (error) => {
                console.error('GPS error:', error);
                let errorMsg = '⚠️ Không thể xác định vị trí.';
                
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        errorMsg = '⚠️ Vui lòng cho phép truy cập vị trí trong trình duyệt.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMsg = '⚠️ Thông tin vị trí không khả dụng.';
                        break;
                    case error.TIMEOUT:
                        errorMsg = '⚠️ Hết thời gian chờ định vị.';
                        break;
                }
                
                showMessage(errorMsg + ' Vui lòng chọn chi nhánh thủ công.');
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    } else {
        showMessage('⚠️ Trình duyệt không hỗ trợ GPS');
    }
}

function getDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// Quick date selection
function quickSelectDate(dateValue) {
    const dateInput = document.getElementById('select-date');
    if (dateInput) {
        dateInput.value = dateValue;
        updateDateSelection();
    }
}

function updateDateSelection() {
    // Visual feedback for selected date
    document.querySelectorAll('.quick-date-btn').forEach(btn => {
        btn.classList.remove('border-spa-primary', 'bg-spa-subtle', 'font-semibold');
    });
    
    const dateInput = document.getElementById('select-date');
    if (dateInput && dateInput.value) {
        const selectedBtn = document.querySelector(`button[onclick="quickSelectDate('${dateInput.value}')"]`);
        if (selectedBtn) {
            selectedBtn.classList.add('border-spa-primary', 'bg-spa-subtle', 'font-semibold');
        }
    }
}

// Show date picker when "Ngày khác" button clicked
function showDatePicker() {
    const dateInput = document.getElementById('select-date');
    if (dateInput) {
        dateInput.classList.remove('hidden');
        dateInput.focus();
        dateInput.click(); // Trigger native date picker
    }
}

// Show time picker when "Giờ khác" button clicked
function showTimePicker() {
    const timeSelect = document.getElementById('select-time');
    if (timeSelect) {
        timeSelect.classList.remove('hidden');
        timeSelect.focus();
        timeSelect.click(); // Open dropdown
    }
}

// Quick time selection
function quickSelectTime(period) {
    const timeSelect = document.getElementById('select-time');
    if (!timeSelect) return;
    
    // Default time for each period
    const periodTimes = {
        'morning': '9:00',
        'noon': '12:00',
        'afternoon': '15:00',
        'evening': '18:00'
    };
    
    const selectedTime = periodTimes[period];
    if (selectedTime) {
        timeSelect.value = selectedTime;
        updateTimeSelection(period);
    }
}

function updateTimeSelection(selectedPeriod = null) {
    // Visual feedback for selected time period
    document.querySelectorAll('.quick-time-btn').forEach(btn => {
        btn.classList.remove('border-spa-primary', 'bg-spa-subtle');
    });
    
    const timeSelect = document.getElementById('select-time');
    if (!timeSelect || !timeSelect.value) return;
    
    // Determine period from selected time
    const timeValue = timeSelect.value;
    const hour = parseInt(timeValue.split(':')[0]);
    let period = selectedPeriod;
    
    if (!period) {
        if (hour >= 8 && hour < 11) period = 'morning';
        else if (hour >= 11 && hour < 14) period = 'noon';
        else if (hour >= 14 && hour < 17) period = 'afternoon';
        else if (hour >= 17 && hour <= 20) period = 'evening';
    }
    
    if (period) {
        const periodBtn = document.querySelector(`button[onclick="quickSelectTime('${period}')"]`);
        if (periodBtn) {
            periodBtn.classList.add('border-spa-primary', 'bg-spa-subtle');
        }
    }
}

// Update first-time customer status
function updateFirstTimeStatus() {
    const checkbox = document.getElementById('first-time-checkbox');
    if (checkbox) {
        bookingData.isFirstTime = checkbox.checked;
    }
}

/**
 * Handle next step button click
 */
function handleNextStep() {
    if (bookingStep < totalSteps) {
        // Collect data before moving to next step
        if (bookingStep === 1) {
            if (!bookingData.locationId) {
                showMessage('⚠️ Vui lòng chọn chi nhánh');
                return;
            }
        } else if (bookingStep === 2) {
            if (bookingData.services.length === 0) {
                showMessage('⚠️ Vui lòng chọn ít nhất một dịch vụ');
                return;
            }
        } else if (bookingStep === 3) {
            const staffSelect = document.getElementById('select-staff');
            const dateInput = document.getElementById('select-date');
            const timeSelect = document.getElementById('select-time');

            // Specific validation messages
            if (staffSelect.value === "") {
                showMessage('⚠️ Vui lòng chọn chuyên viên');
                return;
            }
            if (dateInput.value === "") {
                showMessage('⚠️ Vui lòng chọn ngày');
                return;
            }
            if (timeSelect.value === "") {
                showMessage('⚠️ Vui lòng chọn giờ');
                return;
            }
            
            bookingData.staffId = staffSelect.value;
            bookingData.staff = staffSelect.options[staffSelect.selectedIndex].text;
            bookingData.date = dateInput.value;
            bookingData.time = timeSelect.options[timeSelect.selectedIndex].text;
        } else if (bookingStep === 4) {
            const nameInput = document.getElementById('input-name');
            const phoneInput = document.getElementById('input-phone');
            const consentCheckbox = document.getElementById('booking-consent');
            
            if (nameInput.value.trim() === "" || phoneInput.value.trim() === "") {
                showMessage('⚠️ Vui lòng nhập đầy đủ thông tin');
                return;
            }
            
            // Validate consent checkbox
            if (!consentCheckbox || !consentCheckbox.checked) {
                showMessage(t('consent.required') || '⚠️ Bạn cần đồng ý với chính sách bảo mật để tiếp tục.');
                return;
            }
            
            bookingData.name = nameInput.value;
            bookingData.phone = phoneInput.value;
            bookingData.consent = true;
        }
        
        bookingStep++;
        updateBookingUI();
    } else if (bookingStep === totalSteps) {
        // Close modal and show success message
        const modal = document.getElementById('booking-modal');
        if (modal) {
            modal.classList.remove('is-open');
            document.body.style.overflow = '';
        }
        
        // Show success message
        setTimeout(() => {
            const successMsg = bookingData.isFirstTime ? 
                '✅ Đặt lịch thành công! Bạn sẽ nhận được phân tích da miễn phí. IVY Spa sẽ liên hệ xác nhận trong 30 phút. Cảm ơn bạn! 🎉' :
                '✅ Đặt lịch thành công! IVY Spa sẽ liên hệ xác nhận trong vòng 30 phút. Cảm ơn bạn!';
            showMessage(successMsg);
        }, 300);
        
        // Reset booking
        bookingStep = 1;
        Object.keys(bookingData).forEach(key => {
            if (key === 'isFirstTime') bookingData[key] = true;
            else if (key === 'gpsLocation') bookingData[key] = null;
            else bookingData[key] = '';
        });
        updateBookingUI();
    }
}

/**
 * Handle previous step button click
 */
function handlePrevStep() {
    if (bookingStep > 1) {
        bookingStep--;
        updateBookingUI();
    }
}

/**
 * Show message notification
 */
function showMessage(message) {
    const messageBox = document.getElementById('message-box');
    const messageContent = document.getElementById('message-content');
    
    if (messageBox && messageContent) {
        messageContent.textContent = message;
        messageBox.classList.remove('hidden');
        
        setTimeout(() => {
            messageBox.classList.add('hidden');
        }, 3000);
    } else {
        // Fallback to alert if message box not found
        alert(message);
    }
}

/**
 * Global function to open booking modal with optional preselected location
 */
function openBookingModal(locationId = null) {
    if (window.openBookingModalWithLocation) {
        window.openBookingModalWithLocation(locationId);
    }
}

/**
 * Global function to open booking modal with preselected service(s)
 * @param {string|string[]} serviceIds - Single service ID or array of service IDs
 * @param {string} locationId - Optional location ID
 */
function openBookingModalWithService(serviceIds, locationId = null) {
    console.log('[Booking Modal] Opening with service(s):', serviceIds);
    
    // Ensure serviceIds is an array
    const serviceIdsArray = Array.isArray(serviceIds) ? serviceIds : [serviceIds];
    
    // Open modal first
    if (window.openBookingModalWithLocation) {
        window.openBookingModalWithLocation(locationId);
    }
    
    // Wait for modal to open and services to be loaded
    setTimeout(() => {
        // Pre-select services
        serviceIdsArray.forEach(serviceId => {
            // Find service in allServices
            const service = allServices.find(s => s.id === serviceId);
            if (service && !bookingData.services.includes(serviceId)) {
                // Add to selected services
                bookingData.services.push(serviceId);
                bookingData.selectedServices.push(service);
                console.log('[Booking Modal] Pre-selected service:', service.name?.vi || service.name);
            }
        });
        
        // Re-render step 2 if we're on it
        if (bookingStep === 2) {
            renderStep2();
        }
    }, 300); // Wait for modal animation
}

/**
 * Global function to open booking modal with category filter
 * @param {string} categoryId - Category ID to filter by
 * @param {string} locationId - Optional location ID
 */
function openBookingModalWithCategory(categoryId, locationId = null) {
    console.log('[Booking Modal] Opening with category filter:', categoryId);
    
    // Set category filter
    bookingData.categoryFilter = categoryId;
    
    // Open modal
    if (window.openBookingModalWithLocation) {
        window.openBookingModalWithLocation(locationId);
    }
    
    // Wait for modal to open then apply filter
    setTimeout(() => {
        if (bookingStep === 2) {
            renderStep2();
        }
    }, 300);
}

// Make functions globally available
window.openBookingModal = openBookingModal;
window.openBookingModalWithService = openBookingModalWithService;
window.openBookingModalWithCategory = openBookingModalWithCategory;

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBookingModal);
} else {
    initBookingModal();
}
