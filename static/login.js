// DOM Elements
const adminBtn = document.getElementById('adminBtn');
const accessOptions = document.getElementById('accessOptions');
const adminLoginForm = document.getElementById('adminLoginForm');
const backBtn = document.getElementById('backBtn');
const loginBtn = document.getElementById('loginBtn');
const adminUsername = document.getElementById('adminUsername');
const adminPassword = document.getElementById('adminPassword');
const errorMessage = document.getElementById('errorMessage');

// Admin credentials
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'admin123';

// Show admin login form when Admin button is clicked
adminBtn.addEventListener('click', function() {
    accessOptions.style.display = 'none';
    adminLoginForm.style.display = 'block';
    adminUsername.focus();
});

// Back to access options
backBtn.addEventListener('click', function() {
    adminLoginForm.style.display = 'none';
    accessOptions.style.display = 'block';
    clearForm();
    hideError();
});

// Handle admin login
loginBtn.addEventListener('click', function() {
    const username = adminUsername.value.trim();
    const password = adminPassword.value.trim();

    // Validation
    if (!username || !password) {
        showError('Please enter both username and password');
        return;
    }

    // Check credentials
    if (username === ADMIN_USER && password === ADMIN_PASS) {
        // Redirect to Aindex.html (admin page)
        window.location.href = "/admin";
    } else {
        showError('Invalid admin credentials. Try: admin / admin123');
        adminPassword.value = '';
        adminPassword.focus();
    }
});

// Enter key support
adminPassword.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        loginBtn.click();
    }
});

adminUsername.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        adminPassword.focus();
    }
});

// Helper functions
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'flex';

    // Auto hide after 5 seconds
    setTimeout(hideError, 5000);
}

function hideError() {
    errorMessage.style.display = 'none';
}

function clearForm() {
    adminUsername.value = '';
    adminPassword.value = '';
    hideError();
}