/**
 * IVY Spa - Booking Modal Component (TypeScript)
 * Multi-step booking form with validation and progressive disclosure
 * Enhanced with smooth transitions, service categories, and GPS location
 * 
 * @version 2.0.0 (TypeScript)
 * @author IVY Beauty Spa
 */

import type { Service, ServiceCategory, Language } from '../../types/global.js';
import { serviceRepository } from '../infrastructure/service-repository.js';

// ========================================
// TYPES
// ========================================

interface GPSCoordinates {
  lat: number;
  lng: number;
}

interface BookingData {
  location: string;
  locationId: string;
  categoryFilter: string;
  services: string[];
  selectedServices: Service[];
  staff: string;
  staffId: string;
  date: string;
  time: string;
  name: string;
  phone: string;
  isFirstTime: boolean;
  gpsLocation: GPSCoordinates | null;
}

interface StaffMember {
  id: string;
  name: {
    vi: string;
    en: string;
  };
  position?: {
    vi: string;
    en: string;
  };
  available?: boolean;
}

interface LocationData {
  id: string;
  name: {
    vi: string;
    en: string;
  };
  address: {
    vi: string;
    en: string;
  };
  lat: number;
  lng: number;
  phone: string;
  isPrimary: boolean;
}

interface TranslationFallbacks {
  [key: string]: string;
}

// ========================================
// STATE
// ========================================

let bookingStep: number = 1;
// @ts-ignore - Used in future implementation
const totalSteps: number = 5;

const bookingData: BookingData = {
  location: '',
  locationId: '',
  categoryFilter: '',
  services: [],
  selectedServices: [],
  staff: '',
  staffId: '',
  date: '',
  time: '',
  name: '',
  phone: '',
  isFirstTime: true,
  gpsLocation: null
};

let isFilterExpanded: boolean = false;
// @ts-ignore - Used in full implementation
let searchQuery: string = '';

// @ts-ignore - Used in full implementation
let serviceCategories: ServiceCategory[] = [];
let allServices: Service[] = [];
let locations: LocationData[] = [];
// @ts-ignore - Used in full implementation
let allStaff: StaffMember[] = [];

let isBookingModalInitialized: boolean = false;

// ========================================
// HELPER FUNCTIONS
// ========================================

/**
 * Get current language from i18n system
 */
function getCurrentLanguage(): Language {
  return window.i18n ? window.i18n.getLanguage() : 'vi';
}

/**
 * Get translation with fallback
 */
function t(key: string, vars: Record<string, any> = {}): string {
  if (window.i18n) {
    return window.i18n.t(key, vars);
  }
  
  const fallbacks: TranslationFallbacks = {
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
    'booking.freeBadge': 'MIỄN PHÍ',
    'booking.unsavedChanges': 'Bạn có thông tin chưa hoàn tất. Bạn có chắc muốn đóng?',
    'booking.step1Title': 'Chọn Chi Nhánh',
    'booking.step2Title': 'Chọn Dịch Vụ',
    'booking.step3Title': 'Chọn Chuyên Gia',
    'booking.step4Title': 'Chọn Ngày & Giờ',
    'booking.step5Title': 'Thông Tin Liên Hệ'
  };
  
  return fallbacks[key] || key;
}

/**
 * Get localized location name
 */
function getLocationName(location: LocationData): string {
  const lang = getCurrentLanguage();
  return location.name[lang] || location.name.vi;
}

/**
 * Get localized address
 */
// @ts-ignore - Used in full implementation
function getLocationAddress(location: LocationData): string {
  const lang = getCurrentLanguage();
  return location.address[lang] || location.address.vi;
}

// ========================================
// DATA LOADING
// ========================================

/**
 * Load booking data from JSON files
 */
async function loadBookingData(): Promise<boolean> {
  try {
    const [locationsResponse, staffResponse, categories, services] = await Promise.all([
      fetch('/assets/data/locations.json'),
      fetch('/assets/data/staff.json'),
      serviceRepository.getAllCategories(),
      serviceRepository.getAllServices()
    ]);
    
    if (!locationsResponse.ok || !staffResponse.ok) {
      throw new Error('Failed to load booking data');
    }
    
    const locationsData = await locationsResponse.json();
    const staffData = await staffResponse.json();
    
    serviceCategories = categories;
    allServices = services;
    
    allStaff = staffData.filter((staff: StaffMember) => staff.available !== false);
    
    locations = locationsData.locations.map((loc: any) => ({
      id: loc.id,
      name: loc.name,
      address: loc.address.full,
      lat: loc.googleMaps.coordinates.lat,
      lng: loc.googleMaps.coordinates.lng,
      phone: loc.phone,
      isPrimary: loc.isPrimary || false
    }));
    
    console.log('✅ Booking data loaded successfully');
    return true;
  } catch (error) {
    console.error('❌ Error loading booking data:', error);
    return false;
  }
}

