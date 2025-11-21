/**
 * Contact Form Handler
 * Form validation and submission with real-time feedback
 * 
 * @module components/contact-form
 * @version 2.0.0 (TypeScript)
 */

// ========================================
// TYPE DEFINITIONS
// ========================================

type FieldName = 'name' | 'phone' | 'email' | 'service' | 'message';

interface FormData {
    name: string;
    phone: string;
    email: string;
    service: string;
    message: string;
}

type Validator = (value: string) => string;

// ========================================
// VALIDATION RULES
// ========================================

const validators: Record<FieldName, Validator> = {
    name: (value: string): string => {
        if (!value || value.trim().length < 2) {
            return 'Vui lòng nhập họ tên (ít nhất 2 ký tự)';
        }
        return '';
    },
    phone: (value: string): string => {
        const phoneRegex = /^(0|\+84)[0-9]{9,10}$/;
        if (!value || !phoneRegex.test(value.replace(/\s/g, ''))) {
            return 'Vui lòng nhập số điện thoại hợp lệ';
        }
        return '';
    },
    email: (value: string): string => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value || !emailRegex.test(value)) {
            return 'Vui lòng nhập email hợp lệ';
        }
        return '';
    },
    service: (value: string): string => {
        if (!value) {
            return 'Vui lòng chọn dịch vụ';
        }
        return '';
    },
    message: (value: string): string => {
        if (!value || value.trim().length < 10) {
            return 'Vui lòng nhập nội dung (ít nhất 10 ký tự)';
        }
        return '';
    }
};

// ========================================
// VALIDATION FUNCTIONS
// ========================================

/**
 * Validate single field
 */
function validateField(fieldName: FieldName, value: string): boolean {
    const error = validators[fieldName](value);
    const errorElement = document.getElementById(`${fieldName}Error`);
    
    if (errorElement) {
        errorElement.textContent = error;
    }
    
    return !error;
}

/**
 * Capitalize first letter
 */
function capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Get field element ID from field name
 */
function getFieldElementId(fieldName: FieldName): string {
    return `contact${capitalize(fieldName)}`;
}

// ========================================
// EVENT HANDLERS
// ========================================

/**
 * Setup real-time validation for all fields
 */
function setupRealtimeValidation(fields: FieldName[]): void {
    fields.forEach(fieldName => {
        const element = document.getElementById(getFieldElementId(fieldName)) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
        if (!element) return;
        
        // Validate on blur
        element.addEventListener('blur', function(this: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) {
            validateField(fieldName, this.value);
        });
        
        // Clear error on input
        element.addEventListener('input', function(this: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) {
            const errorElement = document.getElementById(`${fieldName}Error`);
            if (errorElement && errorElement.textContent) {
                validateField(fieldName, this.value);
            }
        });
    });
}

/**
 * Handle form submission
 */
function handleFormSubmit(
    e: Event, 
    form: HTMLFormElement, 
    formSuccess: HTMLElement, 
    fields: FieldName[]
): void {
    e.preventDefault();
    
    // Validate all fields
    let isValid = true;
    const formData: Partial<FormData> = {};
    
    fields.forEach(fieldName => {
        const element = document.getElementById(getFieldElementId(fieldName)) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
        if (element) {
            const value = element.value;
            formData[fieldName] = value;
            
            if (!validateField(fieldName, value)) {
                isValid = false;
            }
        }
    });
    
    if (!isValid) {
        return;
    }
    
    // Simulate form submission (replace with actual API call)
    console.log('Form submitted:', formData);
    
    // Show success message
    form.style.display = 'none';
    formSuccess.classList.add('active');
    
    // Reset form
    form.reset();
    
    // Clear all error messages
    fields.forEach(fieldName => {
        const errorElement = document.getElementById(`${fieldName}Error`);
        if (errorElement) {
            errorElement.textContent = '';
        }
    });
}

/**
 * Handle back to form button
 */
function handleBackToForm(form: HTMLFormElement, formSuccess: HTMLElement): void {
    formSuccess.classList.remove('active');
    form.style.display = 'block';
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize contact form
 */
function initContactForm(): void {
    const form = document.getElementById('contactForm') as HTMLFormElement | null;
    const formSuccess = document.getElementById('formSuccess') as HTMLElement | null;
    const btnBackToForm = document.getElementById('btnBackToForm') as HTMLButtonElement | null;
    
    if (!form || !formSuccess) return;
    
    const fields: FieldName[] = ['name', 'phone', 'email', 'service', 'message'];
    
    // Setup real-time validation
    setupRealtimeValidation(fields);
    
    // Form submission
    form.addEventListener('submit', (e) => {
        handleFormSubmit(e, form, formSuccess, fields);
    });
    
    // Back to form button
    if (btnBackToForm) {
        btnBackToForm.addEventListener('click', () => {
            handleBackToForm(form, formSuccess);
        });
    }
}

// Initialize IIFE-style
initContactForm();

// Export for module usage
export { initContactForm };
