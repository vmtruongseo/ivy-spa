/**
 * Booking Page with Calendar
 * Multi-step booking flow: Location → Service → Staff → Date/Time → Confirmation
 * Matches booking modal structure with 5 steps
 * 
 * @module pages/booking-page
 * @version 2.0.0
 */

import type { Service, ServiceCategory, Location, StaffMember, Language } from '../../types/global.js';
import { formatServicePrice } from '../utils/booking-utils.js';
import { serviceRepository } from '../infrastructure/service-repository.js';

// ========================================
// TYPE DEFINITIONS
// ========================================

interface BookingData {
    locations: Location[];
    services: Service[];
    staff: StaffMember[];
    categories: ServiceCategory[];
}

interface BookingState {
    currentStep: number;
    location: string;
    locationId: string;
    selectedServices: string[];
    selectedStaff: string | null;
    staffId: string;
    selectedDate: Date | null;
    selectedTime: string | null;
    isFirstTime: boolean;
    gpsLocation: { lat: number; lng: number } | null;
    customerInfo: {
        name: string;
        phone: string;
        email: string;
        notes: string;
    };
}

interface TimeSlot {
    time: string;
    available: boolean;
}

// Extend Window
declare global {
    interface Window {
        bookingPageModule?: boolean;
        initBookingPage?: () => Promise<void>;
        goToStep?: (step: number) => void;
        selectLocation?: (locationId: string) => void;
        toggleServiceSelection?: (serviceId: string) => void;
        selectStaff?: (staffId: string) => void;
        useMyLocation?: () => void;
        previousMonth?: () => void;
        nextMonth?: () => void;
        selectDate?: (date: Date) => void;
        selectTime?: (time: string) => void;
        confirmBooking?: () => void;
        downloadQRCode?: (qrUrl: string, bookingRef: string) => void;
        shareQRCode?: (qrUrl: string, bookingRef: string) => void;
    }
}

// ========================================
// STATE
// ========================================

