(function() {
    'use strict';
    
    const form = document.getElementById('contactForm');
    const formSuccess = document.getElementById('formSuccess');
    const btnBackToForm = document.getElementById('btnBackToForm');
    
    // Validation rules
    const validators = {
        name: (value) => {
            if (!value || value.trim().length < 2) {
                return 'Vui lòng nhập họ tên (ít nhất 2 ký tự)';
            }
            return '';
        },
        phone: (value) => {
            const phoneRegex = /^(0|\+84)[0-9]{9,10}$/;
            if (!value || !phoneRegex.test(value.replace(/\s/g, ''))) {
                return 'Vui lòng nhập số điện thoại hợp lệ';
            }
            return '';
        },
        email: (value) => {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!value || !emailRegex.test(value)) {
                return 'Vui lòng nhập email hợp lệ';
            }
            return '';
        },
        service: (value) => {
            if (!value) {
                return 'Vui lòng chọn dịch vụ';
            }
            return '';
        },
        message: (value) => {
            if (!value || value.trim().length < 10) {
                return 'Vui lòng nhập nội dung (ít nhất 10 ký tự)';
            }
            return '';
        }
    };
    
    // Validate single field
    function validateField(fieldName, value) {
        const error = validators[fieldName](value);
        const errorElement = document.getElementById(`${fieldName}Error`);
        
        if (errorElement) {
            errorElement.textContent = error;
        }
        
        return !error;
    }
    
    // Real-time validation
    const fields = ['name', 'phone', 'email', 'service', 'message'];
    fields.forEach(fieldName => {
        const element = document.getElementById(`contact${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)}`);
        if (element) {
            element.addEventListener('blur', function() {
                validateField(fieldName, this.value);
            });
            
            element.addEventListener('input', function() {
                // Clear error on input
                const errorElement = document.getElementById(`${fieldName}Error`);
                if (errorElement && errorElement.textContent) {
                    validateField(fieldName, this.value);
                }
            });
        }
    });
    
    // Form submission
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Validate all fields
            let isValid = true;
            const formData = {};
            
            fields.forEach(fieldName => {
                const element = document.getElementById(`contact${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)}`);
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
        });
    }
    
    // Back to form button
    if (btnBackToForm) {
        btnBackToForm.addEventListener('click', function() {
            formSuccess.classList.remove('active');
            form.style.display = 'block';
        });
    }
})();
