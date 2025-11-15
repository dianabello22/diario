// ===== LÓGICA DE LOGIN =====
const loginScreen = document.getElementById('login-screen');
const mainScreen = document.getElementById('main-screen');
const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const loginError = document.getElementById('login-error');

// Credenciales de ejemplo
const VALID_USERNAME = 'diana';
const VALID_PASSWORD = '123456';

// ===== ELEMENTOS DEL HEADER =====
const logoBtn = document.getElementById('logo-btn');
const profileBtn = document.getElementById('profile-btn');
const profileDropdown = document.getElementById('profile-dropdown');
const notificationBtn = document.getElementById('notification-btn');
const notificationDropdown = document.getElementById('notification-dropdown');
const logoutBtnDropdown = document.getElementById('logout-btn-dropdown');
const userDisplay = document.getElementById('user-display');

// Verificar si el usuario ya está logueado
function checkLoginStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (isLoggedIn === 'true') {
        showMainScreen();
    } else {
        showLoginScreen();
    }
}

// Mostrar pantalla de login
function showLoginScreen() {
    loginScreen.classList.remove('hidden');
    mainScreen.classList.add('hidden');
}

// Mostrar pantalla principal
function showMainScreen() {
    loginScreen.classList.add('hidden');
    mainScreen.classList.remove('hidden');
    const currentUser = localStorage.getItem('currentUser');
    userDisplay.textContent = currentUser || 'Usuario';
    initializeCalendar();
}

// Manejar envío del formulario de login
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    
    if (username === VALID_USERNAME && password === VALID_PASSWORD) {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('currentUser', username);
        loginError.classList.add('hidden');
        showMainScreen();
    } else {
        loginError.textContent = 'Usuario o contraseña incorrectos';
        loginError.classList.remove('hidden');
        passwordInput.value = '';
    }
});

// ===== FUNCIONALIDAD DEL HEADER =====

// Alternar dropdown del perfil
profileBtn.addEventListener('click', () => {
    profileDropdown.classList.toggle('hidden');
    notificationDropdown.classList.add('hidden');
});

// Alternar dropdown de notificaciones
notificationBtn.addEventListener('click', () => {
    notificationDropdown.classList.toggle('hidden');
    profileDropdown.classList.add('hidden');
});

// Cerrar sesión desde el dropdown
logoutBtnDropdown.addEventListener('click', () => {
    localStorage.setItem('isLoggedIn', 'false');
    localStorage.removeItem('currentUser');
    loginForm.reset();
    profileDropdown.classList.add('hidden');
    showLoginScreen();
});

// Cerrar dropdowns al hacer click fuera
document.addEventListener('click', (e) => {
    if (!profileBtn.contains(e.target) && !profileDropdown.contains(e.target)) {
        profileDropdown.classList.add('hidden');
    }
    if (!notificationBtn.contains(e.target) && !notificationDropdown.contains(e.target)) {
        notificationDropdown.classList.add('hidden');
    }
});

// ===== LÓGICA DEL CALENDARIO =====
let selectedDate = null;
let currentEditingDate = null;

const START_YEAR = 2025;
const END_YEAR = 2026;
let currentYear = START_YEAR;
let currentMonth = 0;

let diaryData = {}; 

const calendarContainer = document.getElementById('calendar-container');
const monthYearHeader = document.getElementById('current-month-year');
const prevButton = document.getElementById('prev-month');
const nextButton = document.getElementById('next-month');
const diaryModal = document.getElementById('diary-modal');
const closeModalBtn = document.getElementById('close-modal');
const cancelBtn = document.getElementById('cancel-btn');
const saveBtn = document.getElementById('save-btn');
const diaryInput = document.getElementById('diary-input');
const modalDate = document.getElementById('modal-date');