if (typeof window.bookingPageModule !== 'undefined') {
    console.log('[Booking Page] Already loaded');
} else {

window.bookingPageModule = true;

let bookingData: BookingData = {
    locations: [],
    services: [],
    staff: [],
    categories: []
};

let bookingState: BookingState = {
    currentStep: 1,
    location: '',
    locationId: '',
    selectedServices: [],
    selectedStaff: null,
    staffId: '',
    selectedDate: null,
    selectedTime: null,
    isFirstTime: true,
    gpsLocation: null,
    customerInfo: {
        name: '',
        phone: '',
        email: '',
        notes: ''
    }
};

let isFilterExpanded: boolean = false;
let searchQuery: string = '';
let selectedCategoryFilter: string = '';

let currentCalendarDate: Date = new Date();
let currentLanguage: Language = 'vi';

// ========================================
// DATA LOADING
// ========================================

async function loadBookingData(): Promise<void> {
    try {
        const [staffRes, locationsRes, categories, services] = await Promise.all([
            fetch('assets/data/staff.json'),
            fetch('assets/data/locations.json'),
            serviceRepository.getAllCategories(),
            serviceRepository.getAllServices()
        ]);

        const staffData = await staffRes.json();
        const locationsData = await locationsRes.json();

        bookingData = {
            services: services,
            staff: Array.isArray(staffData) ? staffData : (staffData.staff || []),
            locations: locationsData.locations || [],
            categories: categories
        };

        // Debug logging
        console.log('[Booking Page] Data loaded successfully:');
        console.log('  - Services:', bookingData.services.length);
        console.log('  - Staff:', bookingData.staff.length);
        console.log('  - Locations:', bookingData.locations.length);
        console.log('  - Categories:', bookingData.categories.length);

    } catch (error) {
        console.error('[Booking Page] Error loading data:', error);
    }
}

// ========================================
// STEP NAVIGATION
// ========================================

window.goToStep = function(step: number): void {
    // Hide all steps
    document.querySelectorAll('.booking-step').forEach(el => {
        el.classList.remove('active');
    });

    // Show target step
    const targetStep = document.getElementById(`step${step}`);
    if (targetStep) {
        targetStep.classList.add('active');
        bookingState.currentStep = step;
        
        // Update progress bar (5 steps total)
        const progressFill = document.getElementById('bookingProgressFill');
        if (progressFill) {
            progressFill.style.width = `${((step - 1) / 4) * 100}%`;
        }

        // Update step indicators
        updateStepIndicators(step);

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Render step content
        switch (step) {
            case 1:
                renderLocations();
                break;
            case 2:
                renderCategoryChips();
                renderServices();
                break;
            case 3:
                renderStaff();
                break;
            case 4:
                renderCalendar();
                renderTimeSlots();
                updateStep4NextButton();
                break;
            case 5:
                renderBookingSummary();
                break;
        }
        
        // Update sidebar button
        updateSidebarButton();
        
        // Update sidebar contextual content
        updateSidebarContent();
    }
};

/**
 * Update step indicators in progress header
 */
function updateStepIndicators(currentStep: number): void {
    const indicators = document.querySelectorAll('.step-indicator');
    const connectors = document.querySelectorAll('.step-connector');
    
    indicators.forEach((indicator, index) => {
        const stepNum = index + 1;
        
        // Remove all states
        indicator.classList.remove('active', 'completed');
        
        // Add appropriate state
        if (stepNum < currentStep) {
            indicator.classList.add('completed');
        } else if (stepNum === currentStep) {
            indicator.classList.add('active');
        }
    });
    
    // Update connectors
    connectors.forEach((connector, index) => {
        const stepNum = index + 1;
        if (stepNum < currentStep) {
            connector.classList.add('completed');
        } else {
            connector.classList.remove('completed');
        }
    });
}

// ========================================
// LOCATION SELECTION (Step 1)
// ========================================

window.selectLocation = function(locationId: string): void {
    const location = bookingData.locations.find(loc => loc.id === locationId);
    if (!location) return;
    
    bookingState.locationId = locationId;
    // Sync with current language (same as booking modal)
    const lang: Language = (window.i18n?.getLanguage() || 'vi') as Language;
    bookingState.location = location.name[lang] || location.name.vi;
    
    // Visual feedback
    document.querySelectorAll('.location-card').forEach(card => {
        card.classList.remove('selected');
    });
    const selectedCard = document.querySelector(`[data-location-id="${locationId}"]`);
    if (selectedCard) {
        selectedCard.classList.add('selected');
    }
    
    // Update next button
    updateStep1NextButton();
    
    // Update sidebar to show location immediately
    updateSidebarContent();
    
    // Auto advance
    setTimeout(() => window.goToStep?.(2), 500);
};

function renderLocations(): void {
    const container = document.getElementById('locationsGrid');
    if (!container) return;

    const currentLanguage: Language = (window.i18n?.getLanguage() || 'vi') as Language;

    const html = bookingData.locations.map(location => {
        const name = location.name[currentLanguage] || location.name.vi;
        // Fix: address is an object with street, city, etc. Use address.full[language]
        const address = location.address?.full?.[currentLanguage] || location.address?.full?.vi || 'Địa chỉ chưa cập nhật';
        const isSelected = bookingState.locationId === location.id;

        return `
            <div class="location-card ${isSelected ? 'selected' : ''}" 
                 data-location-id="${location.id}"
                 onclick="selectLocation('${location.id}')">
                <div class="location-card-icon">
                    <i class="material-icons">place</i>
                </div>
                <div class="location-card-body">
                    <h3>${name}</h3>
                    <p class="location-address">${address}</p>
                    ${location.phone ? `<p class="location-phone"><i class="material-icons">phone</i> ${location.phone}</p>` : ''}
                </div>
                <div class="location-checkbox">
                    <i class="material-icons">check_circle</i>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = html;
}

window.useMyLocation = function(): void {
    if (!navigator.geolocation) {
        alert('Trình duyệt không hỗ trợ định vị GPS');
        return;
    }
    
    // Request permission and get position
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            bookingState.gpsLocation = { lat: latitude, lng: longitude };
            
            console.log('[Booking Page] GPS location:', latitude, longitude);
            
            // Find nearest location
            let nearestLocation: Location | null = null;
            let minDistance = Infinity;
            
            console.log('[Booking Page] Searching nearest location from', bookingData.locations.length, 'locations');
            
            bookingData.locations.forEach((loc: Location) => {
                // Check both coordinates and googleMaps.coordinates
                const coords = loc.coordinates || (loc as any).googleMaps?.coordinates;
                
                if (coords && coords.lat && coords.lng) {
                    const distance = getDistance(
                        latitude, longitude,
                        coords.lat, coords.lng
                    );
                    console.log('[Booking Page] Distance to', loc.name.vi, ':', distance.toFixed(1), 'km');
                    
                    if (distance < minDistance) {
                        minDistance = distance;
                        nearestLocation = loc as Location;
                    }
                } else {
                    console.warn('[Booking Page] Location missing coordinates:', loc.id);
                }
            });
            
            if (nearestLocation) {
                const locationName = (nearestLocation as Location).name.vi;
                console.log('[Booking Page] Nearest location:', locationName, `(${minDistance.toFixed(1)} km)`);
                
                // Select the nearest location
                const nearestId = (nearestLocation as Location).id;
                bookingState.locationId = nearestId;
                const lang: Language = (window.i18n?.getLanguage() || 'vi') as Language;
                bookingState.location = (nearestLocation as Location).name[lang] || (nearestLocation as Location).name.vi;
                
                // Re-render locations with selection
                renderLocations();
                
                // Update button and auto-advance
                updateStep1NextButton();
                setTimeout(() => window.goToStep?.(2), 500);
            }
        },
        (error) => {
            console.error('[Booking Page] Geolocation error:', error);
            let errorMessage = 'Không thể lấy vị trí của bạn.';
            if (error.code === error.PERMISSION_DENIED) {
                errorMessage = 'Bạn đã từ chối quyền truy cập vị trí. Vui lòng bật lại trong cài đặt trình duyệt.';
            } else if (error.code === error.POSITION_UNAVAILABLE) {
                errorMessage = 'Không thể xác định vị trí của bạn.';
            }
            alert(errorMessage + ' Vui lòng chọn chi nhánh thủ công.');
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
};

function getDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// ========================================
// SERVICE SELECTION (Step 2)
// ========================================
// STEP 1: SERVICE SELECTION
// ========================================

window.toggleServiceSelection = function(serviceId: string): void {
    const index = bookingState.selectedServices.indexOf(serviceId);
    if (index > -1) {
        bookingState.selectedServices.splice(index, 1);
    } else {
        bookingState.selectedServices.push(serviceId);
    }
    
    renderServices();
    updateSidebarSummary(); // Update sidebar summary only
    updateStep2NextButton();
};

function renderServices(): void {
    const container = document.getElementById('servicesGrid');
    if (!container) return;

    // Apply filters
    let filteredServices = bookingData.services;
    
    // Category filter
    if (selectedCategoryFilter) {
        filteredServices = filteredServices.filter(s => s.categoryId === selectedCategoryFilter);
    }
    
    // Search filter
    if (searchQuery) {
        const query = searchQuery.toLowerCase();
        filteredServices = filteredServices.filter(s => {
            const name = (s.name[currentLanguage] || s.name.vi).toLowerCase();
            const desc = (s.description?.[currentLanguage] || s.description?.vi || '').toLowerCase();
            return name.includes(query) || desc.includes(query);
        });
    }

    if (filteredServices.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
                <i class="material-icons" style="font-size: 64px; color: #E8E6E3; margin-bottom: 16px;">search_off</i>
                <p style="font-size: 16px; color: var(--text-secondary);">Không tìm thấy dịch vụ nào</p>
            </div>
        `;
        return;
    }

    // Get category name helper
    const getCategoryName = (categoryId: string): string => {
        const category = bookingData.categories.find(c => c.id === categoryId);
        return category ? (category.name[currentLanguage] || category.name.vi) : '';
    };

    // Get category icon helper
    const getCategoryIcon = (categoryId: string): string => {
        const iconMap: { [key: string]: string } = {
            'skincare': 'face',
            'permanent-makeup': 'brush',
            'eyelash-extensions': 'visibility',
            'waxing': 'spa',
            'body-treatments': 'spa'
        };
        return iconMap[categoryId] || 'spa';
    };

    let html = '';
    filteredServices.forEach(service => {
        const isSelected = bookingState.selectedServices.includes(service.id);
        const name = service.name[currentLanguage] || service.name.vi;
        const desc = service.description?.[currentLanguage] || service.description?.vi || '';
        const price = typeof service.price === 'number' ? service.price : 0;
        const isFree = price === 0;
        const categoryName = getCategoryName(service.categoryId);
        const categoryIcon = getCategoryIcon(service.categoryId);
        const duration = service.duration ? `${service.duration} phút` : '';
        const priceText = formatServicePrice(service, currentLanguage);
        
        html += `
            <div class="service-card ${isSelected ? 'selected' : ''}" 
                 onclick="toggleServiceSelection('${service.id}')">
                <div class="service-card-image">
                    ${service.image ? `
                        <img src="${service.image}" alt="${name}" 
                            onerror="this.onerror=null; this.style.display='none'; this.nextElementSibling.style.display='flex';">
                        <div class="service-image-fallback">
                            <i class="material-icons">${categoryIcon}</i>
                        </div>
                    ` : `
                        <div class="service-image-fallback active">
                            <i class="material-icons">${categoryIcon}</i>
                        </div>
                    `}
                </div>
                <div class="service-card-content">
                    <div class="service-card-header">
                        <h3>${name}</h3>
                        <div class="service-checkbox">
                            <i class="material-icons">${isSelected ? 'check' : 'add'}</i>
                        </div>
                    </div>
                    <div class="service-card-meta">
                        <span class="service-category">${categoryName}</span>
                        ${duration ? `<span class="meta-separator">•</span><span class="service-duration"><i class="material-icons">schedule</i> ${duration}</span>` : ''}
                        ${service.bestSeller ? '<span class="meta-separator">•</span><span class="best-seller-badge">Best</span>' : ''}
                    </div>
                    <p class="service-description">${desc.substring(0, 120)}${desc.length > 120 ? '...' : ''}</p>
                    <div class="service-card-footer">
                        <span class="service-price ${isFree ? 'free' : ''}">${priceText}</span>
                        ${isFree ? '<span class="free-badge">MIỄN PHÍ</span>' : ''}
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

/**
 * Update sidebar summary (right column)
 */
function updateSidebarSummary(): void {
    const container = document.getElementById('bookingSidebarSummary');
    const totalEl = document.getElementById('summaryTotalPrice');
    const continueBtn = document.getElementById('sidebarContinueBtn') as HTMLButtonElement;
    const servicesSection = document.getElementById('sidebarServicesSection');

    if (!container) return;

    const selectedServices = bookingState.selectedServices;

    // Show/hide services section
    if (servicesSection) {
        servicesSection.style.display = selectedServices.length > 0 ? 'block' : 'none';
    }

    // Empty state
    if (selectedServices.length === 0) {
        container.innerHTML = `
            <p class="empty-message">Chưa chọn dịch vụ nào</p>
        `;
        if (totalEl) totalEl.textContent = '0đ';
        if (continueBtn) continueBtn.disabled = true;
        return;
    }

    // Render selected services
    let total = 0;
    const itemsHTML = selectedServices.map(serviceId => {
        const service = bookingData.services.find(s => s.id === serviceId);
        if (!service) return '';

        const name = service.name[currentLanguage] || service.name.vi;
        const price = typeof service.price === 'number' ? service.price : 0;
        const duration = service.duration || 0;
        total += price;

        return `
            <div class="service-item">
                <div class="item-info">
                    <h4>${name}</h4>
                    <p><i class="material-icons" style="font-size: 14px; vertical-align: middle;">schedule</i> ${duration} phút</p>
                </div>
                <span class="item-price">${formatServicePrice(service, currentLanguage)}</span>
            </div>
        `;
    }).join('');

    container.innerHTML = itemsHTML;

    // Update total
    if (totalEl) {
        const totalService = { price: total, isFree: total === 0 } as Service;
        totalEl.textContent = formatServicePrice(totalService, currentLanguage);
    }

    // Enable continue button
    if (continueBtn) {
        continueBtn.disabled = false;
    }
    
    // Show/hide free gift banner
    const freeGiftBanner = document.getElementById('sidebarFreeGift');
    if (freeGiftBanner) {
        freeGiftBanner.style.display = bookingState.isFirstTime ? 'block' : 'none';
    }
}

/**
 * Update sidebar contextual info based on current step
 */
function updateSidebarContent(): void {
    const step = bookingState.currentStep;
    
    // Location info (Step 1+)
    const locationInfo = document.getElementById('sidebarLocationInfo');
    const locationName = document.getElementById('sidebarLocationName');
    if (locationInfo && locationName) {
        if (step >= 1 && bookingState.locationId) {
            locationInfo.style.display = 'block';
            locationName.textContent = bookingState.location || 'Chi nhánh đã chọn';
        } else {
            locationInfo.style.display = 'none';
        }
    }
    
    // Staff info (Step 3+)
    const staffInfo = document.getElementById('sidebarStaffInfo');
    const staffName = document.getElementById('sidebarStaffName');
    if (staffInfo && staffName) {
        if (step >= 3) {
            staffInfo.style.display = 'block';
            if (bookingState.selectedStaff) {
                const staff = bookingData.staff.find(s => s.id === bookingState.selectedStaff);
                staffName.textContent = staff?.name || 'Chuyên gia đã chọn';
            } else {
                staffName.textContent = 'Tự động chọn';
            }
        } else {
            staffInfo.style.display = 'none';
        }
    }
    
    // Date/Time info (Step 4+)
    const dateTimeInfo = document.getElementById('sidebarDateTimeInfo');
    const dateTime = document.getElementById('sidebarDateTime');
    if (dateTimeInfo && dateTime) {
        if (step >= 4 && bookingState.selectedDate && bookingState.selectedTime) {
            dateTimeInfo.style.display = 'block';
            const dateStr = bookingState.selectedDate.toLocaleDateString('vi-VN', {
                weekday: 'short',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            dateTime.textContent = `${dateStr} - ${bookingState.selectedTime}`;
        } else {
            dateTimeInfo.style.display = 'none';
        }
    }
    
    // Services info (always update)
    updateSidebarSummary();
}

// Button state management
function updateStep1NextButton(): void {
    const btn = document.getElementById('step1NextBtn') as HTMLButtonElement;
    if (btn) {
        btn.disabled = !bookingState.locationId;
    }
}

function updateStep2NextButton(): void {
    const btn = document.getElementById('step2NextBtn') as HTMLButtonElement;
    const hasServices = bookingState.selectedServices.length > 0;
    
    if (btn) {
        btn.disabled = !hasServices;
    }
    
    // Update selected count badge
    const badge = document.getElementById('selectedCountBadge');
    const count = document.getElementById('selectedCount');
    if (badge && count) {
        if (hasServices) {
            badge.style.display = 'flex';
            count.textContent = bookingState.selectedServices.length.toString();
        } else {
            badge.style.display = 'none';
        }
    }
    
    // Update sidebar button
    updateSidebarButton();
}

// Category Filter Functions
window.toggleCategoryFilter = function(): void {
    isFilterExpanded = !isFilterExpanded;
    const panel = document.getElementById('categoryFilterPanel');
    const btn = document.querySelector('.filter-toggle-btn');
    
    if (panel && btn) {
        if (isFilterExpanded) {
            panel.classList.add('expanded');
            btn.classList.add('expanded');
        } else {
            panel.classList.remove('expanded');
            btn.classList.remove('expanded');
        }
    }
};

window.filterByCategory = function(categoryId: string): void {
    if (selectedCategoryFilter === categoryId) {
        selectedCategoryFilter = '';
    } else {
        selectedCategoryFilter = categoryId;
    }
    
    renderCategoryChips();
    renderServices();
};

function renderCategoryChips(): void {
    const container = document.getElementById('categoryChips');
    if (!container) return;
    
    let html = `
        <div class="category-chip ${selectedCategoryFilter === '' ? 'active' : ''}" 
             onclick="if(window.filterByCategory) filterByCategory('')">
            <i class="material-icons">apps</i>
            Tất Cả
        </div>
    `;
    
    bookingData.categories.forEach(category => {
        const isActive = selectedCategoryFilter === category.id;
        const name = category.name[currentLanguage] || category.name.vi;
        
        html += `
            <div class="category-chip ${isActive ? 'active' : ''}" 
                 onclick="if(window.filterByCategory) filterByCategory('${category.id}')">
                ${name}
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Search Functions
window.handleServiceSearch = function(value: string): void {
    searchQuery = value.trim();
    
    const clearBtn = document.getElementById('clearSearchBtn');
    if (clearBtn) {
        clearBtn.style.display = searchQuery ? 'flex' : 'none';
    }
    
    renderServices();
};

window.clearServiceSearch = function(): void {
    searchQuery = '';
    const searchInput = document.getElementById('serviceSearchInput') as HTMLInputElement;
    const clearBtn = document.getElementById('clearSearchBtn');
    
    if (searchInput) searchInput.value = '';
    if (clearBtn) clearBtn.style.display = 'none';
    
    renderServices();
};

// ========================================
// STEP 2: STAFF SELECTION
// ========================================

window.selectStaff = function(staffId: string): void {
    bookingState.selectedStaff = staffId === 'auto' ? null : staffId;
    renderStaff();
    updateSidebarContent();
};

function renderStaff(): void {
    console.log('[Booking Page] renderStaff() called');
    
    const container = document.getElementById('staffGrid');
    console.log('[Booking Page] staffGrid container:', container);
    console.log('[Booking Page] bookingData.staff length:', bookingData.staff?.length || 0);
    
    if (!container) {
        console.warn('[Booking Page] Staff grid container not found!');
        return;
    }

    if (!bookingData.staff || bookingData.staff.length === 0) {
        console.warn('[Booking Page] No staff data available!');
        container.innerHTML = '<p class="empty-message">Chưa có chuyên gia nào</p>';
        return;
    }

    let html = '';
    bookingData.staff.forEach(staff => {
        const isSelected = bookingState.selectedStaff === staff.id;
        
        html += `
            <div class="staff-card ${isSelected ? 'selected' : ''}" 
                 onclick="selectStaff('${staff.id}')">
                <div class="staff-card-image">
                    <img src="assets/images/team/${staff.id}.jpg" 
                         alt="${staff.name}"
                         onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22300%22%3E%3Crect fill=%22%230ABAB5%22 width=%22400%22 height=%22300%22/%3E%3C/svg%3E'">
                    ${staff.specialization ? `<span class="staff-badge">${staff.specialization}</span>` : ''}
                </div>
                <div class="staff-card-body">
                    <h3>${staff.name}</h3>
                    <p class="staff-role">${staff.role || 'Chuyên Viên'}</p>
                    <div class="staff-rating">
                        <div class="staff-stars">
                            ${'<i class="material-icons">star</i>'.repeat(5)}
                        </div>
                        <span>5.0</span>
                    </div>
                </div>
            </div>
        `;
    });

    console.log('[Booking Page] Generated staff HTML length:', html.length);
    console.log('[Booking Page] Staff cards to render:', bookingData.staff.length);
    
    container.innerHTML = html;
}

// ========================================
// STEP 3: CALENDAR & TIME
// ========================================

window.previousMonth = function(): void {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
    renderCalendar();
};

window.nextMonth = function(): void {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
    renderCalendar();
};

window.selectDate = function(date: Date): void {
    bookingState.selectedDate = date;
    renderCalendar();
    renderTimeSlots();
    updateStep3NextButton();
    updateSidebarContent();
};

window.selectTime = function(time: string): void {
    bookingState.selectedTime = time;
    renderTimeSlots();
    updateStep3NextButton();
    updateSidebarContent();
};

function renderCalendar(): void {
    const monthHeader = document.getElementById('calendarMonth');
    const grid = document.getElementById('calendarGrid');
    if (!monthHeader || !grid) return;

    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    
    const monthNames = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
                        'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
    monthHeader.textContent = `${monthNames[month]} ${year}`;

    // Day headers
    let html = '';
    const dayHeaders = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    dayHeaders.forEach(day => {
        html += `<div class="calendar-day-header">${day}</div>`;
    });

    // Calculate calendar days
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Previous month days
    const prevMonthDays = new Date(year, month, 0).getDate();
    for (let i = firstDay - 1; i >= 0; i--) {
        html += `<div class="calendar-day other-month">${prevMonthDays - i}</div>`;
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        date.setHours(0, 0, 0, 0);
        
        const isPast = date < today;
        const isToday = date.getTime() === today.getTime();
        const isSelected = bookingState.selectedDate?.getTime() === date.getTime();
        
        let classes = 'calendar-day';
        if (isPast) classes += ' disabled';
        if (isToday) classes += ' today';
        if (isSelected) classes += ' selected';
        
        const onclick = isPast ? '' : `onclick="selectDate(new Date(${year}, ${month}, ${day}))"`;
        
        html += `<div class="${classes}" ${onclick}>${day}</div>`;
    }

    grid.innerHTML = html;
}

function renderTimeSlots(): void {
    const container = document.getElementById('timeslotsGrid');
    if (!container) return;

    const slots: TimeSlot[] = [
        { time: '09:00', available: true },
        { time: '10:00', available: true },
        { time: '11:00', available: true },
        { time: '12:00', available: false },
        { time: '13:00', available: true },
        { time: '14:00', available: true },
        { time: '15:00', available: true },
        { time: '16:00', available: true },
        { time: '17:00', available: true },
        { time: '18:00', available: false },
        { time: '19:00', available: true },
        { time: '20:00', available: true }
    ];

    let html = '';
    slots.forEach(slot => {
        const isSelected = bookingState.selectedTime === slot.time;
        const classes = `timeslot ${!slot.available ? 'disabled' : ''} ${isSelected ? 'selected' : ''}`;
        const onclick = slot.available ? `onclick="selectTime('${slot.time}')"` : '';
        
        html += `<div class="${classes}" ${onclick}>${slot.time}</div>`;
    });

    container.innerHTML = html;
}

function updateStep3NextButton(): void {
    const btn = document.getElementById('step3NextBtn') as HTMLButtonElement;
    const hasDateTime = bookingState.selectedDate && bookingState.selectedTime;
    
    if (btn) {
        btn.disabled = !hasDateTime;
    }
}

function updateStep4NextButton(): void {
    const btn = document.getElementById('step4NextBtn') as HTMLButtonElement;
    if (btn) {
        // Step 4 can always proceed to step 5 (confirmation)
        btn.disabled = false;
    }
}

// Update sidebar button based on current step
function updateSidebarButton(): void {
    const sidebarBtn = document.getElementById('sidebarContinueBtn') as HTMLButtonElement;
    if (!sidebarBtn) return;
    
    const step = bookingState.currentStep;
    
    // Determine if can proceed to next step
    let canProceed = false;
    let nextStep = step + 1;
    
    switch (step) {
        case 1:
            canProceed = !!bookingState.locationId;
            nextStep = 2;
            break;
        case 2:
            canProceed = bookingState.selectedServices.length > 0;
            nextStep = 3;
            break;
        case 3:
            // Staff selection is optional (can auto-assign)
            canProceed = true;
            nextStep = 4;
            break;
        case 4:
            canProceed = !!bookingState.selectedDate && !!bookingState.selectedTime;
            nextStep = 5;
            break;
        case 5:
            // Final step - can submit
            canProceed = true;
            nextStep = 5; // Stay on 5
            break;
    }
    
    sidebarBtn.disabled = !canProceed;
    
    if (step < 5) {
        sidebarBtn.onclick = () => window.goToStep?.(nextStep);
        sidebarBtn.innerHTML = `<i class="material-icons">arrow_forward</i> Tiếp Theo`;
    } else {
        sidebarBtn.onclick = () => window.confirmBooking?.();
        sidebarBtn.innerHTML = `<i class="material-icons">check</i> Xác Nhận Đặt Lịch`;
    }
}

// ========================================
// STEP 4: CONFIRMATION
// ========================================

function renderBookingSummary(): void {
    const container = document.getElementById('bookingSummary');
    if (!container) return;

    // Calculate totals
    let totalDuration = 0;
    let totalPrice = 0;
    const selectedServiceObjects = bookingState.selectedServices.map(id => 
        bookingData.services.find(s => s.id === id)
    ).filter(s => s !== undefined) as Service[];
    
    selectedServiceObjects.forEach(service => {
        totalDuration += service.duration || 0;
        if (service.price && service.price > 0) {
            totalPrice += service.price;
        }
    });

    // Generate QR code data (same format as booking modal)
    const qrData = JSON.stringify({
        location: bookingState.location,
        locationId: bookingState.locationId,
        services: bookingState.selectedServices,
        staff: bookingState.selectedStaff || 'auto',
        date: bookingState.selectedDate?.toLocaleDateString('vi-VN'),
        time: bookingState.selectedTime,
        isFirstTime: bookingState.isFirstTime,
        timestamp: new Date().toISOString()
    });
    
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}`;

    let html = `
        <!-- Location -->
        <div class="summary-item">
            <div class="summary-item-label">Chi Nhánh</div>
            <div class="summary-item-value">${bookingState.location || 'Chưa chọn'}</div>
        </div>
    `;

    // Services
    if (selectedServiceObjects.length > 0) {
        html += '<div class="summary-item"><div class="summary-item-label">Dịch Vụ</div>';
        selectedServiceObjects.forEach(service => {
            const name = service.name[currentLanguage] || service.name.vi;
            const priceText = formatServicePrice(service, currentLanguage);
            html += `<div class="summary-item-value">• ${name} - ${priceText}</div>`;
        });
        html += '</div>';
    }

    // Totals
    html += `
        <div class="summary-item summary-total-row">
            <div class="summary-item-label">Tổng Thời Gian</div>
            <div class="summary-item-value">${totalDuration} phút</div>
        </div>
        <div class="summary-item summary-total-row">
            <div class="summary-item-label">Tổng Cộng</div>
            <div class="summary-item-value summary-price">${formatServicePrice({ price: totalPrice, isFree: totalPrice === 0 } as Service, currentLanguage)}</div>
        </div>
    `;

    // Staff
    html += '<div class="summary-item"><div class="summary-item-label">Chuyên Gia</div>';
    if (bookingState.selectedStaff) {
        const staff = bookingData.staff.find(s => s.id === bookingState.selectedStaff);
        html += `<div class="summary-item-value">${staff?.name || 'Không xác định'}</div>`;
    } else {
        html += '<div class="summary-item-value">Tự động chọn</div>';
    }
    html += '</div>';

    // Date & Time
    if (bookingState.selectedDate && bookingState.selectedTime) {
        html += `
            <div class="summary-item">
                <div class="summary-item-label">Ngày & Giờ</div>
                <div class="summary-item-value">
                    ${bookingState.selectedDate.toLocaleDateString('vi-VN')} - ${bookingState.selectedTime}
                </div>
            </div>
        `;
    }
    
    // First time bonus
    if (bookingState.isFirstTime) {
        html += `
            <div class="first-time-bonus">
                <i class="material-icons">card_giftcard</i>
                <p>🎉 Miễn phí phân tích da cho khách hàng mới</p>
            </div>
        `;
    }
    
    // QR Code
    html += `
        <div class="qr-code-section">
            <h4>
                <i class="material-icons">qr_code_2</i>
                Mã QR Đặt Lịch
            </h4>
            <p class="qr-description">Lưu mã QR này để check-in nhanh tại spa</p>
            <div class="qr-code-container">
                <img src="${qrCodeUrl}" alt="Booking QR Code" />
            </div>
            <p class="qr-note">Quét mã QR tại quầy lễ tân để xác nhận đặt lịch</p>
        </div>
        
        <div class="confirmation-note">
            <i class="material-icons">info</i>
            <p>IVY Spa sẽ liên hệ xác nhận trong vòng 30 phút</p>
        </div>
    `;

    container.innerHTML = html;
}

/**
 * Download QR Code as image
 */
window.downloadQRCode = async function(qrUrl: string, bookingRef: string): Promise<void> {
    try {
        const response = await fetch(qrUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `IVY-Booking-${bookingRef}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        console.log('[Booking Page] QR code downloaded successfully');
    } catch (error) {
        console.error('[Booking Page] Failed to download QR code:', error);
        alert('Không thể tải xuống mã QR. Vui lòng thử lại sau.');
    }
};

/**
 * Share QR Code using Web Share API with fallback
 */
window.shareQRCode = async function(qrUrl: string, bookingRef: string): Promise<void> {
    try {
        // Build detailed booking info text
        const bookingDetails = `
🌸 IVY Beauty & Spa - Xác Nhận Đặt Lịch

📋 Mã đặt lịch: ${bookingRef}
📍 Chi nhánh: ${bookingState.location}
📅 Ngày: ${bookingState.selectedDate?.toLocaleDateString('vi-VN')}
⏰ Giờ: ${bookingState.selectedTime}
👤 Khách hàng: ${bookingState.customerInfo.name}
📞 SĐT: ${bookingState.customerInfo.phone}

${bookingState.isFirstTime ? '🎁 Tặng phân tích da miễn phí cho khách hàng mới!' : ''}

Vui lòng mang QR code này đến spa để check-in.
IVY Beauty & Spa - Where Beauty Meets Science ✨
        `.trim();
        
        // Check if Web Share API is supported
        if (navigator.share && navigator.canShare) {
            // Fetch QR code as blob
            const response = await fetch(qrUrl);
            const blob = await response.blob();
            const file = new File([blob], `IVY-Booking-${bookingRef}.png`, { type: 'image/png' });
            
            // Check if file sharing is supported
            if (navigator.canShare({ files: [file] })) {
                await navigator.share({
                    title: 'Mã Đặt Lịch IVY Spa',
                    text: bookingDetails,
                    files: [file]
                });
                console.log('[Booking Page] QR code shared successfully');
                return;
            }
        }
        
        // Fallback: Copy booking details to clipboard
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(bookingDetails);
            alert('✅ Đã sao chép thông tin đặt lịch vào clipboard!');
        } else {
            // Final fallback: Download instead
            window.downloadQRCode?.(qrUrl, bookingRef);
        }
    } catch (error) {
        console.error('[Booking Page] Failed to share QR code:', error);
        // Fallback to download on error
        window.downloadQRCode?.(qrUrl, bookingRef);
    }
};

window.confirmBooking = function(): void {
    const form = document.getElementById('customerInfoForm') as HTMLFormElement;
    if (!form || !form.checkValidity()) {
        form?.reportValidity();
        return;
    }
    
    // Disable confirm button immediately to prevent double-click
    const confirmBtn = document.getElementById('confirmBookingBtn') as HTMLButtonElement;
    if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.innerHTML = `
            <i class="material-icons">hourglass_empty</i>
            <span>Đang Xử Lý...</span>
        `;
    }

    // Get customer info
    bookingState.customerInfo = {
        name: (document.getElementById('customerName') as HTMLInputElement).value,
        phone: (document.getElementById('customerPhone') as HTMLInputElement).value,
        email: (document.getElementById('customerEmail') as HTMLInputElement).value,
        notes: (document.getElementById('customerNotes') as HTMLTextAreaElement).value
    };

    console.log('[Booking Page] Booking confirmed:', bookingState);
    
    // Generate booking reference
    const bookingRef = 'IVY' + Date.now().toString().slice(-8);
    
    // Hide form, show confirmation with QR code
    const step5Container = document.getElementById('step5');
    if (step5Container) {
        // Generate QR data
        const qrData = JSON.stringify({
            ref: bookingRef,
            location: bookingState.location,
            services: bookingState.selectedServices,
            customer: bookingState.customerInfo.name,
            phone: bookingState.customerInfo.phone,
            date: bookingState.selectedDate?.toLocaleDateString('vi-VN'),
            time: bookingState.selectedTime
        });
        
        const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrData)}`;
        
        step5Container.innerHTML = `
            <div class="booking-success-container">
                <div class="success-header">
                    <i class="material-icons success-icon">check_circle</i>
                    <h2 class="success-title font-playfair">Đặt Lịch Thành Công!</h2>
                    ${bookingState.isFirstTime ? `
                        <div class="first-time-gift">
                            <i class="material-icons">card_giftcard</i>
                            <p>🎉 Bạn sẽ nhận được <strong>Phân Tích Da Miễn Phí</strong>!</p>
                        </div>
                    ` : ''}
                </div>
                
                <div class="qr-code-section">
                    <h3 class="font-montserrat">
                        <i class="material-icons">qr_code_2</i>
                        Mã Đặt Lịch: <strong>${bookingRef}</strong>
                    </h3>
                    <p class="qr-description">Lưu mã QR này để check-in nhanh tại spa</p>
                    <div class="qr-code-display">
                        <img id="qrCodeImage" src="${qrCodeUrl}" alt="Booking QR Code" crossorigin="anonymous" />
                    </div>
                    
                    <div class="qr-actions">
                        <button class="btn-qr-action" onclick="window.downloadQRCode('${qrCodeUrl}', '${bookingRef}')">
                            <i class="material-icons">download</i>
                            <span>Lưu QR Code</span>
                        </button>
                        <button class="btn-qr-action" onclick="window.shareQRCode('${qrCodeUrl}', '${bookingRef}')">
                            <i class="material-icons">share</i>
                            <span>Chia Sẻ</span>
                        </button>
                    </div>
                    
                    <p class="qr-note">Quét mã QR tại quầy lễ tân để xác nhận đặt lịch</p>
                </div>
                
                <div class="confirmation-info">
                    <div class="info-item">
                        <i class="material-icons">place</i>
                        <span>${bookingState.location}</span>
                    </div>
                    <div class="info-item">
                        <i class="material-icons">event</i>
                        <span>${bookingState.selectedDate?.toLocaleDateString('vi-VN')} - ${bookingState.selectedTime}</span>
                    </div>
                    <div class="info-item">
                        <i class="material-icons">person</i>
                        <span>${bookingState.customerInfo.name} - ${bookingState.customerInfo.phone}</span>
                    </div>
                </div>
                
                <div class="confirmation-note">
                    <i class="material-icons">info</i>
                    <p>IVY Spa sẽ liên hệ xác nhận trong vòng <strong>30 phút</strong>. Cảm ơn bạn!</p>
                </div>
                
                <div class="success-actions">
                    <button class="btn-primary btn-large" onclick="window.location.href='index.html'">
                        <i class="material-icons">home</i>
                        Về Trang Chủ
                    </button>
                    <button class="btn-secondary" onclick="window.location.href='services.html'">
                        <i class="material-icons">spa</i>
                        Xem Thêm Dịch Vụ
                    </button>
                </div>
            </div>
        `;
    }
};

// ========================================
// INITIALIZATION
// ========================================

window.initBookingPage = async function(): Promise<void> {
    console.log('[Booking Page] Initializing...');

    currentLanguage = (typeof window.i18n !== 'undefined' && window.i18n.currentLanguage) ? window.i18n.currentLanguage : 'vi';

    await loadBookingData();

    // Initialize sidebar summary
    updateSidebarSummary();

    // Initialize step 1
    if (window.goToStep) {
        window.goToStep(1);
    }

    console.log('[Booking Page] Initialized successfully');
};

// Auto-initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.initBookingPage?.();
    });
} else {
    window.initBookingPage?.();
}

// End module guard
}
