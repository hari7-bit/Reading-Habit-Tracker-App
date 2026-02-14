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
}

// Logout functionality
const logoutBtn = document.getElementById('logoutBtn');
logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
});

// Render Books
function renderBooks(filter = 'all') {
    const booksGrid = document.getElementById('booksGrid');

    // Filter books
    const filteredBooks = filter === 'all'
        ? booksData
        : booksData.filter(book => book.category === filter);

    // Clear grid
    booksGrid.innerHTML = '';

    if (filteredBooks.length === 0) {
        booksGrid.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📚</div>
                <h3>No books found</h3>
                <p>Try selecting a different category</p>
            </div>
        `;
        return;
    }

    // Render books
    filteredBooks.forEach(book => {
        const bookCard = document.createElement('a');
        bookCard.className = 'book-card';
        bookCard.href = `story.html?id=${book.id}`;
        bookCard.innerHTML = `
            <img src="${book.cover}" alt="${book.title}" class="book-cover" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22267%22%3E%3Crect fill=%22%23667eea%22 width=%22200%22 height=%22267%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22sans-serif%22 font-size=%2216%22 fill=%22white%22%3E${book.title}%3C/text%3E%3C/svg%3E'">
            <div class="book-info">
                <h3 class="book-title">${book.title}</h3>
                <span class="book-category ${book.category}">${book.category}</span>
                <button class="btn-mark-read" data-id="${book.id}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20 6L9 17L4 12" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    Mark as Read
                </button>
            </div>
        `;

        // Add handler for card click to ensure ID reliability
        bookCard.addEventListener('click', () => {
            localStorage.setItem('activeStoryId', book.id);
            console.log('Saved activeStoryId to storage:', book.id);
        });

        // Add handler for "Mark as Read" button
        const markReadBtn = bookCard.querySelector('.btn-mark-read');
        markReadBtn.addEventListener('click', (e) => {
            e.preventDefault(); // Prevent <a> navigation
            e.stopPropagation(); // Prevent card click
            addToReadingLog(book);
        });

        booksGrid.appendChild(bookCard);
    });
}

// Category Tab Functionality
const tabBtns = document.querySelectorAll('.tab-btn');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class from all tabs
        tabBtns.forEach(b => b.classList.remove('active'));

        // Add active class to clicked tab
        btn.classList.add('active');

        // Get category and render
        const category = btn.getAttribute('data-category');
        currentFilter = category;
        renderBooks(category);
    });
});

// Initial render
renderBooks('all');

// Helper to add book to reading log
function addToReadingLog(book) {
    if (!currentUser) return;

    const LOG_KEY = `readingLogs_${currentUser.id}`;
    const logs = JSON.parse(localStorage.getItem(LOG_KEY)) || [];

    const newLog = {
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        title: book.title,
        category: book.category.charAt(0).toUpperCase() + book.category.slice(1),
        status: 'Completed',
        notes: 'Quickly marked as read from library.'
    };

    // Check if already marked as read recently to avoid duplicates?
    // For now, just add it.
    logs.unshift(newLog);
    localStorage.setItem(LOG_KEY, JSON.stringify(logs));

    // Visual feedback
    alert(`${book.title} has been added to your Reading Log!`);
}

console.log('Books page loaded');
console.log(`Total books: ${booksData.length}`);
