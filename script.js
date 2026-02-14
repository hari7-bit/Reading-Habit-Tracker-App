// Theme Toggle Functionality
const themeToggle = document.getElementById('themeToggle');
const sunIcon = themeToggle.querySelector('.sun-icon');
const moonIcon = themeToggle.querySelector('.moon-icon');
const html = document.documentElement;

// Load saved theme or default to dark
const savedTheme = localStorage.getItem('theme') || 'dark';
html.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

function updateThemeIcon(theme) {
    if (theme === 'light') {
        sunIcon.style.display = 'none';
        moonIcon.style.display = 'block';
    } else {
        sunIcon.style.display = 'block';
        moonIcon.style.display = 'none';
    }
}

themeToggle.addEventListener('click', () => {
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
});

// DOM Elements
const loginCard = document.getElementById('loginCard');
const signupCard = document.getElementById('signupCard');
const successCard = document.getElementById('successCard');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const showSignupBtn = document.getElementById('showSignup');
const showLoginBtn = document.getElementById('showLogin');

// Store users in localStorage (temporary solution until backend is ready)
const USERS_KEY = 'readingTrackerUsers';

// Initialize users array
let users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];

// Email validation regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Password validation (minimum 6 characters)
const passwordMinLength = 6;

// Utility Functions
function showCard(card, direction = 'none') {
    // Hide all cards first
    const allCards = [loginCard, signupCard, successCard];
    allCards.forEach(c => {
        if (c !== card && !c.classList.contains('hidden')) {
            if (direction === 'left') {
                c.classList.add('slide-out-left');
            } else if (direction === 'right') {
                c.classList.add('slide-out-right');
            }

            setTimeout(() => {
                c.classList.add('hidden');
                c.classList.remove('slide-out-left', 'slide-out-right');
            }, 400);
        }
    });

    // Show the target card
    setTimeout(() => {
        card.classList.remove('hidden');
    }, direction === 'none' ? 0 : 400);
}

function showError(inputId, message) {
    const input = document.getElementById(inputId);
    const errorElement = document.getElementById(inputId + 'Error');

    input.classList.add('error');
    errorElement.textContent = message;

    // Remove error after 3 seconds
    setTimeout(() => {
        clearError(inputId);
    }, 3000);
}

function clearError(inputId) {
    const input = document.getElementById(inputId);
    const errorElement = document.getElementById(inputId + 'Error');

    input.classList.remove('error');
    errorElement.textContent = '';
}

function validateEmail(email) {
    return emailRegex.test(email);
}

function validatePassword(password) {
    return password.length >= passwordMinLength;
}

function userExists(email) {
    return users.some(user => user.email.toLowerCase() === email.toLowerCase());
}

function getUser(email, password) {
    return users.find(user =>
        user.email.toLowerCase() === email.toLowerCase() &&
        user.password === password
    );
}

function createUser(fullname, email, password) {
    const newUser = {
        id: Date.now(),
        fullname: fullname.trim(),
        email: email.toLowerCase().trim(),
        password: password,
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return newUser;
}

function loginUser(user) {
    // Show loading state
    const loginBtn = document.querySelector('#loginForm button[type="submit"]');
    if (loginBtn) {
        loginBtn.disabled = true;
        loginBtn.innerHTML = '<span>Signing In...</span><div class="loader-spinner"></div>';
    }

    // Store current user session
    localStorage.setItem('currentUser', JSON.stringify({
        id: user.id,
        fullname: user.fullname,
        email: user.email
    }));

    // Immediate redirect to dashboard
    window.location.href = 'dashboard.html';
}

// Event Listeners
showSignupBtn.addEventListener('click', (e) => {
    e.preventDefault();
    showCard(signupCard, 'left');
});

showLoginBtn.addEventListener('click', (e) => {
    e.preventDefault();
    showCard(loginCard, 'right');
});

// Login Form Submission
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    // Clear previous errors
    clearError('loginEmail');
    clearError('loginPassword');

    // Validation
    let hasError = false;

    if (!email) {
        showError('loginEmail', 'Email is required');
        hasError = true;
    } else if (!validateEmail(email)) {
        showError('loginEmail', 'Please enter a valid email');
        hasError = true;
    }

    if (!password) {
        showError('loginPassword', 'Password is required');
        hasError = true;
    }

    if (hasError) return;

    // Check credentials
    const user = getUser(email, password);

    if (!user) {
        showError('loginEmail', 'Invalid email or password');
        showError('loginPassword', 'Invalid email or password');
        return;
    }

    // Login successful
    loginUser(user);
});

// Signup Form Submission
signupForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const fullname = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;

    // Clear previous errors
    clearError('signupName');
    clearError('signupEmail');
    clearError('signupPassword');

    // Validation
    let hasError = false;

    if (!fullname) {
        showError('signupName', 'Full name is required');
        hasError = true;
    } else if (fullname.length < 2) {
        showError('signupName', 'Name must be at least 2 characters');
        hasError = true;
    }

    if (!email) {
        showError('signupEmail', 'Email is required');
        hasError = true;
    } else if (!validateEmail(email)) {
        showError('signupEmail', 'Please enter a valid email');
        hasError = true;
    } else if (userExists(email)) {
        showError('signupEmail', 'This email is already registered');
        hasError = true;
    }

    if (!password) {
        showError('signupPassword', 'Password is required');
        hasError = true;
    } else if (!validatePassword(password)) {
        showError('signupPassword', `Password must be at least ${passwordMinLength} characters`);
        hasError = true;
    }

    if (hasError) return;

    // Create account
    const newUser = createUser(fullname, email, password);

    // Show success card
    showCard(successCard);

    // Reset signup form
    signupForm.reset();

    // Redirect to login after 2 seconds
    setTimeout(() => {
        showCard(loginCard);
        // Pre-fill the email
        document.getElementById('loginEmail').value = email;
    }, 2000);
});

// Clear errors on input
const allInputs = document.querySelectorAll('input');
allInputs.forEach(input => {
    input.addEventListener('input', () => {
        clearError(input.id);
    });
});

// Log initial state (for debugging)
console.log('Reading Tracker App - Authentication Ready');
console.log(`Registered users: ${users.length}`);
