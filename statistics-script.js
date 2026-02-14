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
} else {
    document.getElementById('userGreeting').textContent = `${currentUser.fullname}, here's your progress!`;
}

// Statistics Logic
function initStatistics() {
    const LOG_KEY = `readingLogs_${currentUser.id}`;
    const HABIT_KEY = `readingStreak_${currentUser.id}`;

    const logs = JSON.parse(localStorage.getItem(LOG_KEY)) || [];
    const streakData = JSON.parse(localStorage.getItem(HABIT_KEY)) || {};

    // 1. Total Books Read (Completed status)
    const completedBooks = logs.filter(log => log.status.toLowerCase() === 'completed');
    document.getElementById('totalBooks').textContent = completedBooks.length;

    // 2. Reading Streak
    const streak = calculateStreak(streakData);
    document.getElementById('readingStreak').textContent = `${streak} Days`;
    document.getElementById('maxStreak').textContent = `${streak} Days`; // Simplified for now

    // 3. Category Distribution & Favorite
    const categories = { easy: 0, medium: 0, hard: 0 };
    const dayCounts = {};

    logs.forEach(log => {
        const cat = log.category.toLowerCase();
        if (categories.hasOwnProperty(cat)) categories[cat]++;

        // Day of week analysis
        const date = new Date(log.date);
        if (!isNaN(date)) {
            const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
            dayCounts[dayName] = (dayCounts[dayName] || 0) + 1;
        }
    });

    let favorite = 'None';
    let maxCount = 0;
    for (const [cat, count] of Object.entries(categories)) {
        if (count > maxCount) {
            maxCount = count;
            favorite = cat.charAt(0).toUpperCase() + cat.slice(1);
        }
    }
    document.getElementById('categoriesCount').textContent = favorite;

    // 4. Monthly Goal
    updateMonthlyGoal(completedBooks);

    // 5. Reading Insights
    updateInsights(dayCounts, completedBooks);

    // 6. Achievements
    checkAchievements(completedBooks, streak, categories);

    // 7. Render Charts/Bars
    renderCategoryBreakdown(categories, logs.length);
    renderActivityChart(logs);
}

function updateMonthlyGoal(completedBooks) {
    const goal = 5;
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const monthBooks = completedBooks.filter(book => {
        const date = new Date(book.date);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });

    const count = monthBooks.length;
    const percentage = Math.min((count / goal) * 100, 100);

    document.getElementById('monthlyGoalProgress').textContent = `${count}/${goal}`;
    document.getElementById('goalProgressBar').style.width = `${percentage}%`;

    const statusEl = document.getElementById('goalStatus');
    if (count >= goal) {
        statusEl.textContent = "Goal reached! You're a superstar! 🌟";
        statusEl.style.color = "#51cf66";
    } else {
        statusEl.textContent = `Just ${goal - count} more books to reach your monthly goal!`;
    }
}

function updateInsights(dayCounts, completedBooks) {
    // Best Day
    let bestDay = '-';
    let maxLogs = 0;
    for (const [day, count] of Object.entries(dayCounts)) {
        if (count > maxLogs) {
            maxLogs = count;
            bestDay = day;
        }
    }
    document.getElementById('bestDay').textContent = bestDay;

    // Avg Books/Month (Crude calculation based on logs)
    const months = new Set(completedBooks.map(b => {
        const d = new Date(b.date);
        return `${d.getMonth()}-${d.getFullYear()}`;
    }));
    const avg = months.size > 0 ? (completedBooks.length / months.size).toFixed(1) : completedBooks.length;
    document.getElementById('avgBooks').textContent = avg;
}

function checkAchievements(completedBooks, streak, categories) {
    const count = completedBooks.length;

    if (count >= 5) unlock('ach-bronze');
    if (count >= 10) unlock('ach-silver');
    if (count >= 20) unlock('ach-gold');
    if (streak >= 7) unlock('ach-streak');

    const allLevels = categories.easy > 0 && categories.medium > 0 && categories.hard > 0;
    if (allLevels) unlock('ach-adventurer');
}

function unlock(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('unlocked');
}

function calculateStreak(streakData) {
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 365; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];

        if (streakData[dateStr]) {
            streak++;
        } else if (i > 0) break;
    }
    return streak;
}

function renderCategoryBreakdown(categories, total) {
    const container = document.getElementById('categoryBreakdown');
    container.innerHTML = '';
    if (total === 0) {
        container.innerHTML = '<p style="color: rgba(255,255,255,0.5);">Start reading to see breakdown!</p>';
        return;
    }
    for (const [cat, count] of Object.entries(categories)) {
        const percentage = (count / total) * 100;
        const row = document.createElement('div');
        row.className = 'cat-row';
        row.innerHTML = `
            <div class="cat-name">${cat}</div>
            <div class="progress-bar-bg">
                <div class="progress-bar-fill ${cat}" style="width: ${percentage}%"></div>
            </div>
            <div class="cat-count">${count}</div>
        `;
        container.appendChild(row);
    }
}

function renderActivityChart(logs) {
    const ctx = document.getElementById('activityChart').getContext('2d');
    const last7Days = [...Array(7)].map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        return d.toISOString().split('T')[0];
    });

    const data = last7Days.map(date => {
        return logs.filter(log => {
            const logDate = new Date(log.date).toISOString().split('T')[0];
            return logDate === date;
        }).length;
    });

    // Check if chart instance exists (re-init)
    if (window.myActivityChart) window.myActivityChart.destroy();

    window.myActivityChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: last7Days.map(d => new Date(d).toLocaleDateString('en-US', { weekday: 'short' })),
            datasets: [{
                label: 'Books Read',
                data: data,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.2)',
                fill: true,
                tension: 0.4,
                borderWidth: 3,
                pointBackgroundColor: '#6366f1',
                pointRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { stepSize: 1, color: 'rgba(255,255,255,0.5)' } },
                x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.5)' } }
            },
            plugins: { legend: { display: false } }
        }
    });
}

// Initial Run
initStatistics();
