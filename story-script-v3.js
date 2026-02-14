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

// Theme Toggle Functionality (already present)
// ... existing theme toggle code ...

// Dynamic Story Loading
function loadStory() {
    console.log('Attempting to load story...');

    // 1. Try to get ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    let storyIdString = urlParams.get('id');

    // 2. Fallback: Try to get ID from localStorage (Rock Solid Fix)
    if (!storyIdString) {
        console.log('URL ID missing, checking storage fallback...');
        storyIdString = localStorage.getItem('activeStoryId');
    }

    const storyId = parseInt(storyIdString);

    console.log('Final resolved Story ID:', storyIdString, 'Parsed:', storyId);

    if (!storyIdString || isNaN(storyId)) {
        showDebug('Missing story ID. <br>URL: ' + window.location.href + '<br>Storage: ' + localStorage.getItem('activeStoryId'));
        return;
    }

    // booksData is now a global variable from books-data.js
    console.log('Shared booksData found:', typeof booksData !== 'undefined');

    if (typeof booksData === 'undefined') {
        showDebug('Books data file (books-data.js) failed to load. <br>Please try the "Sync & Update" button.');
        return;
    }

    // Find the current book
    const book = booksData.find(b => b.id === storyId);

    if (!book) {
        showDebug('Book with ID ' + storyId + ' not found in library data. <br>Total books available: ' + booksData.length);
        return;
    }

    console.log('Loading book:', book.title);

    // Update DOM elements
    document.title = `${book.title} - Daily Reading Tracker`;
    const storyTitle = document.getElementById('storyTitle');
    const storyCover = document.getElementById('storyCover');
    const storyCategory = document.getElementById('storyCategory');
    const storyBody = document.getElementById('storyBody');

    if (storyTitle) storyTitle.textContent = book.title;
    if (storyCover) {
        storyCover.src = book.cover;
        storyCover.alt = book.title;
    }
    if (storyCategory) {
        storyCategory.textContent = book.category;
        storyCategory.className = `story-category ${book.category}`;
    }

    if (storyBody) {
        // Convert newlines in content to <p> tags
        const paragraphs = book.content.split('\n\n');
        storyBody.innerHTML = paragraphs.map(p =>
            `<p>${p.trim().replace(/\n/g, '<br>')}</p>`
        ).join('') + '<p class="story-end">The End. 🌟</p>';
    }
}

// Personalized greeting
const currentUser = JSON.parse(localStorage.getItem('currentUser'));
if (currentUser) {
    const greetingElement = document.getElementById('userGreeting');
    if (greetingElement) {
        greetingElement.textContent = `${currentUser.fullname}, enjoy your story!`;
    }
}

// Mark as read functionality
function markStoryAsRead() {
    const urlParams = new URLSearchParams(window.location.search);
    const storyId = parseInt(urlParams.get('id'));

    const book = booksData.find(b => b.id === storyId);

    if (book && currentUser) {
        const LOG_KEY = `readingLogs_${currentUser.id}`;
        const logs = JSON.parse(localStorage.getItem(LOG_KEY)) || [];

        const newLog = {
            date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            title: book.title,
            category: book.category.charAt(0).toUpperCase() + book.category.slice(1),
            status: 'Completed',
            notes: 'Finished reading the full story.'
        };

        logs.unshift(newLog);
        localStorage.setItem(LOG_KEY, JSON.stringify(logs));

        alert(`Congratulations! "${book.title}" has been marked as read.`);
        window.location.href = 'books.html';
    }
}

// Initialize on page load
loadStory();
console.log('Story page loaded dynamically');

function showDebug(message) {
    const overlay = document.getElementById('debugOverlay');
    const info = document.getElementById('debugInfo');
    if (overlay && info) {
        info.innerHTML = message;
        overlay.style.display = 'block';
    } else {
        console.error('Debug UI missing:', message);
        alert('Critical Error: ' + message);
    }
}