// ========================================
// MODAL CONTROL
// ========================================

/**
 * Initialize booking modal functionality
 */
async function initBookingModal(): Promise<void> {
  if (isBookingModalInitialized) {
    console.log('⚠️ Booking modal already initialized');
    return;
  }
  
  await loadBookingData();
  isBookingModalInitialized = true;
  
  const modal = document.getElementById('booking-modal');
  const openModalBtns = document.querySelectorAll<HTMLElement>('[data-booking-modal-open]');
  const closeModalBtn = document.getElementById('close-booking-modal');
  
  const openModal = (preselectedLocation: string | null = null): void => {
    if (!modal) return;
    
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    bookingStep = 1;
    
    let selectedLocationId = preselectedLocation;
    
    if (!selectedLocationId) {
      const savedLocation = localStorage.getItem('ivySelectedLocation');
      if (savedLocation) {
        selectedLocationId = savedLocation;
        console.log('[Booking Modal] Pre-selected location from localStorage:', selectedLocationId);
      }
    }
    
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
  
  const closeModal = (): void => {
    if (!modal) return;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  };
  
  const confirmCloseModal = (): void => {
    const hasData = bookingData.locationId || bookingData.services.length > 0 ||
                   bookingData.name || bookingData.phone;
    
    if (hasData) {
      const message = t('booking.unsavedChanges');
      if (confirm(message)) {
        closeModal();
      }
    } else {
      closeModal();
    }
  };
  
  const handleModalOverlayClick = (e: MouseEvent): void => {
    if (e.target === modal) {
      confirmCloseModal();
    }
  };
  
  const handleEscapeKey = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) {
      confirmCloseModal();
    }
  };
  
  openModalBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });
  
  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', confirmCloseModal);
  }
  
  if (modal) {
    modal.addEventListener('click', handleModalOverlayClick);
  }
  
  document.addEventListener('keydown', handleEscapeKey);
  
  if (document.getElementById('booking-steps-container')) {
    updateBookingUI();
  }
  
  window.openBookingModalWithLocation = openModal;
}

/**
 * Update booking UI based on current step
 */
