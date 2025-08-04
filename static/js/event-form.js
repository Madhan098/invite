// Event Form JavaScript for EventCraftPro

document.addEventListener('DOMContentLoaded', function() {
    const eventForm = document.getElementById('eventForm');
    const dynamicFields = document.getElementById('dynamicFields');
    const eventTypeRadios = document.querySelectorAll('input[name="eventType"]');
    
    // Event type specific form fields
    const eventTypeFields = {
        wedding: [
            {
                type: 'text',
                id: 'brideName',
                name: 'brideName',
                label: "Bride's Name",
                required: true,
                placeholder: "Enter bride's full name"
            },
            {
                type: 'text',
                id: 'groomName',
                name: 'groomName',
                label: "Groom's Name",
                required: true,
                placeholder: "Enter groom's full name"
            }
        ],
        birthday: [
            {
                type: 'text',
                id: 'personName',
                name: 'personName',
                label: "Birthday Person's Name",
                required: true,
                placeholder: "Enter the birthday person's name"
            },
            {
                type: 'number',
                id: 'age',
                name: 'age',
                label: 'Age (Optional)',
                required: false,
                placeholder: 'Enter age',
                min: 1,
                max: 150
            }
        ],
        anniversary: [
            {
                type: 'text',
                id: 'coupleName',
                name: 'coupleName',
                label: "Couple's Names",
                required: true,
                placeholder: "e.g., John & Jane Smith"
            },
            {
                type: 'number',
                id: 'yearsMarried',
                name: 'yearsMarried',
                label: 'Years Married',
                required: true,
                placeholder: 'Enter number of years',
                min: 1,
                max: 100
            }
        ],
        babyshower: [
            {
                type: 'text',
                id: 'parentName',
                name: 'parentName',
                label: "Parent's Name",
                required: true,
                placeholder: "Enter the expecting parent's name"
            },
            {
                type: 'select',
                id: 'babyGender',
                name: 'babyGender',
                label: 'Baby Gender (Optional)',
                required: false,
                options: [
                    { value: '', text: 'Select gender (optional)' },
                    { value: 'boy', text: 'Boy' },
                    { value: 'girl', text: 'Girl' },
                    { value: 'surprise', text: 'Surprise!' }
                ]
            }
        ],
        graduation: [
            {
                type: 'text',
                id: 'graduateName',
                name: 'graduateName',
                label: "Graduate's Name",
                required: true,
                placeholder: "Enter the graduate's name"
            },
            {
                type: 'text',
                id: 'degree',
                name: 'degree',
                label: 'Degree/Achievement',
                required: true,
                placeholder: "e.g., Bachelor of Science, High School Diploma"
            },
            {
                type: 'text',
                id: 'school',
                name: 'school',
                label: 'School/Institution',
                required: false,
                placeholder: 'Enter school or institution name'
            }
        ],
        retirement: [
            {
                type: 'text',
                id: 'retireeeName',
                name: 'retireeeName',
                label: "Retiree's Name",
                required: true,
                placeholder: "Enter the retiree's name"
            },
            {
                type: 'number',
                id: 'yearsOfService',
                name: 'yearsOfService',
                label: 'Years of Service',
                required: true,
                placeholder: 'Enter years of service',
                min: 1,
                max: 70
            },
            {
                type: 'text',
                id: 'company',
                name: 'company',
                label: 'Company/Organization',
                required: false,
                placeholder: 'Enter company or organization name'
            }
        ]
    };
    
    // Listen for event type changes
    eventTypeRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            if (this.checked) {
                updateDynamicFields(this.value);
                updateFormStyles(this.value);
            }
        });
    });
    
    // Update dynamic fields based on event type
    function updateDynamicFields(eventType) {
        dynamicFields.innerHTML = '';
        
        const fields = eventTypeFields[eventType] || [];
        
        if (fields.length > 0) {
            const fieldsContainer = document.createElement('div');
            fieldsContainer.className = 'dynamic-fields-container mb-4';
            
            const title = document.createElement('h5');
            title.className = 'text-primary mb-3';
            title.innerHTML = `<i class="fas fa-info-circle me-2"></i>Event Details`;
            fieldsContainer.appendChild(title);
            
            const row = document.createElement('div');
            row.className = 'row g-3';
            
            fields.forEach((field, index) => {
                const col = document.createElement('div');
                col.className = fields.length === 1 ? 'col-12' : 'col-md-6';
                
                const fieldHtml = createFieldHtml(field);
                col.innerHTML = fieldHtml;
                row.appendChild(col);
            });
            
            fieldsContainer.appendChild(row);
            dynamicFields.appendChild(fieldsContainer);
            
            // Add animation
            fieldsContainer.style.opacity = '0';
            fieldsContainer.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                fieldsContainer.style.transition = 'all 0.3s ease';
                fieldsContainer.style.opacity = '1';
                fieldsContainer.style.transform = 'translateY(0)';
            }, 50);
        }
    }
    
    // Create HTML for form field
    function createFieldHtml(field) {
        let html = `<label for="${field.id}" class="form-label">${field.label}`;
        if (field.required) {
            html += ' <span class="text-danger">*</span>';
        }
        html += '</label>';
        
        if (field.type === 'select') {
            html += `<select class="form-select" id="${field.id}" name="${field.name}"${field.required ? ' required' : ''}>`;
            field.options.forEach(option => {
                html += `<option value="${option.value}">${option.text}</option>`;
            });
            html += '</select>';
        } else if (field.type === 'textarea') {
            html += `<textarea class="form-control" id="${field.id}" name="${field.name}" rows="${field.rows || 3}"${field.required ? ' required' : ''} placeholder="${field.placeholder || ''}"></textarea>`;
        } else {
            html += `<input type="${field.type}" class="form-control" id="${field.id}" name="${field.name}"${field.required ? ' required' : ''} placeholder="${field.placeholder || ''}"`;
            
            if (field.min !== undefined) html += ` min="${field.min}"`;
            if (field.max !== undefined) html += ` max="${field.max}"`;
            
            html += '>';
        }
        
        return html;
    }
    
    // Update form styles based on event type
    function updateFormStyles(eventType) {
        const colors = {
            wedding: '#e91e63',
            birthday: '#ff9800',
            anniversary: '#9c27b0',
            babyshower: '#2196f3',
            graduation: '#4caf50',
            retirement: '#795548'
        };
        
        const color = colors[eventType] || '#6366f1';
        
        // Update CSS custom property
        document.documentElement.style.setProperty('--event-color', color);
        
        // Add event-specific class to form
        eventForm.className = eventForm.className.replace(/event-type-\w+/g, '');
        eventForm.classList.add(`event-type-${eventType}`);
    }
    
    // Form validation
    function validateForm() {
        const formData = new FormData(eventForm);
        const errors = [];
        
        // Check if event type is selected
        const selectedEventType = formData.get('eventType');
        if (!selectedEventType) {
            errors.push('Please select an event type');
        }
        
        // Validate required fields
        const requiredFields = eventForm.querySelectorAll('[required]');
        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                const label = field.previousElementSibling.textContent.replace(' *', '');
                errors.push(`${label} is required`);
                field.classList.add('is-invalid');
            } else {
                field.classList.remove('is-invalid');
            }
        });
        
        // Validate email format (if email field exists)
        const emailFields = eventForm.querySelectorAll('input[type="email"]');
        emailFields.forEach(field => {
            if (field.value && !validateEmail(field.value)) {
                errors.push('Please enter a valid email address');
                field.classList.add('is-invalid');
            }
        });
        
        // Validate phone format (if phone field exists)
        const phoneFields = eventForm.querySelectorAll('input[type="tel"]');
        phoneFields.forEach(field => {
            if (field.value && !validatePhone(field.value)) {
                errors.push('Please enter a valid phone number');
                field.classList.add('is-invalid');
            }
        });
        
        // Validate date (must be future date)
        const dateField = document.getElementById('eventDate');
        if (dateField && dateField.value) {
            const eventDate = new Date(dateField.value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (eventDate < today) {
                errors.push('Event date must be in the future');
                dateField.classList.add('is-invalid');
            } else {
                dateField.classList.remove('is-invalid');
            }
        }
        
        return errors;
    }
    
    // Form submission
    if (eventForm) {
        eventForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Clear previous error messages
            document.querySelectorAll('.error-message').forEach(el => el.remove());
            
            // Validate form
            const errors = validateForm();
            
            if (errors.length > 0) {
                showFormErrors(errors);
                return;
            }
            
            // Collect form data
            const formData = new FormData(eventForm);
            const eventData = {};
            
            for (let [key, value] of formData.entries()) {
                eventData[key] = value;
            }
            
            // Show loading state
            const submitBtn = eventForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Processing...';
            submitBtn.disabled = true;
            
            // Submit to server
            fetch('/submit-event', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(eventData)
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showSuccess('Event details saved! Redirecting to template selection...');
                    setTimeout(() => {
                        window.location.href = '/select-template';
                    }, 1500);
                } else {
                    showError(data.message || 'An error occurred while saving your event details');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showError('An error occurred. Please check your connection and try again.');
            })
            .finally(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            });
        });
    }
    
    // Show form validation errors
    function showFormErrors(errors) {
        const errorContainer = document.createElement('div');
        errorContainer.className = 'alert alert-danger error-message';
        errorContainer.innerHTML = `
            <i class="fas fa-exclamation-triangle me-2"></i>
            <strong>Please fix the following errors:</strong>
            <ul class="mb-0 mt-2">
                ${errors.map(error => `<li>${error}</li>`).join('')}
            </ul>
        `;
        
        eventForm.insertBefore(errorContainer, eventForm.firstChild);
        
        // Scroll to top of form
        errorContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    
    // Auto-save form data to localStorage
    function autoSaveForm() {
        const formData = new FormData(eventForm);
        const eventData = {};
        
        for (let [key, value] of formData.entries()) {
            eventData[key] = value;
        }
        
        localStorage.setItem('eventFormData', JSON.stringify(eventData));
    }
    
    // Restore form data from localStorage
    function restoreFormData() {
        const savedData = localStorage.getItem('eventFormData');
        if (savedData) {
            try {
                const eventData = JSON.parse(savedData);
                
                Object.keys(eventData).forEach(key => {
                    const field = eventForm.querySelector(`[name="${key}"]`);
                    if (field) {
                        if (field.type === 'radio') {
                            const radioButton = eventForm.querySelector(`input[name="${key}"][value="${eventData[key]}"]`);
                            if (radioButton) {
                                radioButton.checked = true;
                                radioButton.dispatchEvent(new Event('change'));
                            }
                        } else {
                            field.value = eventData[key];
                        }
                    }
                });
                
                showSuccess('Previous form data restored');
            } catch (error) {
                console.error('Error restoring form data:', error);
            }
        }
    }
    
    // Clear saved form data
    function clearSavedData() {
        localStorage.removeItem('eventFormData');
    }
    
    // Auto-save on form changes
    eventForm.addEventListener('input', debounce(autoSaveForm, 1000));
    eventForm.addEventListener('change', autoSaveForm);
    
    // Restore form data on page load
    restoreFormData();
    
    // Clear saved data on successful submission
    eventForm.addEventListener('submit', function() {
        setTimeout(clearSavedData, 2000);
    });
    
    // Set minimum date to today
    const dateField = document.getElementById('eventDate');
    if (dateField) {
        const today = new Date().toISOString().split('T')[0];
        dateField.min = today;
    }
    
    // Add real-time validation
    eventForm.addEventListener('blur', function(e) {
        if (e.target.hasAttribute('required') && !e.target.value.trim()) {
            e.target.classList.add('is-invalid');
        } else {
            e.target.classList.remove('is-invalid');
        }
    }, true);
});

// Utility functions
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /^[\+]?[1-9][\d]{0,15}$/;
    return re.test(phone.replace(/\s+/g, ''));
}

function showSuccess(message) {
    showToast(message, 'success');
}

function showError(message) {
    showToast(message, 'danger');
}

function showToast(message, type) {
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-white bg-${type} border-0`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">${message}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;
    
    const container = getOrCreateToastContainer();
    container.appendChild(toast);
    
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
    
    toast.addEventListener('hidden.bs.toast', () => {
        toast.remove();
    });
}

function getOrCreateToastContainer() {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container position-fixed top-0 end-0 p-3';
        container.style.zIndex = '1055';
        document.body.appendChild(container);
    }
    return container;
}

function debounce(func, wait, immediate) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            timeout = null;
            if (!immediate) func(...args);
        };
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        if (callNow) func(...args);
    };
}
