// ============================================================
// Contagem regressiva para o Ano Novo — NÚCLEO COMUM
// Modos: 1 digital, 2 analógico (criado em JS), 3 corrida dos anos
// Fogos: motor próprio (Scripts/fireworks.js)
// ============================================================

const FLEX_CONTAINER = document.getElementById('flex-container');

let currentView = 'digital';

const digitalClock = document.getElementById('Time');
const runnerView = document.getElementById('runner-view');
const clockViewAnnouncer = document.getElementById('clock-view-announcer');
const fireworkContainer = document.getElementById('firework-container');

// O elemento #analog-clock é criado dinamicamente em mode-analog.js.
const VIEW_ELEMENTS = {
    digital: digitalClock,
    analog: null,
    runner: runnerView,
};

window.registerViewElement = function (name, el) {
    if (Object.prototype.hasOwnProperty.call(VIEW_ELEMENTS, name)) {
        VIEW_ELEMENTS[name] = el;
    }
};

window.getCurrentView = function () {
    return currentView;
};

const VIEW_LABELS = {
    digital: 'Modo digital ativado.',
    analog: 'Modo analógico ativado.',
    runner: 'Modo corrida dos anos ativado.',
};

const KEY_TO_VIEW = {
    '1': 'digital',
    '2': 'analog',
    '3': 'runner',
};

const MODE_UPDATERS = {};
window.registerModeUpdater = function (name, fn) {
    if (typeof fn === 'function') MODE_UPDATERS[name] = fn;
};

// ------------------------------------------------------------
// Listeners de contagem (ex.: last-minute.js)
// ------------------------------------------------------------
const COUNTDOWN_LISTENERS = [];
window.registerCountdownListener = function (fn) {
    if (typeof fn === 'function') COUNTDOWN_LISTENERS.push(fn);
};

function notifyCountdownListeners(state) {
    COUNTDOWN_LISTENERS.forEach(function (fn) {
        try {
            fn(state);
        } catch (e) {
            console.error('Erro em listener de contagem:', e);
        }
    });
}

// Estado compartilhado entre todos os modos
let currentState = {
    isNewYear: false,
    mode: 'race',
    currentYear: new Date().getFullYear(),
    nextYear: new Date().getFullYear() + 1,
    days: 0,
    hoursText: '00',
    minutesText: '00',
    secondsText: '00',
    totalDays: 365,
    yearFraction: 0,
};

window.getCountdownState = function () {
    return currentState;
};

// ============================================================
// MODO 1: Digital (default)
// ============================================================

function updateDigitalView(state) {
    if (!digitalClock) return;

    // Durante o último minuto, o palco de last-minute.js controla o #Time
    if (window.isLastMinuteActive && window.isLastMinuteActive()) return;

    if (state.isNewYear || state.mode === 'celebrate') {
        digitalClock.innerHTML = '';
        return;
    }
    digitalClock.innerHTML = state.hoursText + ':' + state.minutesText + ':' + state.secondsText;
}

window.registerModeUpdater('digital', updateDigitalView);

// ============================================================
// Controle de views
// ============================================================

function setView(view) {
    if (!VIEW_ELEMENTS[view]) return;

    const changed = view !== currentView;
    currentView = view;

    Object.entries(VIEW_ELEMENTS).forEach(function (entry) {
        const name = entry[0];
        const el = entry[1];
        if (!el) return;
        const active = name === view;
        el.classList.toggle('hidden', !active);
        if (name === 'digital' || name === 'analog') {
            el.setAttribute('aria-pressed', String(active));
        }
    });

    FLEX_CONTAINER.classList.toggle('mode-runner', view === 'runner');

    if (MODE_UPDATERS[view]) MODE_UPDATERS[view](currentState);

    if (changed && clockViewAnnouncer) {
        clockViewAnnouncer.textContent = VIEW_LABELS[view] || '';
    }

    document.dispatchEvent(new CustomEvent('viewchange', { detail: { view: view } }));
}