function updateBookingUI(): void {
  const stepContainer = document.getElementById('booking-steps-container');
  const indicator = document.getElementById('booking-step-indicator');
  const stepTitle = document.getElementById('booking-step-title');
  const currentStepDisplay = document.getElementById('booking-current-step');
  const nextButton = document.getElementById('booking-next-btn');
  const prevButton = document.getElementById('booking-prev-btn');

  if (!stepContainer) return;

  // Update step title
  let title = '';
  switch (bookingStep) {
    case 1: title = t('booking.step1Title'); break;
    case 2: title = t('booking.step2Title'); break;
    case 3: title = t('booking.step3Title'); break;
    case 4: title = t('booking.step4Title'); break;
    case 5: title = t('booking.step5Title'); break;
  }
  if (stepTitle) stepTitle.textContent = title;
  if (currentStepDisplay) currentStepDisplay.textContent = bookingStep.toString();

  // Update progress bar
  if (indicator) {
    indicator.style.width = `${((bookingStep - 1) / (totalSteps - 1)) * 100}%`;
  }
  
  // Add slide transition
  stepContainer.style.opacity = '0';
  stepContainer.style.transform = 'translateX(20px)';
  
  setTimeout(() => {
    stepContainer.innerHTML = '';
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
              <span class="font-montserrat font-medium text-sm">${t('booking.findNearestLocation')}</span>
            </button>
            <p class="text-xs text-gray-500 text-center mt-2">${t('booking.locationPermissionInfo')}</p>
          </div>
        </div>
      `;
    }
    
    // STEP 2: Service Category Filter & Multi-Service Selection
    else if (bookingStep === 2) {
      const selectedFilter = bookingData.categoryFilter;
      
      let filteredServices = allServices;
      if (selectedFilter) {
        filteredServices = filteredServices.filter(service => service.categoryId === selectedFilter);
      }
      
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        filteredServices = filteredServices.filter(service => {
          const nameVi = (service.name.vi || '').toLowerCase();
          const nameEn = (service.name.en || '').toLowerCase();
          return nameVi.includes(query) || nameEn.includes(query);
        });
      }
      
      const getServiceName = (service: Service) => service.name[getCurrentLanguage()] || service.name.vi;
      const getCategoryName = (catId: string) => {
        const cat = serviceCategories.find(c => c.id === catId);
        return cat ? (cat.name[getCurrentLanguage()] || cat.name.vi) : '';
      };
      const formatPrice = (service: Service) => {
        if (service.isFree || service.price === 0) return t('common.free');
        if ((service as any).priceMax) return `$${service.price} - $${(service as any).priceMax}`;
        return `$${service.price}`;
      };
      const formatDuration = (minutes: number) => {
        if (!minutes || minutes === 0) return '';
        return `${minutes} ${t('common.min')}`;
      };
      
      content = `
        <div class="space-y-4">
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
          </div>
          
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
                <button type="button"
                  class="category-filter-btn px-2 py-2 rounded-lg border ${!selectedFilter ? 'border-spa-primary bg-spa-primary/10' : 'border-gray-200'} text-center transition-all hover:border-spa-primary"
                  onclick="clearCategoryFilter()">
                  <i class="material-icons text-spa-primary text-lg mb-0.5 block">apps</i>
                  <p class="font-montserrat font-medium text-xs text-spa-ink leading-tight">${t('booking.allServices')}</p>
                </button>
                
                ${serviceCategories.map(cat => {
                  const isActive = selectedFilter === cat.id;
                  const catName = cat.name[getCurrentLanguage()] || cat.name.vi;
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
                const duration = formatDuration(service.duration || 0);
                const category = serviceCategories.find(c => c.id === service.categoryId);
                const categoryIcon = category ? category.icon : 'spa';
                const isFreeService = service.isFree || service.price === 0;
                
                return `
                <button type="button"
                  class="service-card w-full p-3 rounded-lg border ${isSelected ? 'border-spa-primary bg-spa-primary/5' : isFreeService ? 'border-spa-gold bg-spa-gold/10' : 'border-gray-200'} text-left transition-all hover:border-spa-primary hover:shadow-sm"
                  data-service-id="${service.id}"
                  onclick="toggleService('${service.id}')">
                  <div class="flex items-center gap-3">
                    <div class="flex-shrink-0">
                      <div class="w-12 h-12 rounded-lg ${isFreeService ? 'bg-gradient-to-br from-spa-gold to-amber-400' : 'bg-spa-primary/10'} flex items-center justify-center">
                        <i class="material-icons ${isFreeService ? 'text-white' : 'text-spa-primary'} text-2xl">${categoryIcon}</i>
                      </div>
                    </div>
                    
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center justify-between gap-2 mb-0.5">
                        <h4 class="font-montserrat font-semibold text-spa-ink text-sm leading-tight">${serviceName}</h4>
                        <div class="w-6 h-6 rounded-full ${isSelected ? 'bg-spa-primary' : 'bg-gray-200'} flex items-center justify-center transition-colors flex-shrink-0">
                          <i class="material-icons text-white text-base">${isSelected ? 'check' : 'add'}</i>
                        </div>
                      </div>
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
                      </div>
                    </div>
                  </div>
                </button>
              `;
              }).join('')}
              
              ${filteredServices.length === 0 ? `
                <div class="text-center py-12">
                  <i class="material-icons text-gray-300 text-6xl mb-4">search_off</i>
                  <p class="text-gray-500 font-futura">${t('booking.noServicesFound')}</p>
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
      
      const formatDate = (date: Date) => date.toISOString().split('T')[0];
      const formatDisplayDate = (date: Date) => {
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
          
          <div class="form-group mt-6 p-4 bg-spa-subtle rounded-lg border border-spa-secondary/20">
            <label class="flex items-start gap-3 cursor-pointer group">
              <input type="checkbox" id="booking-consent" class="mt-1 w-5 h-5 text-spa-primary border-gray-300 rounded focus:ring-spa-primary focus:ring-2" required>
              <span class="font-futura text-sm text-spa-ink leading-relaxed">
                ${t('consent.bookingAgree')} 
                <a href="/privacy-policy.html" target="_blank" class="text-spa-primary hover:underline font-montserrat font-semibold">
                  ${t('consent.bookingPrivacy')}
                </a>
              </span>
            </label>
          </div>
        </div>
      `;
    }
    
    // STEP 5: Confirmation
    else if (bookingStep === totalSteps) {
      const getServiceName = (service: Service) => service.name[getCurrentLanguage()] || service.name.vi;
      const formatPrice = (service: Service) => {
        if (service.isFree || service.price === 0) return t('common.free');
        if ((service as any).priceMax) return `$${service.price} - $${(service as any).priceMax}`;
        return `$${service.price}`;
      };
      const formatDuration = (minutes: number) => {
        if (!minutes || minutes === 0) return '';
        return `${minutes} ${t('common.min')}`;
      };
      
      let totalDuration = 0;
      let totalPrice = 0;
      bookingData.selectedServices.forEach(service => {
        totalDuration += service.duration || 0;
        if (!service.isFree && service.price) {
          totalPrice += service.price;
        }
      });
      
      // Generate QR code data (booking summary)
      const qrData = JSON.stringify({
        location: bookingData.location,
        locationId: bookingData.locationId,
        services: bookingData.services,
        date: bookingData.date,
        time: bookingData.time,
        name: bookingData.name,
        phone: bookingData.phone,
        timestamp: new Date().toISOString()
      });
      
      // Encode for QR code URL (using QR Server API)
      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}`;
      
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
              </div>
              
              <div class="flex justify-between items-start py-2 border-b border-gray-200">
                <span class="font-montserrat font-semibold text-sm text-gray-600 min-w-[120px]">
                  Chuyên Viên:
                </span>
                <span class="font-futura text-spa-ink flex-1 text-right text-base">${bookingData.staff}</span>
              </div>
              <div class="flex justify-between items-start py-2 border-b border-gray-200">
                <span class="font-montserrat font-semibold text-sm text-gray-600 min-w-[120px]">
                  Ngày/Giờ:
                </span>
                <span class="font-futura text-spa-ink flex-1 text-right text-base">${bookingData.date} - ${bookingData.time}</span>
              </div>
              <div class="flex justify-between items-start py-2 border-b border-gray-200">
                <span class="font-montserrat font-semibold text-sm text-gray-600 min-w-[120px]">
                  Họ Tên:
                </span>
                <span class="font-futura text-spa-ink flex-1 text-right text-base">${bookingData.name}</span>
              </div>
              <div class="flex justify-between items-start py-2">
                <span class="font-montserrat font-semibold text-sm text-gray-600 min-w-[120px]">
                  SĐT:
                </span>
                <span class="font-futura text-spa-ink flex-1 text-right text-base">${bookingData.phone}</span>
              </div>
            </div>
          </div>
          
          <!-- QR Code Section -->
          <div class="bg-white p-6 rounded-2xl border-2 border-spa-primary/20 text-center">
            <h4 class="font-montserrat font-bold text-base text-spa-ink mb-3 flex items-center justify-center gap-2">
              <i class="material-icons text-spa-primary">qr_code_2</i>
              Mã QR Đặt Lịch
            </h4>
            <p class="text-sm text-gray-600 mb-4 font-futura">Lưu mã QR này để check-in nhanh tại spa</p>
            
            <div class="flex justify-center mb-3">
              <div class="p-4 bg-white rounded-xl shadow-lg border border-gray-100">
                <img src="${qrCodeUrl}" alt="Booking QR Code" class="w-48 h-48" />
              </div>
            </div>
            
            <p class="text-xs text-gray-500 font-futura">Quét mã QR tại quầy lễ tân để xác nhận đặt lịch</p>
          </div>
          
          <div class="text-center p-3 bg-white rounded-xl border border-spa-secondary/20">
            <div class="flex items-center justify-center gap-2 text-spa-secondary">
              <i class="material-icons text-xl">info</i>
              <p class="font-futura text-sm text-gray-600">
                IVY Spa sẽ liên hệ xác nhận trong vòng 30 phút
              </p>
            </div>
          </div>
        </div>
      `;
    }
    
    stepContainer.innerHTML = content;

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

// ========================================
// HELPER FUNCTIONS FOR UI
// ========================================

/**
 * Render staff options for dropdown
 */
function renderStaffOptions(): string {
  if (!allStaff || allStaff.length === 0) {
    return '<option value="any">Chưa có chuyên viên</option>';
  }
  
  const sortedStaff = [...allStaff].sort((a, b) => {
    if ((a as any).featured && !(b as any).featured) return -1;
    if (!(a as any).featured && (b as any).featured) return 1;
    return ((a as any).displayOrder || 999) - ((b as any).displayOrder || 999);
  });
  
  return sortedStaff.map(staff => {
    const stars = (staff as any).featured ? ' ⭐⭐⭐⭐⭐' : '';
    const title = (staff as any).title || (staff as any).role || 'Chuyên Viên';
    return `<option value="${staff.id}">${(staff as any).name || staff.name.vi} - ${title}${stars}</option>`;
  }).join('');
}

/**
 * Update first-time customer status
 */
function updateFirstTimeStatus(): void {
  const checkbox = document.getElementById('first-time-checkbox') as HTMLInputElement;
  if (checkbox) {
    bookingData.isFirstTime = checkbox.checked;
  }
}

/**
 * Show message notification
 */
function showMessage(message: string): void {
  const messageBox = document.getElementById('message-box');
  const messageContent = document.getElementById('message-content');
  
  if (messageBox && messageContent) {
    messageContent.textContent = message;
    messageBox.classList.remove('hidden');
    
    setTimeout(() => {
      messageBox.classList.add('hidden');
    }, 3000);
  } else {
    alert(message);
  }
}

// ========================================
// NAVIGATION & VALIDATION
// ========================================

/**
 * Handle next step button click
 */
function handleNextStep(): void {
  if (bookingStep < totalSteps) {
    // Validate step 1
    if (bookingStep === 1) {
      if (!bookingData.locationId) {
        showMessage('⚠️ Vui lòng chọn chi nhánh');
        return;
      }
    } 
    // Validate step 2
    else if (bookingStep === 2) {
      if (bookingData.services.length === 0) {
        showMessage('⚠️ Vui lòng chọn ít nhất một dịch vụ');
        return;
      }
    } 
    // Validate step 3
    else if (bookingStep === 3) {
      const staffSelect = document.getElementById('select-staff') as HTMLSelectElement;
      const dateInput = document.getElementById('select-date') as HTMLInputElement;
      const timeSelect = document.getElementById('select-time') as HTMLSelectElement;

      if (staffSelect && staffSelect.value === "") {
        showMessage('⚠️ Vui lòng chọn chuyên viên');
        return;
      }
      if (dateInput && dateInput.value === "") {
        showMessage('⚠️ Vui lòng chọn ngày');
        return;
      }
      if (timeSelect && timeSelect.value === "") {
        showMessage('⚠️ Vui lòng chọn giờ');
        return;
      }
      
      if (staffSelect && staffSelect.selectedIndex >= 0) {
        bookingData.staffId = staffSelect.value;
        const selectedOption = staffSelect.options[staffSelect.selectedIndex];
        bookingData.staff = selectedOption ? selectedOption.text : '';
      }
      if (dateInput) bookingData.date = dateInput.value;
      if (timeSelect && timeSelect.selectedIndex >= 0) {
        const selectedOption = timeSelect.options[timeSelect.selectedIndex];
        bookingData.time = selectedOption ? selectedOption.text : '';
      }
    } 
    // Validate step 4
    else if (bookingStep === 4) {
      const nameInput = document.getElementById('input-name') as HTMLInputElement;
      const phoneInput = document.getElementById('input-phone') as HTMLInputElement;
      const consentCheckbox = document.getElementById('booking-consent') as HTMLInputElement;
      
      if (nameInput && nameInput.value.trim() === "" || phoneInput && phoneInput.value.trim() === "") {
        showMessage('⚠️ Vui lòng nhập đầy đủ thông tin');
        return;
      }
      
      if (!consentCheckbox || !consentCheckbox.checked) {
        showMessage(t('consent.required') || '⚠️ Bạn cần đồng ý với chính sách bảo mật để tiếp tục.');
        return;
      }
      
      if (nameInput) bookingData.name = nameInput.value;
      if (phoneInput) bookingData.phone = phoneInput.value;
    }
    
    bookingStep++;
    updateBookingUI();
  } else if (bookingStep === totalSteps) {
    // Submit booking
    const modal = document.getElementById('booking-modal');
    if (modal) {
      modal.classList.remove('is-open');
      document.body.style.overflow = '';
    }
    
    setTimeout(() => {
      const successMsg = bookingData.isFirstTime ? 
        '✅ Đặt lịch thành công! Bạn sẽ nhận được phân tích da miễn phí. IVY Spa sẽ liên hệ xác nhận trong 30 phút. Cảm ơn bạn! 🎉' :
        '✅ Đặt lịch thành công! IVY Spa sẽ liên hệ xác nhận trong vòng 30 phút. Cảm ơn bạn!';
      showMessage(successMsg);
    }, 300);
    
    // Reset booking
    bookingStep = 1;
    Object.keys(bookingData).forEach(key => {
      const typedKey = key as keyof BookingData;
      if (typedKey === 'isFirstTime') {
        bookingData[typedKey] = true;
      } else if (typedKey === 'gpsLocation') {
        bookingData[typedKey] = null;
      } else if (typedKey === 'services' || typedKey === 'selectedServices') {
        bookingData[typedKey] = [];
      } else {
        (bookingData[typedKey] as any) = '';
      }
    });
    updateBookingUI();
  }
}

/**
 * Handle previous step button click
 */
function handlePrevStep(): void {
  if (bookingStep > 1) {
    bookingStep--;
    updateBookingUI();
  }
}

// Make navigation functions global
window.handleNextStep = handleNextStep;
window.handlePrevStep = handlePrevStep;
window.updateFirstTimeStatus = updateFirstTimeStatus;
window.showMessage = showMessage;

// ========================================
// SERVICE SELECTION
// ========================================

/**
 * Select a location
 */
function selectLocation(locationId: string): void {
  const location = locations.find(loc => loc.id === locationId);
  if (location) {
    bookingData.location = getLocationName(location);
    bookingData.locationId = location.id;
    localStorage.setItem('ivySelectedLocation', locationId);
    console.log('[Booking Modal] Location selected:', bookingData.location);
    
    // Auto advance to next step
    setTimeout(() => handleNextStep(), 500);
  }
}

// Make selectLocation global
window.selectLocation = selectLocation;

/**
 * Filter services by category
 */
function filterByCategory(categoryId: string): void {
  if (bookingData.categoryFilter === categoryId) {
    bookingData.categoryFilter = '';
  } else {
    bookingData.categoryFilter = categoryId;
  }
  updateServicesListOnly();
}

/**
 * Clear category filter
 */
function clearCategoryFilter(): void {
  bookingData.categoryFilter = '';
  updateServicesListOnly();
}

/**
 * Toggle service selection
 */
function toggleService(serviceId: string): void {
  const service = allServices.find(s => s.id === serviceId);
  if (!service) return;
  
  const index = bookingData.services.indexOf(serviceId);
  
  if (index > -1) {
    bookingData.services.splice(index, 1);
    const serviceIndex = bookingData.selectedServices.findIndex(s => s.id === serviceId);
    if (serviceIndex > -1) {
      bookingData.selectedServices.splice(serviceIndex, 1);
    }
  } else {
    bookingData.services.push(serviceId);
    bookingData.selectedServices.push(service);
  }
  
  updateServicesListOnly();
}

/**
 * Update services list only (without re-rendering entire step)
 */
function updateServicesListOnly(): void {
  const servicesList = document.getElementById('services-list');
  
  if (!servicesList) return;
  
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
      return nameVi.includes(query) || nameEn.includes(query);
    });
  }
  
  // Helper functions
  const getServiceName = (service: Service) => service.name[getCurrentLanguage()] || service.name.vi;
  const getCategoryName = (catId: string) => {
    const cat = serviceCategories.find(c => c.id === catId);
    return cat ? (cat.name[getCurrentLanguage()] || cat.name.vi) : '';
  };
  const formatPrice = (service: Service) => {
    if (service.isFree || service.price === 0) return t('common.free');
    if ((service as any).priceMax) return `$${service.price} - $${(service as any).priceMax}`;
    return `$${service.price}`;
  };
  const formatDuration = (minutes: number) => {
    if (!minutes || minutes === 0) return '';
    return `${minutes} ${t('common.min')}`;
  };
  
  // Update services list HTML
  servicesList.innerHTML = filteredServices.map(service => {
    const isSelected = bookingData.services.includes(service.id);
    const serviceName = getServiceName(service);
    const categoryName = getCategoryName(service.categoryId);
    const price = formatPrice(service);
    const duration = formatDuration(service.duration || 0);
    const category = serviceCategories.find(c => c.id === service.categoryId);
    const categoryIcon = category ? category.icon : 'spa';
    const isFreeService = service.isFree || service.price === 0;
    
    return `
    <button type="button"
      class="service-card w-full p-3 rounded-lg border ${isSelected ? 'border-spa-primary bg-spa-primary/5' : isFreeService ? 'border-spa-gold bg-spa-gold/10' : 'border-gray-200'} text-left transition-all hover:border-spa-primary hover:shadow-sm"
      data-service-id="${service.id}"
      onclick="toggleService('${service.id}')">
      <div class="flex items-center gap-3">
        <div class="flex-shrink-0">
          <div class="w-12 h-12 rounded-lg ${isFreeService ? 'bg-gradient-to-br from-spa-gold to-amber-400' : 'bg-spa-primary/10'} flex items-center justify-center">
            <i class="material-icons ${isFreeService ? 'text-white' : 'text-spa-primary'} text-2xl">${categoryIcon}</i>
          </div>
        </div>
        
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between gap-2 mb-0.5">
            <h4 class="font-montserrat font-semibold text-spa-ink text-sm leading-tight">${serviceName}</h4>
            <div class="w-6 h-6 rounded-full ${isSelected ? 'bg-spa-primary' : 'bg-gray-200'} flex items-center justify-center transition-colors flex-shrink-0">
              <i class="material-icons text-white text-base">${isSelected ? 'check' : 'add'}</i>
            </div>
          </div>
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
          </div>
        </div>
      </div>
    </button>
    `;
  }).join('') || `
    <div class="text-center py-12">
      <i class="material-icons text-gray-300 text-6xl mb-4">search_off</i>
      <p class="text-gray-500 font-futura">${t('booking.noServicesFound')}</p>
    </div>
  `;
  
  // Update selected badges if container exists
  const badgesContainer = document.getElementById('selected-services-badges');
  if (badgesContainer) {
    const parent = badgesContainer.closest('.bg-spa-primary\\/5');
    if (parent) {
      if (bookingData.services.length === 0) {
        (parent as HTMLElement).style.display = 'none';
      } else {
        (parent as HTMLElement).style.display = 'block';
        const countSpan = parent.querySelector('.font-montserrat.font-semibold');
        if (countSpan) {
          countSpan.textContent = `${t('booking.selectedServices')}: ${bookingData.services.length}`;
        }
        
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
function handleServiceSearch(value: string): void {
  searchQuery = value;
  updateServicesListOnly();
}

/**
 * Clear service search
 */
function clearServiceSearch(): void {
  searchQuery = '';
  const searchInput = document.getElementById('service-search-input') as HTMLInputElement;
  if (searchInput) {
    searchInput.value = '';
  }
  updateServicesListOnly();
}

/**
 * Toggle filter expanded state
 */
function toggleFilterExpanded(): void {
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
function clearAllServices(): void {
  bookingData.services = [];
  bookingData.selectedServices = [];
  updateServicesListOnly();
}

// Make functions global
window.filterByCategory = filterByCategory;
window.clearCategoryFilter = clearCategoryFilter;
window.toggleService = toggleService;
window.handleServiceSearch = handleServiceSearch;
window.clearServiceSearch = clearServiceSearch;
window.toggleFilterExpanded = toggleFilterExpanded;
window.clearAllServices = clearAllServices;

// ========================================
// GPS LOCATION
// ========================================

/**
 * Calculate distance between two coordinates (Haversine formula)
 */
function getDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Use GPS to find nearest location
 */
function useMyLocation(): void {
  if (!navigator.geolocation) {
    alert('Trình duyệt không hỗ trợ định vị GPS');
    return;
  }
  
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const userLat = position.coords.latitude;
      const userLng = position.coords.longitude;
      
      bookingData.gpsLocation = { lat: userLat, lng: userLng };
      
      let nearestLocation: LocationData | undefined;
      let minDistance = Infinity;
      
      locations.forEach(loc => {
        const distance = getDistance(userLat, userLng, loc.lat, loc.lng);
        if (distance < minDistance) {
          minDistance = distance;
          nearestLocation = loc;
        }
      });
      
      if (nearestLocation !== undefined) {
        bookingData.location = getLocationName(nearestLocation);
        bookingData.locationId = nearestLocation.id;
        console.log('[Booking Modal] Nearest location:', bookingData.location, `(${minDistance.toFixed(1)} km)`);
      }
    },
    (error) => {
      console.error('[Booking Modal] Geolocation error:', error);
      alert('Không thể lấy vị trí của bạn. Vui lòng chọn chi nhánh thủ công.');
    }
  );
}

// ========================================
// DATE & TIME SELECTION
// ========================================

/**
 * Quick select date (today, tomorrow, etc.)
 */
function quickSelectDate(dateValue: string): void {
  const dateInput = document.getElementById('select-date') as HTMLInputElement;
  if (dateInput) {
    dateInput.value = dateValue;
    updateDateSelection();
  }
}

/**
 * Update date selection display
 */
function updateDateSelection(): void {
  document.querySelectorAll('.quick-date-btn').forEach(btn => {
    btn.classList.remove('border-spa-primary', 'bg-spa-subtle', 'font-semibold');
  });
  
  const dateInput = document.getElementById('select-date') as HTMLInputElement;
  if (dateInput && dateInput.value) {
    const selectedBtn = document.querySelector(`button[onclick="quickSelectDate('${dateInput.value}')"]`);
    if (selectedBtn) {
      selectedBtn.classList.add('border-spa-primary', 'bg-spa-subtle', 'font-semibold');
    }
  }
}

/**
 * Show date picker
 */
function showDatePicker(): void {
  const dateInput = document.getElementById('select-date') as HTMLInputElement;
  if (dateInput) {
    dateInput.classList.remove('hidden');
    dateInput.focus();
    dateInput.click();
  }
}

/**
 * Show time picker
 */
function showTimePicker(): void {
  const timeSelect = document.getElementById('select-time') as HTMLSelectElement;
  if (timeSelect) {
    timeSelect.classList.remove('hidden');
    timeSelect.focus();
    timeSelect.click();
  }
}

/**
 * Quick select time period (morning, afternoon, evening)
 */
function quickSelectTime(period: string): void {
  const timeSelect = document.getElementById('select-time') as HTMLSelectElement;
  if (!timeSelect) return;
  
  const periodTimes: Record<string, string> = {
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

/**
 * Update time selection display
 */
function updateTimeSelection(selectedPeriod: string | null = null): void {
  document.querySelectorAll('.quick-time-btn').forEach(btn => {
    btn.classList.remove('border-spa-primary', 'bg-spa-subtle');
  });
  
  const timeSelect = document.getElementById('select-time') as HTMLSelectElement;
  if (!timeSelect || !timeSelect.value) return;
  
  const timeValue = timeSelect.value;
  const hourStr = timeValue.split(':')[0];
  if (!hourStr) return;
  
  const hour = parseInt(hourStr);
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

// Make functions global
window.quickSelectDate = quickSelectDate;
window.updateDateSelection = updateDateSelection;
window.showDatePicker = showDatePicker;
window.showTimePicker = showTimePicker;
window.quickSelectTime = quickSelectTime;
window.updateTimeSelection = updateTimeSelection;

// ========================================
// GLOBAL FUNCTIONS
// ========================================

/**
 * Open booking modal (basic)
 */
function openBookingModal(locationId?: string): void {
  if (window.openBookingModalWithLocation) {
    window.openBookingModalWithLocation(locationId || null);
  }
}

/**
 * Open booking modal with pre-selected service(s)
 */
function openBookingModalWithService(serviceIds: string | string[], locationId: string | null = null): void {
  console.log('[Booking Modal] Opening with service(s):', serviceIds);
  
  const serviceIdsArray = Array.isArray(serviceIds) ? serviceIds : [serviceIds];
  
  if (window.openBookingModalWithLocation) {
    window.openBookingModalWithLocation(locationId);
  }
  
  setTimeout(() => {
    serviceIdsArray.forEach(serviceId => {
      const service = allServices.find(s => s.id === serviceId);
      if (service && !bookingData.services.includes(serviceId)) {
        bookingData.services.push(serviceId);
        bookingData.selectedServices.push(service);
        console.log('[Booking Modal] Pre-selected service:', service.name?.vi || service.name);
      }
    });
    
    if (bookingStep === 2) {
      updateServicesListOnly();
    }
  }, 300);
}

/**
 * Open booking modal with category filter
 */
function openBookingModalWithCategory(categoryId: string, locationId: string | null = null): void {
  console.log('[Booking Modal] Opening with category filter:', categoryId);
  
  bookingData.categoryFilter = categoryId;
  
  if (window.openBookingModalWithLocation) {
    window.openBookingModalWithLocation(locationId);
  }
  
  setTimeout(() => {
    if (bookingStep === 2) {
      updateServicesListOnly();
    }
  }, 300);
}

// ========================================
// WINDOW GLOBALS
// ========================================

window.openBookingModal = openBookingModal;
window.openBookingModalWithService = openBookingModalWithService;
window.openBookingModalWithCategory = openBookingModalWithCategory;
window.initBookingModal = initBookingModal;

// ========================================
// I18N SUBSCRIPTION
// ========================================

if (window.i18n) {
  window.i18n.subscribe((newLang: Language) => {
    console.log('[Booking Modal] Language changed to:', newLang);
    if (bookingStep > 0) {
      updateBookingUI();
    }
  });
}

// ========================================
// AUTO-INITIALIZE
// ========================================

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBookingModal);
} else {
  initBookingModal();
}

// ========================================
// EXPORTS
// ========================================

export {
  initBookingModal,
  openBookingModal,
  openBookingModalWithService,
  openBookingModalWithCategory,
  selectLocation,
  toggleService,
  clearAllServices,
  useMyLocation
};
