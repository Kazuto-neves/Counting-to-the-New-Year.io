// Contagem regressiva para o Ano Novo
// Modos:
//   1 -> digital (#Time)
//   2 -> analógico (#analog-clock)
//   3 -> corrida dos anos (#runner-view) — fundo preto, números amarelo/laranja,
//        placa com HH:MM:SS em 24h (igual ao modo 1)
// Fogos de artifício: coloridos, animados (foguete + explosão) em todos os modos.

const FLEX_CONTAINER = document.getElementById('flex-container');

let currentView = 'digital';

const digitalClock = document.getElementById('Time');
const analogClock = document.getElementById('analog-clock');
const runnerView = document.getElementById('runner-view');
const runnerStage = document.getElementById('runner-stage');
const runnerCurrentGroup = document.getElementById('runner-current-group');
const runnerNextGroup = document.getElementById('runner-next-group');
const runnerNextDigits = document.getElementById('runner-next-digits');
const runnerSign = document.getElementById('runner-sign');
const runnerSignTime = document.getElementById('runner-sign-time');
const clockViewAnnouncer = document.getElementById('clock-view-announcer');

const VIEW_ELEMENTS = {
    digital: digitalClock,
    analog: analogClock,
    runner: runnerView,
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

const RUN_FULL_NEXT_YEAR = false;

const RUNNER_CURRENT_COLOR = '#ffd600';
const RUNNER_NEXT_COLOR = '#ff8a00';
const RUNNER_FACE_DETAIL_COLOR = '#111';

let runnerState = {
    mode: 'race',
    currentYear: null,
    nextYear: null,
    days: null,
    hoursText: '00',
    minutesText: '00',
    secondsText: '00',
    totalDays: 365,
    yearFraction: 0,
};

// ============================================================
// MODO 3: Corrida dos Anos
// ============================================================

const DIGIT_META = {
    '0': { path: 'M 50 14 C 28 14 22 36 22 65 C 22 94 28 116 50 116 C 72 116 78 94 78 65 C 78 36 72 14 50 14 Z', sw: 28, faceX: 50, faceY: 15, eyeGap: 10, mouthDy: 8, mouthW: 7.5, shoulderL: [26, 52], shoulderR: [74, 52], hipL: [34, 108], hipR: [66, 108] },
    '1': { path: 'M 36 28 L 55 14 L 55 116', sw: 26, faceX: 53, faceY: 18, eyeGap: 8, mouthDy: 10, mouthW: 6.5, shoulderL: [42, 52], shoulderR: [68, 52], hipL: [46, 108], hipR: [64, 108] },
    '2': { path: 'M 22 34 C 24 14 74 14 76 38 C 78 58 54 74 24 114 L 80 114', sw: 26, faceX: 49, faceY: 19, eyeGap: 10, mouthDy: 8, mouthW: 7.5, shoulderL: [28, 46], shoulderR: [72, 42], hipL: [34, 108], hipR: [68, 108] },
    '3': { path: 'M 24 28 C 46 12 78 20 74 44 C 70 60 52 64 38 65 C 54 66 78 74 78 96 C 78 114 46 122 22 104', sw: 26, faceX: 50, faceY: 22, eyeGap: 9, mouthDy: 8, mouthW: 7, shoulderL: [26, 48], shoulderR: [74, 48], hipL: [34, 104], hipR: [66, 104] },
    '4': { path: 'M 66 116 L 66 14 L 20 84 L 82 84', sw: 26, faceX: 64, faceY: 22, eyeGap: 9, mouthDy: 10, mouthW: 6.5, shoulderL: [38, 56], shoulderR: [72, 56], hipL: [42, 108], hipR: [68, 108] },
    '5': { path: 'M 76 16 L 34 16 L 28 58 C 44 48 78 56 78 88 C 78 114 46 122 22 104', sw: 26, faceX: 55, faceY: 18, eyeGap: 10, mouthDy: 7, mouthW: 7.5, shoulderL: [32, 52], shoulderR: [72, 52], hipL: [34, 104], hipR: [66, 104] },
    '6': { path: 'M 66 18 C 42 18 24 44 24 82 C 24 108 44 118 58 116 C 76 113 80 90 68 78 C 54 66 34 74 26 88', sw: 26, faceX: 56, faceY: 20, eyeGap: 9, mouthDy: 9, mouthW: 7, shoulderL: [28, 58], shoulderR: [64, 46], hipL: [36, 108], hipR: [64, 108] },
    '7': { path: 'M 20 16 L 80 16 L 46 116', sw: 26, faceX: 42, faceY: 18, eyeGap: 9, mouthDy: 7, mouthW: 7.5, shoulderL: [32, 44], shoulderR: [68, 40], hipL: [44, 108], hipR: [58, 108] },
    '8': { path: 'M 50 14 C 28 14 24 32 28 48 C 32 62 68 62 72 48 C 76 32 72 14 50 14 Z M 50 60 C 26 60 22 88 26 100 C 32 116 68 116 74 100 C 78 88 74 60 50 60 Z', sw: 28, faceX: 50, faceY: 18, eyeGap: 9, mouthDy: 6.5, mouthW: 7, shoulderL: [26, 48], shoulderR: [74, 48], hipL: [34, 104], hipR: [66, 104] },
    '9': { path: 'M 34 112 C 62 112 78 86 78 48 C 78 22 58 12 44 14 C 26 17 22 42 34 56 C 46 68 68 60 76 44', sw: 26, faceX: 56, faceY: 20, eyeGap: 9, mouthDy: 8, mouthW: 6.5, shoulderL: [30, 46], shoulderR: [74, 58], hipL: [42, 108], hipR: [64, 108] },
};

const SVG_NS = 'http://www.w3.org/2000/svg';

function createLimbSVG(anchor, type, side, isNext) {
    const [ax, ay] = anchor;
    const dir = side === 'left' ? -1 : 1;

    const g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('class', `digit-limb-swing limb-${type} limb-${side}`);
    g.style.transformBox = 'view-box';
    g.style.transformOrigin = `${ax}px ${ay}px`;

    const path = document.createElementNS(SVG_NS, 'path');
    let d, bx, by, r;

    if (type === 'arm') {
        if (isNext) {
            const endX = ax + dir * 7;
            const endY = ay - 52;
            const ctrlX = ax + dir * 13;
            const ctrlY = ay - 24;
            d = `M ${ax} ${ay} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`;
            bx = endX; by = endY; r = 6;
        } else {
            const endX = ax + dir * 16;
            const endY = ay + 28;
            const ctrlX = ax + dir * 10;
            const ctrlY = ay + 14;
            d = `M ${ax} ${ay} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`;
            bx = endX; by = endY; r = 6;
        }
    } else {
        const endX = ax + dir * 14;
        const endY = ay + 48;
        const ctrlX = ax + dir * 6;
        const ctrlY = ay + 22;
        d = `M ${ax} ${ay} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`;
        bx = endX; by = endY; r = 7;
    }

    path.setAttribute('d', d);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', '#fff');
    path.setAttribute('stroke-width', '5.5');
    path.setAttribute('stroke-linecap', 'round');
    g.appendChild(path);

    const ball = document.createElementNS(SVG_NS, 'circle');
    ball.setAttribute('cx', String(bx));
    ball.setAttribute('cy', String(by));
    ball.setAttribute('r', String(r));
    ball.setAttribute('fill', '#fff');
    g.appendChild(ball);

    return g;
}

function createDigitSVG(digit, options = {}) {
    const isNext = Boolean(options.isNext);
    const bodyColor = isNext ? RUNNER_NEXT_COLOR : RUNNER_CURRENT_COLOR;
    const meta = DIGIT_META[digit] || DIGIT_META['0'];

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 160');
    svg.setAttribute('class', 'digit-svg');
    svg.setAttribute('aria-hidden', 'true');

    const bodyPath = document.createElementNS(SVG_NS, 'path');
    bodyPath.setAttribute('d', meta.path);
    bodyPath.setAttribute('fill', 'none');
    bodyPath.setAttribute('stroke', bodyColor);
    bodyPath.setAttribute('stroke-width', String(meta.sw || 26));
    bodyPath.setAttribute('stroke-linecap', 'round');
    bodyPath.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(bodyPath);

    svg.appendChild(createLimbSVG(meta.shoulderL, 'arm', 'left', isNext));
    svg.appendChild(createLimbSVG(meta.shoulderR, 'arm', 'right', isNext));
    svg.appendChild(createLimbSVG(meta.hipL, 'leg', 'left', false));
    svg.appendChild(createLimbSVG(meta.hipR, 'leg', 'right', false));

    const face = document.createElementNS(SVG_NS, 'g');
    face.setAttribute('class', 'digit-face');
    face.setAttribute('transform', `translate(${meta.faceX}, ${meta.faceY})`);

    const eyes = document.createElementNS(SVG_NS, 'g');
    eyes.setAttribute('class', 'digit-eyes');

    const eyeRx = 5.8;
    const eyeRy = 6.3;

    [-meta.eyeGap, meta.eyeGap].forEach((dx) => {
        const eye = document.createElementNS(SVG_NS, 'ellipse');
        eye.setAttribute('cx', String(dx));
        eye.setAttribute('cy', '0');
        eye.setAttribute('rx', String(eyeRx));
        eye.setAttribute('ry', String(eyeRy));
        eye.setAttribute('fill', '#fff');
        eye.setAttribute('stroke', RUNNER_FACE_DETAIL_COLOR);
        eye.setAttribute('stroke-width', '2.4');
        eyes.appendChild(eye);

        const pupil = document.createElementNS(SVG_NS, 'circle');
        pupil.setAttribute('class', 'digit-pupil');
        pupil.setAttribute('cx', String(dx));
        pupil.setAttribute('cy', '0.5');
        pupil.setAttribute('r', '3.1');
        pupil.setAttribute('fill', RUNNER_FACE_DETAIL_COLOR);
        eyes.appendChild(pupil);
    });

    face.appendChild(eyes);

    const mw = meta.mouthW;
    const my = meta.mouthDy;
    const mouth = document.createElementNS(SVG_NS, 'path');
    mouth.setAttribute('d', `M ${-mw} ${my} Q 0 ${my + 8} ${mw} ${my} Q 0 ${my + 2.5} ${-mw} ${my} Z`);
    mouth.setAttribute('fill', RUNNER_FACE_DETAIL_COLOR);
    mouth.setAttribute('stroke', RUNNER_FACE_DETAIL_COLOR);
    mouth.setAttribute('stroke-width', '1.5');
    mouth.setAttribute('stroke-linejoin', 'round');
    face.appendChild(mouth);

    svg.appendChild(face);
    return svg;
}

function createCartoonDigit(digit, index, count, direction, isNext) {
    const wrapper = document.createElement('div');
    wrapper.className = 'runner-digit';
    if (isNext) wrapper.classList.add('is-next');
    wrapper.style.setProperty('--i', String(index));
    wrapper.style.setProperty('--dir', String(direction));

    const tilt = (index - (count - 1) / 2) * 1.6;
    wrapper.style.setProperty('--tilt', `${tilt.toFixed(2)}deg`);

    const body = document.createElement('div');
    body.className = 'digit-body';

    const rig = document.createElement('div');
    rig.className = 'digit-rig';
    rig.appendChild(createDigitSVG(digit, { isNext }));
    body.appendChild(rig);

    wrapper.appendChild(body);

    const shadow = document.createElement('span');
    shadow.className = 'digit-shadow';
    wrapper.appendChild(shadow);

    return wrapper;
}

function renderRunnerGroup(groupEl, text, direction, options = {}) {
    if (!groupEl) return;
    const str = String(text);
    const isNext = Boolean(options.isNext);

    if (
        groupEl.dataset.renderedText === str &&
        groupEl.dataset.renderedDir === String(direction) &&
        groupEl.dataset.renderedNext === String(isNext)
    ) return;

    groupEl.dataset.renderedText = str;
    groupEl.dataset.renderedDir = String(direction);
    groupEl.dataset.renderedNext = String(isNext);
    groupEl.innerHTML = '';

    const chars = Array.from(str);
    chars.forEach((ch, idx) => {
        groupEl.appendChild(createCartoonDigit(ch, idx, chars.length, direction, isNext));
    });
}

function updateRunnerSign() {
    if (!runnerSign || !runnerSignTime) return;
    const h = runnerState.hoursText || '00';
    const m = runnerState.minutesText || '00';
    const s = runnerState.secondsText || '00';
    runnerSignTime.textContent = `${h}:${m}:${s}`;
}

function getCommonPrefixLength(a, b) {
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i++;
    return i;
}

function updateRunnerView() {
    if (!runnerView || !runnerStage) return;

    const now = new Date();
    const isCelebration = newYear(now) || runnerState.mode === 'celebrate';

    if (isCelebration) {
        runnerStage.classList.add('celebrating');
        runnerStage.style.setProperty('--progress', '100%');
        const celebratingYear = String(now.getFullYear());
        renderRunnerGroup(runnerCurrentGroup, celebratingYear, 1, { isNext: false });
        if (runnerNextDigits) {
            runnerNextDigits.innerHTML = '';
            runnerNextDigits.dataset.renderedText = '';
            runnerNextDigits.dataset.renderedDir = '';
            runnerNextDigits.dataset.renderedNext = '';
        }
        runnerView.setAttribute('aria-label', `Ano Novo ${celebratingYear}!`);
        return;
    }

    runnerStage.classList.remove('celebrating');

    const currentYear = String(runnerState.currentYear || now.getFullYear());
    const nextYear = String(runnerState.nextYear || (now.getFullYear() + 1));
    const common = getCommonPrefixLength(currentYear, nextYear);
    const nextSuffix = nextYear.slice(common);

    renderRunnerGroup(runnerCurrentGroup, currentYear, 1, { isNext: false });

    const incomingText = RUN_FULL_NEXT_YEAR ? nextYear : nextSuffix;
    if (runnerNextDigits) {
        renderRunnerGroup(runnerNextDigits, incomingText, -1, { isNext: true });
    }

    updateRunnerSign();

    runnerView.setAttribute(
        'aria-label',
        `Corrida dos anos: ${currentYear} até ${nextYear}. Tempo restante ${runnerState.hoursText}:${runnerState.minutesText}:${runnerState.secondsText}.`
    );

    const rawProgress = typeof runnerState.yearFraction === 'number' ? runnerState.yearFraction : 0;
    const progress = Math.pow(Math.min(1, Math.max(0, rawProgress)), 0.7);

    const stageWidth = runnerStage.clientWidth;
    const currentWidth = runnerCurrentGroup.offsetWidth;
    const nextWidth = runnerNextGroup.offsetWidth;
    const maxTravel = Math.max(0, stageWidth * 0.92 - currentWidth - nextWidth);
    const travel = maxTravel * progress;

    runnerStage.style.setProperty('--approach', `${travel.toFixed(1)}px`);
    runnerStage.style.setProperty('--progress', `${(progress * 100).toFixed(2)}%`);
}

// ============================================================
// Controle de views
// ============================================================

function setView(view) {
    if (!VIEW_ELEMENTS[view]) return;

    const changed = view !== currentView;
    currentView = view;

    Object.entries(VIEW_ELEMENTS).forEach(([name, el]) => {
        if (!el) return;
        const active = name === view;
        el.classList.toggle('hidden', !active);
        if (el === digitalClock || el === analogClock) {
            el.setAttribute('aria-pressed', String(active));
        }
    });

    FLEX_CONTAINER.classList.toggle('mode-runner', view === 'runner');

    if (view === 'runner') updateRunnerView();

    if (changed && clockViewAnnouncer) {
        clockViewAnnouncer.textContent = VIEW_LABELS[view] || '';
    }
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
        return;
    }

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

    // Placa do modo 3: mesmo HH:MM:SS de 24h do modo 1
    runnerState = {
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

    if (currentView === 'digital') {
        document.getElementById("Time").innerHTML = hours + ":" + minutes + ":" + seconds;
    } else if (currentView === 'analog') {
        updateAnalogClock(hours, minutes, seconds);
    } else if (currentView === 'runner') {
        updateRunnerView();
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
    document.getElementById("Time").innerHTML = "";
    document.getElementById("Year").innerHTML = "";

    runnerState = {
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

    if (currentView === 'runner') updateRunnerView();
}

// ============================================================
// Fogos de artifício (coloridos, animados, todos os modos)
// ============================================================

const FIREWORK_PALETTES = [
    ['#ff2d55', '#ffcc00', '#ff9500', '#ffffff'],
    ['#00e5ff', '#00ffa3', '#007aff', '#ffffff'],
    ['#ff00ff', '#a64dff', '#ff66cc', '#ffffff'],
    ['#ffff00', '#ff9900', '#ff3300', '#ffffff'],
    ['#00ff88', '#00ffcc', '#66ff00', '#ffffff'],
    ['#ff5050', '#ff9500', '#ffd600', '#ffffff'],
    ['#ff66ff', '#ff33cc', '#ff0066', '#ffffff'],
    ['#33ccff', '#0099ff', '#66ffff', '#ffffff'],
    ['#ff9933', '#ffcc66', '#ff6600', '#ffffff'],
    ['#66ff66', '#00cc66', '#ccff99', '#ffffff'],
];

function createFirework() {
    var currentDate = new Date();
    const fireworkContainer = document.getElementById("firework-container");
    if (!fireworkContainer) return;

    // Só dispara no Ano Novo
    if (!newYear(currentDate)) return;

    const numFireworks = 4 + Math.floor(Math.random() * 3); // 4–6 fogos por tick
    const containerWidth = fireworkContainer.offsetWidth;
    const containerHeight = fireworkContainer.offsetHeight;

    for (let i = 0; i < numFireworks; i++) {
        const randomLeft = containerWidth * (0.1 + Math.random() * 0.8);
        const randomTop = containerHeight * (0.1 + Math.random() * 0.55);
        const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
        const size = 0.7 + Math.random() * 0.8;
        const delay = i * 120 + Math.random() * 80;

        // Foguete (sobe do chão até o ponto da explosão)
        const rocket = document.createElement("div");
        rocket.className = "firework-rocket";
        rocket.style.left = randomLeft + "px";
        rocket.style.top = randomTop + "px";
        rocket.style.setProperty("--start-offset", `${containerHeight - randomTop}px`);
        rocket.style.setProperty("--delay", `${delay}ms`);
        rocket.style.setProperty("--c1", palette[0]);
        fireworkContainer.appendChild(rocket);

        // Explosão colorida
        const firework = document.createElement("div");
        firework.className = "firework";
        firework.style.left = randomLeft + "px";
        firework.style.top = randomTop + "px";
        firework.style.setProperty("--c1", palette[0]);
        firework.style.setProperty("--c2", palette[1]);
        firework.style.setProperty("--c3", palette[2]);
        firework.style.setProperty("--c4", palette[3]);
        firework.style.setProperty("--size", size);
        firework.style.setProperty("--delay", `${delay + 450}ms`);
        fireworkContainer.appendChild(firework);

        setTimeout(() => rocket.remove(), 900 + delay);
        setTimeout(() => firework.remove(), 2600 + delay);
    }
}

countdownToNewYear();
setInterval(countdownToNewYear, 1000);
setInterval(createFirework, 1000);

window.addEventListener('resize', function () {
    if (currentView === 'runner') updateRunnerView();
});

// Relógio analógico (matemática original preservada)
function updateAnalogClock(hours, minutes, seconds) {
    const hourHand = document.querySelector('.hour-hand');
    const minuteHand = document.querySelector('.minute-hand');
    const secondHand = document.querySelector('.second-hand');

    hours = parseInt(hours);
    minutes = parseInt(minutes);
    seconds = parseInt(seconds);

    const secondDegrees = (seconds / 60) * 360 + 100;
    const minuteDegrees = (minutes / 60) * 360 + (seconds / 60) * 6 + 100;
    const hourDegrees = (hours / 12) * 360 + (minutes / 60) * 30 + 100;

    secondHand.style.transform = `rotate(${secondDegrees}deg)`;
    minuteHand.style.transform = `rotate(${minuteDegrees}deg)`;
    hourHand.style.transform = `rotate(${hourDegrees}deg)`;
}

analogClock.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setView(currentView === 'digital' ? 'analog' : 'digital');
    }
});