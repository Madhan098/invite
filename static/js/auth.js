// Authentication JavaScript for EventCraftPro

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const otpModal = new bootstrap.Modal(document.getElementById('otpModal'));
    
    // Login form submission
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            
            if (!validateEmail(email)) {
                showError('Please enter a valid email address');
                return;
            }
            
            if (password.length < 6) {
                showError('Password must be at least 6 characters long');
                return;
            }
            
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Signing in...';
            submitBtn.disabled = true;
            
            fetch('/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    if (data.need_verification) {
                        // Show OTP modal
                        if (data.otp) {
                            document.getElementById('displayedOtp').textContent = data.otp;
                            document.getElementById('otpDisplay').style.display = 'block';
                        }
                        otpModal.show();
                        showSuccess(data.message);
                    } else {
                        showSuccess('Login successful! Redirecting...');
                        setTimeout(() => {
                            window.location.href = '/create-invitation';
                        }, 1500);
                    }
                } else {
                    showError(data.message);
                }
            })
            .catch(error => {
                handleFetchError(error);
            })
            .finally(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            });
        });
    }
    
    // Register form submission
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('registerName').value;
            const email = document.getElementById('registerEmail').value;
            const mobile = document.getElementById('registerMobile').value;
            const password = document.getElementById('registerPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            
            // Validation
            if (name.length < 2) {
                showError('Name must be at least 2 characters long');
                return;
            }
            
            if (!validateEmail(email)) {
                showError('Please enter a valid email address');
                return;
            }
            
            if (!validatePhone(mobile)) {
                showError('Please enter a valid mobile number');
                return;
            }
            
            if (password.length < 6) {
                showError('Password must be at least 6 characters long');
                return;
            }
            
            if (password !== confirmPassword) {
                showError('Passwords do not match');
                return;
            }
            
            const submitBtn = registerForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Creating account...';
            submitBtn.disabled = true;
            
            fetch('/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    mobile: mobile,
                    password: password
                })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // Show OTP modal
                    if (data.otp) {
                        document.getElementById('displayedOtp').textContent = data.otp;
                        document.getElementById('otpDisplay').style.display = 'block';
                    }
                    otpModal.show();
                    showSuccess(data.message);
                } else {
                    showError(data.message);
                }
            })
            .catch(error => {
                handleFetchError(error);
            })
            .finally(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            });
        });
    }
    
    // OTP verification
    document.getElementById('verifyOtpBtn').addEventListener('click', function() {
        const otpCode = document.getElementById('otpCode').value;
        
        if (!otpCode || otpCode.length !== 6) {
            showError('Please enter a valid 6-digit OTP');
            return;
        }
        
        const verifyBtn = this;
        const originalText = verifyBtn.innerHTML;
        verifyBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Verifying...';
        verifyBtn.disabled = true;
        
        fetch('/verify-otp', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                otp: otpCode
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showSuccess('Verification successful! Redirecting...');
                otpModal.hide();
                setTimeout(() => {
                    window.location.href = '/create-invitation';
                }, 1500);
            } else {
                showError(data.message);
            }
        })
        .catch(error => {
            handleFetchError(error);
        })
        .finally(() => {
            verifyBtn.innerHTML = originalText;
            verifyBtn.disabled = false;
        });
    });
    
    // OTP input formatting
    const otpInput = document.getElementById('otpCode');
    if (otpInput) {
        otpInput.addEventListener('input', function(e) {
            // Remove non-numeric characters
            this.value = this.value.replace(/\D/g, '');
            
            // Limit to 6 digits
            if (this.value.length > 6) {
                this.value = this.value.slice(0, 6);
            }
            
            // Auto-submit when 6 digits are entered
            if (this.value.length === 6) {
                setTimeout(() => {
                    document.getElementById('verifyOtpBtn').click();
                }, 500);
            }
        });
        
        // Allow only numeric input
        otpInput.addEventListener('keypress', function(e) {
            if (!/\d/.test(e.key) && !['Backspace', 'Delete', 'Tab', 'Escape', 'Enter'].includes(e.key)) {
                e.preventDefault();
            }
        });
    }
    
    // Password strength indicator
    const passwordInput = document.getElementById('registerPassword');
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            const password = this.value;
            const strength = getPasswordStrength(password);
            updatePasswordStrengthIndicator(strength);
        });
    }
    
    function getPasswordStrength(password) {
        let score = 0;
        
        if (password.length >= 8) score++;
        if (/[a-z]/.test(password)) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;
        
        return score;
    }
    
    function updatePasswordStrengthIndicator(strength) {
        const indicator = document.getElementById('passwordStrength');
        if (!indicator) return;
        
        const levels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
        const colors = ['danger', 'warning', 'info', 'success', 'success'];
        
        indicator.textContent = levels[strength] || '';
        indicator.className = `text-${colors[strength] || 'muted'}`;
    }
    
    // Toggle between login and register forms
    document.querySelectorAll('#authTabs button').forEach(tab => {
        tab.addEventListener('shown.bs.tab', function(e) {
            // Clear form errors when switching tabs
            document.querySelectorAll('.is-invalid').forEach(input => {
                input.classList.remove('is-invalid');
            });
            
            document.querySelectorAll('.invalid-feedback').forEach(feedback => {
                feedback.remove();
            });
        });
    });
    
    // Auto-focus first input when modal is shown
    document.getElementById('otpModal').addEventListener('shown.bs.modal', function() {
        document.getElementById('otpCode').focus();
    });
    
    // Clear OTP input when modal is hidden
    document.getElementById('otpModal').addEventListener('hidden.bs.modal', function() {
        document.getElementById('otpCode').value = '';
        document.getElementById('otpDisplay').style.display = 'none';
    });
});

// Additional validation functions
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /^[\+]?[1-9][\d]{0,15}$/;
    return re.test(phone.replace(/\s+/g, ''));
}

function showError(message) {
    const toast = document.createElement('div');
    toast.className = 'toast align-items-center text-white bg-danger border-0';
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

function showSuccess(message) {
    const toast = document.createElement('div');
    toast.className = 'toast align-items-center text-white bg-success border-0';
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

function handleFetchError(error) {
    console.error('Fetch error:', error);
    showError('An error occurred. Please check your connection and try again.');
}
