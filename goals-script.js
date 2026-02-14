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

// --- Goals Logic ---

const GOAL_KEY = `monthlyGoal_${currentUser.id}`;
const BUCKET_KEY = `bucketList_${currentUser.id}`;
const LOG_KEY = `readingLogs_${currentUser.id}`;

// 1. Monthly Goal Logic
function initMonthlyGoal() {
    const goalInput = document.getElementById('monthlyGoalInput');
    const savedGoal = localStorage.getItem(GOAL_KEY) || 5;

    goalInput.value = savedGoal;
    updateGoalDisplay(savedGoal);

    goalInput.addEventListener('change', (e) => {
        let val = parseInt(e.target.value);
        if (val < 1) val = 1;
        e.target.value = val;
        saveGoal(val);
    });
}

function adjustGoal(change) {
    const goalInput = document.getElementById('monthlyGoalInput');
    let val = parseInt(goalInput.value) + change;
    if (val < 1) val = 1;
    goalInput.value = val;
    saveGoal(val);
}

function saveGoal(val) {
    localStorage.setItem(GOAL_KEY, val);
    updateGoalDisplay(val);
}

function updateGoalDisplay(goal) {
    const logs = JSON.parse(localStorage.getItem(LOG_KEY)) || [];
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const completedBooks = logs.filter(log => {
        const d = new Date(log.date);
        return log.status.toLowerCase() === 'completed' &&
            d.getMonth() === currentMonth &&
            d.getFullYear() === currentYear;
    }).length;

    document.getElementById('monthlyGoalText').textContent = `${completedBooks} / ${goal}`;
    const percentage = Math.min((completedBooks / goal) * 100, 100);
    document.getElementById('monthlyGoalBar').style.width = `${percentage}%`;
}

// 2. Daily Habit Timer
let timerInterval;
let seconds = 0;
let isRunning = false;
let totalSecondsToday = 0; // In a real app, load this from storage for today

function toggleTimer() {
    const btn = document.getElementById('startBtn');
    if (isRunning) {
        clearInterval(timerInterval);
        btn.textContent = 'Resume Reading';
        btn.classList.remove('btn-stop');
        btn.classList.add('btn-start');
        isRunning = false;
    } else {
        timerInterval = setInterval(() => {
            seconds++;
            totalSecondsToday++;
            updateTimerDisplay();
        }, 1000);
        btn.textContent = 'Pause';
        btn.classList.remove('btn-start');
        btn.classList.add('btn-stop');
        isRunning = true;
    }
}

function resetTimer() {
    clearInterval(timerInterval);
    seconds = 0;
    isRunning = false;
    document.getElementById('startBtn').textContent = 'Start Reading';
    document.getElementById('startBtn').classList.remove('btn-stop');
    document.getElementById('startBtn').classList.add('btn-start');
    updateTimerDisplay();
}

function updateTimerDisplay() {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    document.getElementById('timerDisplay').textContent = `${m}:${s}`;

    // Update total today (mock)
    const tm = Math.floor(totalSecondsToday / 60);
    document.getElementById('totalTimeToday').textContent = `${tm} min`;
}

// 3. Bucket List Logic
function initBucketList() {
    renderBucketList();
}

function addToBucketList() {
    const input = document.getElementById('bucketInput');
    const title = input.value.trim();
    if (!title) return;

    const list = JSON.parse(localStorage.getItem(BUCKET_KEY)) || [];
    list.push({ id: Date.now(), title: title });
    localStorage.setItem(BUCKET_KEY, JSON.stringify(list));

    input.value = '';
    renderBucketList();
}

function deleteBucketItem(id) {
    let list = JSON.parse(localStorage.getItem(BUCKET_KEY)) || [];
    list = list.filter(item => item.id !== id);
    localStorage.setItem(BUCKET_KEY, JSON.stringify(list));
    renderBucketList();
}

function renderBucketList() {
    const list = JSON.parse(localStorage.getItem(BUCKET_KEY)) || [];
    const container = document.getElementById('bucketList');
    container.innerHTML = '';

    if (list.length === 0) {
        container.innerHTML = '<li style="color: var(--text-muted); text-align: center; padding: 20px;">Your list is empty. Add some books!</li>';
        return;
    }

    list.forEach(item => {
        const li = document.createElement('li');
        li.className = 'bucket-item';
        li.innerHTML = `
            <span>${item.title}</span>
            <button class="btn-delete" onclick="deleteBucketItem(${item.id})">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </button>
        `;
        container.appendChild(li);
    });
}

// Initial Run
initMonthlyGoal();
initBucketList();
