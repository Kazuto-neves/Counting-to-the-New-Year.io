// ============================================================
// MODO 2: Relógio Analógico
// ============================================================
// Depende de: Script.js (registerModeUpdater, registerViewElement, setView, currentView)
// No último minuto: só o ponteiro de segundos fica visível, gira
// acompanhando exatamente os segundos restantes e chega às 12h
// quando a contagem zera.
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

    // Os ponteiros apontam para baixo em 0deg (top:50% + origin top center).
    // +180deg faz o 0 apontar para cima (12h).
    const HAND_BASE_DEG = 180;

    let wasInLastMinute = false;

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

    // Ângulo do ponteiro de segundos no último minuto.
    // O ponteiro acompanha EXATAMENTE os segundos restantes:
    //   rem = 59 → 59ª marca (6° CCW de 12h)
    //   rem = 30 → 6h
    //   rem =  1 → 1ª marca (6° CW de 12h)
    //   rem =  0 → 12h  (a contagem zera, ponteiro exatamente em cima do 12)
    function getLastMinuteSecondDegrees(remaining) {
        const rem = Number.isFinite(remaining) ? remaining : 0;
        return (rem / 60) * 360 + HAND_BASE_DEG;
    }

    function updateAnalogClock(state) {
        if (!analogClockEl) return;

        if (state.isNewYear || state.mode === 'celebrate') {
            analogClockEl.innerHTML = '';
            wasInLastMinute = false;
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
        } else if (countdown) {
            countdown.remove();
        }

        // ---- Ponteiro de segundos no último minuto ----
        if (inLastMinute) {
            const remaining = parseInt(state.secondsText, 10) || 0;
            const secondDegrees = getLastMinuteSecondDegrees(remaining);

            // No primeiro frame do último minuto, desliga a transição
            // para o ponteiro não girar a partir da posição anterior.
            if (!wasInLastMinute) {
                secondHand.style.transition = 'none';
            }
            secondHand.style.transform = 'rotate(' + secondDegrees + 'deg)';
            if (!wasInLastMinute) {
                void secondHand.offsetWidth;
                secondHand.style.transition = '';
            }

            wasInLastMinute = true;
            return;
        }

        wasInLastMinute = false;

        // ---- Modo normal ----
        const hours = parseInt(state.hoursText, 10) || 0;
        const minutes = parseInt(state.minutesText, 10) || 0;
        const seconds = parseInt(state.secondsText, 10) || 0;

        const secondDegrees = (seconds / 60) * 360 + HAND_BASE_DEG;
        const minuteDegrees = (minutes / 60) * 360 + (seconds / 60) * 6 + HAND_BASE_DEG;
        const hourDegrees = (hours / 12) * 360 + (minutes / 60) * 30 + HAND_BASE_DEG;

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