// ============================================================
// MODO 2: Relógio Analógico
// ============================================================
// Depende de: Script.js (registerModeUpdater, registerViewElement, setView, currentView)
// No último minuto: só o ponteiro de segundos fica visível, gira
// conforme os segundos restantes, e um número grande no centro
// mostra a contagem regressiva.
// ============================================================

(function () {
    const analogClockEl = document.createElement('div');
    analogClockEl.id = 'analog-clock';
    analogClockEl.className = 'analog-clock hidden';
    analogClockEl.setAttribute('role', 'button');
    analogClockEl.setAttribute('tabindex', '0');
    analogClockEl.setAttribute('aria-pressed', 'false');
    analogClockEl.setAttribute('aria-label', 'Toggle digital clock');

    const flexMsg = document.getElementById('flex-msg');
    const runnerViewEl = document.getElementById('runner-view');
    if (flexMsg && runnerViewEl) {
        flexMsg.insertBefore(analogClockEl, runnerViewEl);
    } else if (flexMsg) {
        flexMsg.appendChild(analogClockEl);
    }

    if (typeof window.registerViewElement === 'function') {
        window.registerViewElement('analog', analogClockEl);
    }

    function buildClockFace() {
        const face = document.createElement('div');
        face.className = 'clock-face';

        const numbers = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
        numbers.forEach(function (n, i) {
            const numDiv = document.createElement('div');
            numDiv.className = 'clock-number';
            numDiv.style.setProperty('--rotation', (i * 30) + 'deg');
            const span = document.createElement('span');
            span.textContent = String(n);
            numDiv.appendChild(span);
            face.appendChild(numDiv);
        });

        ['hour', 'minute', 'second'].forEach(function (type) {
            const hand = document.createElement('div');
            hand.className = 'hand ' + type + '-hand';
            face.appendChild(hand);
        });

        const centerDot = document.createElement('div');
        centerDot.className = 'center-dot';
        face.appendChild(centerDot);

        return face;
    }

    function getLiveFace() {
        return Array.from(analogClockEl.children).find(function (el) {
            return el.classList && el.classList.contains('clock-face');
        }) || null;
    }

    function updateAnalogClock(state) {
        if (!analogClockEl) return;

        if (state.isNewYear || state.mode === 'celebrate') {
            analogClockEl.innerHTML = '';
            return;
        }

        let liveFace = getLiveFace();
        if (!liveFace) {
            liveFace = buildClockFace();
            analogClockEl.appendChild(liveFace);
        }

        const hourHand = liveFace.querySelector('.hour-hand');
        const minuteHand = liveFace.querySelector('.minute-hand');
        const secondHand = liveFace.querySelector('.second-hand');
        if (!hourHand || !minuteHand || !secondHand) return;

        const inLastMinute = window.isLastMinuteActive && window.isLastMinuteActive();

        // ---- Número da contagem no centro ----
        let countdown = liveFace.querySelector('.last-minute-countdown');
        if (inLastMinute) {
            if (!countdown) {
                countdown = document.createElement('div');
                countdown.className = 'last-minute-countdown';
                liveFace.appendChild(countdown);
            }
            countdown.textContent = state.secondsText || '00';

            countdown.classList.remove('is-tick');
            void countdown.offsetWidth;
            countdown.classList.add('is-tick');
        } else {
            if (countdown) countdown.remove();
        }

        // ---- Ponteiro de segundos ----
        if (inLastMinute) {
            const remaining = parseInt(state.secondsText, 10) || 0;
            const secondDegrees = (remaining / 60) * 360 + 100;
            secondHand.style.transform = 'rotate(' + secondDegrees + 'deg)';
            return;
        }

        // ---- Modo normal ----
        const hours = parseInt(state.hoursText, 10) || 0;
        const minutes = parseInt(state.minutesText, 10) || 0;
        const seconds = parseInt(state.secondsText, 10) || 0;

        const secondDegrees = (seconds / 60) * 360 + 100;
        const minuteDegrees = (minutes / 60) * 360 + (seconds / 60) * 6 + 100;
        const hourDegrees = (hours / 12) * 360 + (minutes / 60) * 30 + 100;

        secondHand.style.transform = 'rotate(' + secondDegrees + 'deg)';
        minuteHand.style.transform = 'rotate(' + minuteDegrees + 'deg)';
        hourHand.style.transform = 'rotate(' + hourDegrees + 'deg)';
    }

    window.registerModeUpdater('analog', updateAnalogClock);

    analogClockEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setView(currentView === 'digital' ? 'analog' : 'digital');
        }
    });
})();