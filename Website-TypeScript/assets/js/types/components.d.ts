/**
 * UI Component Type Definitions
 * Modals, Carousels, Galleries, etc.
 */

// ========================================
// MODAL TYPES
// ========================================

export interface ModalOptions {
  closeOnBackdrop?: boolean;
  closeOnEsc?: boolean;
  animation?: 'fade' | 'slide' | 'zoom';
  onOpen?: () => void;
  onClose?: () => void;
  onOpened?: () => void;
  onClosed?: () => void;
}

export interface ModalState {
  isOpen: boolean;
  element: HTMLElement | null;
  backdrop: HTMLElement | null;
}

// ========================================
// CAROUSEL TYPES
// ========================================

export interface CarouselOptions {
  autoplay?: boolean;
  interval?: number; // milliseconds
  loop?: boolean;
  itemsPerView?: number;
  itemsToScroll?: number;
  gap?: number; // pixels
  navigation?: boolean;
  pagination?: boolean;
  breakpoints?: Record<number, Partial<CarouselOptions>>;
  onSlideChange?: (index: number) => void;
}

export interface CarouselState {
  currentIndex: number;
  itemCount: number;
  isAutoPlaying: boolean;
  isDragging: boolean;
}

// ========================================
// GALLERY TYPES
// ========================================

export interface GalleryImage {
  src: string;
  alt: string;
  thumbnail?: string;
  caption?: string;
}

export interface GalleryOptions {
  startIndex?: number;
  loop?: boolean;
  keyboard?: boolean;
  zoom?: boolean;
  download?: boolean;
  counter?: boolean;
  onOpen?: (index: number) => void;
  onClose?: () => void;
}

// ========================================
// ACCORDION TYPES
// ========================================

export interface AccordionOptions {
  allowMultiple?: boolean;
  defaultExpanded?: string[]; // Item IDs
  animation?: boolean;
  onToggle?: (itemId: string, isExpanded: boolean) => void;
}

export interface AccordionItem {
  id: string;
  header: string;
  content: string;
  expanded: boolean;
}

// ========================================
// TABS TYPES
// ========================================

export interface TabsOptions {
  defaultTab?: string;
  onChange?: (tabId: string) => void;
}

export interface Tab {
  id: string;
  label: string;
  content: HTMLElement;
  active: boolean;
}

// ========================================
// DROPDOWN TYPES
// ========================================

export interface DropdownOptions {
  placement?: 'bottom' | 'top' | 'left' | 'right';
  offset?: number;
  closeOnSelect?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
}

export interface DropdownItem {
  id: string;
  label: string;
  value: any;
  disabled?: boolean;
  selected?: boolean;
}

// ========================================
// TOOLTIP TYPES
// ========================================

export interface TooltipOptions {
  placement?: 'top' | 'bottom' | 'left' | 'right';
  offset?: number;
  delay?: number;
  html?: boolean;
}

// ========================================
// NOTIFICATION TYPES
// ========================================

export interface NotificationOptions {
  type?: 'success' | 'error' | 'warning' | 'info';
  duration?: number; // milliseconds, 0 = manual close
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
  dismissible?: boolean;
  onClose?: () => void;
}

export interface Notification {
  id: string;
  message: string;
  type: NotificationOptions['type'];
  element: HTMLElement;
}