// --- 1. Inicialización del Calendario ---
function initializeCalendar() {
    const today = new Date();
    let initialYear = today.getFullYear();
    let initialMonth = today.getMonth();

    if (initialYear < START_YEAR) {
        initialYear = START_YEAR;
        initialMonth = 0;
    } else if (initialYear > END_YEAR) {
        initialYear = END_YEAR;
        initialMonth = 11;
    }

    currentYear = initialYear;
    currentMonth = initialMonth;
    
    prevButton.addEventListener('click', showPreviousMonth);
    nextButton.addEventListener('click', showNextMonth);
    
    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    saveBtn.addEventListener('click', saveDiaryEntry);

    renderCalendar(); 
}

// --- 2. Lógica del Calendario ---

const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const dayNames = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

function getDaysInMonth(year, month) {
    return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
    return new Date(year, month, 1).getDay();
}

function createMonthView(year, month) {
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    
    const now = new Date();
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    
    let html = `
        <div class="calendar-grid bg-gray-50 p-4 rounded-lg shadow-inner">
            <div class="grid grid-cols-7 gap-1 text-center font-medium text-sm text-gray-500 mb-2">
                ${dayNames.map(day => `<span class="p-1">${day}</span>`).join('')}
            </div>
            <div class="grid grid-cols-7 gap-1 text-center text-gray-800">
    `;
    
    for (let i = 0; i < firstDay; i++) {
        html += `<div class="day-cell text-gray-400"></div>`;
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const isToday = dateKey === todayKey;
        const hasEntry = diaryData[dateKey]; 
        const isSelected = selectedDate === dateKey; 
        
        let classes = 'bg-white hover:bg-blue-100';

        if (isToday) {
            classes += ' today';
        }
        if (hasEntry) {
            classes += ' has-entry';
        }
        if (isSelected) {
            classes = classes.replace('bg-white hover:bg-blue-100', '') + ' selected-day';
        }

        html += `
            <div data-date="${dateKey}" 
                 class="day-cell rounded-full ${classes} shadow-sm text-lg"
                 title="${dateKey}">
                ${day}
            </div>
        `;
    }
    
    html += `
            </div>
        </div>
    `;
    return html;
}

function renderCalendar() {
    monthYearHeader.textContent = `${monthNames[currentMonth]} ${currentYear}`;
    calendarContainer.innerHTML = createMonthView(currentYear, currentMonth);

    document.querySelectorAll('.day-cell[data-date]').forEach(cell => {
        cell.addEventListener('click', handleDayClick);
    });
    
    const isMin = currentYear === START_YEAR && currentMonth === 0;
    const isMax = currentYear === END_YEAR && currentMonth === 11;

    prevButton.disabled = isMin;
    nextButton.disabled = isMax;
}

function showPreviousMonth() {
    if (currentMonth === 0) {
        if (currentYear > START_YEAR) {
            currentYear--;
            currentMonth = 11;
        }
    } else {
        currentMonth--;
    }
    renderCalendar();
}

function showNextMonth() {
    if (currentMonth === 11) {
        if (currentYear < END_YEAR) {
            currentYear++;
            currentMonth = 0;
        }
    } else {
        currentMonth++;
    }
    renderCalendar();
}

function handleDayClick(event) {
    const dateKey = event.currentTarget.dataset.date;
    openDiaryModal(dateKey);
}

function openDiaryModal(dateKey) {
    currentEditingDate = dateKey;
    modalDate.textContent = formatDateDisplay(dateKey);
    diaryInput.value = diaryData[dateKey] || '';
    diaryModal.classList.remove('hidden');
    diaryInput.focus();
}

function closeModal() {
    diaryModal.classList.add('hidden');
    diaryInput.value = '';
    currentEditingDate = null;
}

function saveDiaryEntry() {
    if (currentEditingDate) {
        diaryData[currentEditingDate] = diaryInput.value;
        renderCalendar();
        closeModal();
    }
}

function formatDateDisplay(dateKey) {
    const [year, month, day] = dateKey.split('-');
    const monthName = monthNames[parseInt(month) - 1];
    return `${monthName} ${parseInt(day)}, ${year}`;
}

// --- Inicialización ---
checkLoginStatus();