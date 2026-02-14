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

// Check if user is logged in
const currentUser = JSON.parse(localStorage.getItem('currentUser'));

if (!currentUser) {
    // Redirect to login if not logged in
    window.location.href = 'index.html';
} else {
    // Display username in welcome message
    const usernameElement = document.getElementById('username');
    if (usernameElement) {
        usernameElement.textContent = currentUser.fullname;
    }

    // Update Date Display
    updateDate();
}

function updateDate() {
    const dateDisplay = document.getElementById('dateDisplay');
    if (!dateDisplay) return;

    const now = new Date();
    const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    };

    // Format: "Friday, February 6, 2026"
    const formattedDate = now.toLocaleDateString('en-US', options);
    dateDisplay.textContent = formattedDate;
}

// Logout functionality
const logoutBtn = document.getElementById('logoutBtn');
logoutBtn.addEventListener('click', () => {
    // Clear current user session
    localStorage.removeItem('currentUser');

    // Redirect to login page
    window.location.href = 'index.html';
});

// Force App Update Logic (to clear stubborn mobile caches)
async function forceAppUpdate() {
    const btn = document.getElementById('updateBtn');
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = 'Updating...';
    }

    try {
        // 1. Unregister all service workers
        if ('serviceWorker' in navigator) {
            const registrations = await navigator.serviceWorker.getRegistrations();
            for (let registration of registrations) {
                await registration.unregister();
            }
        }

        // 2. Clear all caches
        if ('caches' in window) {
            const cacheNames = await caches.keys();
            for (let cacheName of cacheNames) {
                await caches.delete(cacheName);
            }
        }

        // 3. Clear ALL localStorage except user login
        const user = localStorage.getItem('currentUser');
        const theme = localStorage.getItem('theme');
        localStorage.clear();
        if (user) localStorage.setItem('currentUser', user);
        if (theme) localStorage.setItem('theme', theme);

        console.log('Storage and Caches cleared. Forcing version update...');

        // 4. Force hard reload from server
        window.location.href = 'index.html?v=' + Date.now();
    } catch (error) {
        console.error('Update failed:', error);
        alert('Update failed. Please try refreshing manually.');
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = 'Sync & Update';
        }
    }
}

const updateBtn = document.getElementById('updateBtn');
if (updateBtn) {
    updateBtn.addEventListener('click', forceAppUpdate);
}

// Habit Tracker Functionality
function initHabitTracker() {
    const trackerContainer = document.getElementById('habitTracker');
    if (!trackerContainer) return;

    const HABIT_KEY = `readingStreak_${currentUser.id}`;
    const streakData = JSON.parse(localStorage.getItem(HABIT_KEY)) || {};

    const daysToShow = 7;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    trackerContainer.innerHTML = '';

    for (let i = 0; i < daysToShow; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);

        const dateStr = date.toISOString().split('T')[0];
        const isToday = i === 0;
        const isChecked = streakData[dateStr] || false;

        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        const dayNum = date.getDate();

        const dayCard = document.createElement('div');
        dayCard.className = `day-card ${isToday ? 'today' : ''} ${isChecked ? 'completed' : ''}`;
        dayCard.innerHTML = `
            <span class="day-name">${dayName}</span>
            <span class="day-number">${dayNum}</span>
            <label class="checkbox-wrapper">
                <input type="checkbox" ${isChecked ? 'checked' : ''} data-date="${dateStr}">
                <span class="checkmark"></span>
            </label>
        `;

        const checkbox = dayCard.querySelector('input');
        checkbox.addEventListener('change', (e) => {
            const checked = e.target.checked;
            streakData[dateStr] = checked;
            localStorage.setItem(HABIT_KEY, JSON.stringify(streakData));

            if (checked) {
                dayCard.classList.add('completed');
                createConfetti(e.target);
            } else {
                dayCard.classList.remove('completed');
            }
        });

        trackerContainer.appendChild(dayCard);
    }
}

// Subtle confetti effect when checking a habit
function createConfetti(target) {
    const rect = target.getBoundingClientRect();
    const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe'];

    for (let i = 0; i < 8; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'fixed';
        confetti.style.width = '6px';
        confetti.style.height = '6px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.borderRadius = '50%';
        confetti.style.left = (rect.left + rect.width / 2) + 'px';
        confetti.style.top = (rect.top + rect.height / 2) + 'px';
        confetti.style.zIndex = '1000';
        confetti.style.pointerEvents = 'none';

        document.body.appendChild(confetti);

        const angle = Math.random() * Math.PI * 2;
        const velocity = 2 + Math.random() * 3;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;

        let opacity = 1;
        let x = rect.left + rect.width / 2;
        let y = rect.top + rect.height / 2;

        const animate = () => {
            x += vx;
            y += vy;
            opacity -= 0.02;

            confetti.style.left = x + 'px';
            confetti.style.top = y + 'px';
            confetti.style.opacity = opacity;

            if (opacity > 0) {
                requestAnimationFrame(animate);
            } else {
                confetti.remove();
            }
        };

        animate();
    }
}

// Initialize tracker if user is logged in
if (currentUser) {
    initHabitTracker();
}

// Log for debugging
console.log('Dashboard loaded for:', currentUser);