function getViewForKey(e) {
    if (e.key && Object.prototype.hasOwnProperty.call(KEY_TO_VIEW, e.key)) {
        return KEY_TO_VIEW[e.key];
    }
    if (e.code && e.code.startsWith('Numpad')) {
        const num = e.code.slice('Numpad'.length);
        if (Object.prototype.hasOwnProperty.call(KEY_TO_VIEW, num)) {
            return KEY_TO_VIEW[num];
        }
    }
    return null;
}

function isEditableElement(el) {
    if (!el) return false;
    const tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (el.isContentEditable) return true;
    return false;
}

document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (isEditableElement(e.target)) return;

    const view = getViewForKey(e);
    if (!view) return;

    setView(view);
});

// ============================================================
// Contagem regressiva
// ============================================================

function countdownToNewYear() {
    var currentDate = new Date();
    var nextNewYear = new Date(currentDate.getFullYear() + 1, 0, 1);

    if (newYear(currentDate)) {
        printNewYear();
        startFireworks();
        return;
    }

    stopFireworks();

    var difference = nextNewYear - currentDate;
    var YearNew = currentDate.getFullYear() + 1;

    var days = Math.floor(difference / (1000 * 60 * 60 * 24));
    var hours = formatClock(Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)));
    var minutes = formatClock(Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)));
    var seconds = formatClock(Math.floor((difference % (1000 * 60)) / 1000));

    document.getElementById("DaysMissing").innerHTML = "Faltam " + days + " dias.<br>";

    var startOfYear = new Date(currentDate.getFullYear(), 0, 1);
    var yearDuration = nextNewYear - startOfYear;
    var yearFraction = yearDuration > 0 ? (currentDate - startOfYear) / yearDuration : 0;
    var totalDaysInYear = Math.round(yearDuration / (1000 * 60 * 60 * 24));

    currentState = {
        isNewYear: false,
        mode: 'race',
        currentYear: currentDate.getFullYear(),
        nextYear: YearNew,
        days: days,
        hoursText: hours,
        minutesText: minutes,
        secondsText: seconds,
        totalDays: totalDaysInYear,
        yearFraction: yearFraction,
    };

    // Avisa listeners ANTES dos updaters (ex.: last-minute.js define o flag)
    notifyCountdownListeners(currentState);

    if (MODE_UPDATERS[currentView]) {
        MODE_UPDATERS[currentView](currentState);
    }

    document.getElementById("Year").innerHTML = "Para " + YearNew;
    document.getElementById("YearNew").innerHTML = "";
}

function formatClock(num) {
    return num <= 9 ? "0" + num : num;
}

function newYear(currentDate) {
    return currentDate.getMonth() === 0 && currentDate.getDate() === 1;
}

function printNewYear() {
    var currentDate = new Date();
    document.getElementById("YearNew").innerHTML = "Happy " + currentDate.getFullYear() + "!";
    document.getElementById("DaysMissing").innerHTML = "";
    document.getElementById("Year").innerHTML = "";

    currentState = {
        isNewYear: true,
        mode: 'celebrate',
        currentYear: currentDate.getFullYear(),
        nextYear: currentDate.getFullYear() + 1,
        days: 0,
        hoursText: '00',
        minutesText: '00',
        secondsText: '00',
        totalDays: 365,
        yearFraction: 1,
    };

    // Avisa listeners ANTES dos updaters (last-minute.js limpa o palco)
    notifyCountdownListeners(currentState);

    if (MODE_UPDATERS[currentView]) {
        MODE_UPDATERS[currentView](currentState);
    }
}

// ============================================================
// Fogos de artifício — motor próprio (Scripts/fireworks.js)
// ============================================================

let fireworks = null;

function initFireworks() {
    if (!fireworkContainer) return;
    if (typeof FireworksEngine === 'undefined') return;
    if (fireworks) return;

    fireworks = new FireworksEngine(fireworkContainer, {});
}

function startFireworks() {
    if (!fireworks) initFireworks();
    if (fireworks) fireworks.start();
}

function stopFireworks() {
    if (fireworks) fireworks.stop();
}

initFireworks();

// ============================================================
// Inicialização
// ============================================================

countdownToNewYear();
setInterval(countdownToNewYear, 1000);