// Theme Toggle Functionality
const themeToggle = document.getElementById('themeToggle');
const sunIcon = themeToggle.querySelector('.sun-icon');
const moonIcon = themeToggle.querySelector('.moon-icon');
const html = document.documentElement;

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

// Check login
const currentUser = JSON.parse(localStorage.getItem('currentUser'));
if (!currentUser) {
    window.location.href = 'index.html';
}

// Reading Log Logic
const logBody = document.getElementById('logBody');
const LOG_KEY = `readingLogs_${currentUser.id}`;

// Initialize sample data if empty
function initSampleLogs() {
    let logs = JSON.parse(localStorage.getItem(LOG_KEY));
    if (!logs || logs.length === 0) {
        logs = [
            {
                date: 'Feb 11, 2026',
                title: 'The Last Bench Theory',
                category: 'Hard',
                status: 'Completed',
                notes: 'Deeply connected with Kavin\'s perspective on observation.'
            },
            {
                date: 'Feb 12, 2026',
                title: 'Zero Attendance',
                category: 'Hard',
                status: 'Reading',
                notes: 'Interesting take on non-traditional learning.'
            },
            {
                date: 'Feb 10, 2026',
                title: 'Little Red Riding Hood',
                category: 'Easy',
                status: 'Completed',
                notes: 'A nice classic to start the week.'
            }
        ];
        localStorage.setItem(LOG_KEY, JSON.stringify(logs));
    }
    return logs;
}

function renderLogs() {
    const logs = initSampleLogs();
    logBody.innerHTML = '';

    if (logs.length === 0) {
        logBody.innerHTML = '<tr><td colspan="5" class="empty-log">No reading logs found yet. Start reading to see entries here!</td></tr>';
        return;
    }

    logs.forEach(log => {
        const tr = document.createElement('tr');
        const statusClass = log.status.toLowerCase() === 'completed' ? 'status-completed' : 'status-reading';

        tr.innerHTML = `
            <td>${log.date}</td>
            <td style="font-weight: 500;">${log.title}</td>
            <td><span class="book-category ${log.category.toLowerCase()}">${log.category}</span></td>
            <td><span class="status-badge ${statusClass}">${log.status}</span></td>
            <td style="color: rgba(255,255,255,0.7); font-style: italic;">"${log.notes}"</td>
        `;
        logBody.appendChild(tr);
    });
}

// Initial render
renderLogs();
