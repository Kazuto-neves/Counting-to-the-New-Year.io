// ============================================================
// Efeito de último minuto (menos de 1 minuto para o Ano Novo)
// ============================================================
// - Círculo duplo ao redor do display em todos os modos.
// - Digital/Runner: mostra os SEGUNDOS RESTANTES (59, 58, 57...).
// - Analógico: só o ponteiro de segundos fica visível, girando
//   acompanhando os segundos restantes e chegando às 12h ao zerar.
// - A cada segundo, o registro anterior é jogado para uma direção
//   ALEATÓRIA (ângulo + distância) e desaparece devagar.
// ============================================================

(function () {
    'use strict';

    let lastMinuteActive = false;
    let prevRemaining = null;
    let prevRemainingText = null;

    let activeModeHost = null;
    let stageEl = null;
    let ringEl = null;
    let flyersHost = null;
    let valueElRef = null;

    window.isLastMinuteActive = function () {
        return lastMinuteActive;
    };

    function isLastMinuteState(state) {
        return !!state
            && !state.isNewYear
            && state.mode !== 'celebrate'
            && state.days === 0
            && state.hoursText === '00'
            && state.minutesText === '00';
    }

    function getActiveMode() {
        if (typeof window.getCurrentView === 'function') return window.getCurrentView();
        return 'digital';
    }

    function getHostForMode(mode) {
        if (mode === 'digital') return document.getElementById('Time');
        if (mode === 'analog') return document.getElementById('analog-clock');
        if (mode === 'runner') return document.getElementById('runner-view');
        return null;
    }

    function getRandomDirection() {
        const isSmall = window.innerWidth < 600;
        const minDist = isSmall ? 120 : 160;
        const maxDist = isSmall ? 230 : 320;
        const dist = minDist + Math.random() * (maxDist - minDist);
        const angle = Math.random() * Math.PI * 2;
        return {
            x: Math.cos(angle) * dist,
            y: Math.sin(angle) * dist,
        };
    }

    function clearStage() {
        document.querySelectorAll('.last-minute-stage').forEach(function (el) {
            el.remove();
        });
        document.querySelectorAll('.is-last-minute').forEach(function (el) {
            el.classList.remove('is-last-minute');
        });
        activeModeHost = null;
        stageEl = null;
        ringEl = null;
        flyersHost = null;
        valueElRef = null;
    }

    // Mesmo cálculo do mode-analog.js: 0deg = baixo, +180deg = cima (12h).
    // rem = 0 → 12h; rem = 59 → 59ª marca; rem = 1 → 1ª marca.
    function getAnalogSecondDegrees(remaining) {
        const rem = Number.isFinite(remaining) ? remaining : 0;
        return (rem / 60) * 360 + 180;
    }

    function appendRunnerDigits(container, secText) {
        if (!container) return;
        container.innerHTML = '';
        if (typeof window.createRunnerDigitsElement === 'function') {
            container.appendChild(window.createRunnerDigitsElement(secText));
        } else {
            container.textContent = secText;
        }
    }

    function createAnalogClockFlyer(prevRemaining, prevRemainingText) {
        const flyer = document.createElement('div');
        flyer.className = 'last-minute-flyer analog-flyer';

        const dir = getRandomDirection();
        flyer.style.setProperty('--fly-x', dir.x + 'px');
        flyer.style.setProperty('--fly-y', dir.y + 'px');

        const mini = document.createElement('div');
        mini.className = 'mini-clock';

        const hand = document.createElement('div');
        hand.className = 'mini-clock-hand';
        hand.style.transform = 'rotate(' + getAnalogSecondDegrees(prevRemaining) + 'deg)';
        mini.appendChild(hand);

        const dot = document.createElement('div');
        dot.className = 'mini-clock-dot';
        mini.appendChild(dot);

        const number = document.createElement('div');
        number.className = 'mini-clock-number';
        number.textContent = prevRemainingText;

        flyer.appendChild(mini);
        flyer.appendChild(number);

        return flyer;
    }

    function createFlyer(mode, prevRemaining, prevRemainingText) {
        if (!flyersHost) return;

        let flyer;

        if (mode === 'analog') {
            flyer = createAnalogClockFlyer(prevRemaining, prevRemainingText);
        } else {
            flyer = document.createElement('div');
            flyer.className = 'last-minute-flyer ' + mode + '-flyer';

            const dir = getRandomDirection();
            flyer.style.setProperty('--fly-x', dir.x + 'px');
            flyer.style.setProperty('--fly-y', dir.y + 'px');

            if (mode === 'digital') {
                flyer.textContent = prevRemainingText;
            } else if (mode === 'runner') {
                if (typeof window.createRunnerDigitsElement === 'function') {
                    flyer.appendChild(window.createRunnerDigitsElement(prevRemainingText));
                } else {
                    flyer.textContent = prevRemainingText;
                }
            }
        }

        flyersHost.appendChild(flyer);

        flyer.addEventListener('animationend', function () {
            flyer.remove();
        }, { once: true });

        setTimeout(function () {
            flyer.remove();
        }, 1800);
    }

    function pulseStage() {
        if (ringEl) {
            ringEl.classList.remove('is-tick');
            void ringEl.offsetWidth;
            ringEl.classList.add('is-tick');
        }
        if (valueElRef) {
            valueElRef.classList.remove('is-tick');
            void valueElRef.offsetWidth;
            valueElRef.classList.add('is-tick');
        }
    }

    function setRunnerAria(remainingText) {
        const runnerHost = document.getElementById('runner-view');
        if (runnerHost) {
            runnerHost.setAttribute(
                'aria-label',
                'Último minuto: faltam ' + remainingText + ' segundos.'
            );
        }
    }

    function rebuildStage(mode, remainingText) {
        clearStage();

        const host = getHostForMode(mode);
        if (!host) return;

        host.classList.add('is-last-minute');

        const stage = document.createElement('div');
        stage.className = 'last-minute-stage stage-' + mode;

        const ring = document.createElement('div');
        ring.className = 'last-minute-ring';

        const flyers = document.createElement('div');
        flyers.className = 'last-minute-flyers';

        stage.appendChild(ring);
        stage.appendChild(flyers);

        let valueEl = null;

        if (mode === 'digital') {
            host.innerHTML = '';
            valueEl = document.createElement('div');
            valueEl.className = 'last-minute-value digital-value';
            valueEl.textContent = remainingText;
            stage.appendChild(valueEl);
        } else if (mode === 'runner') {
            valueEl = document.createElement('div');
            valueEl.className = 'last-minute-value runner-value';
            appendRunnerDigits(valueEl, remainingText);
            stage.appendChild(valueEl);
            setRunnerAria(remainingText);
        }

        host.appendChild(stage);

        activeModeHost = host;
        stageEl = stage;
        ringEl = ring;
        flyersHost = flyers;
        valueElRef = valueEl;
    }

    function updateStageDisplay(mode, remainingText) {
        if (mode === 'digital' && valueElRef) {
            valueElRef.textContent = remainingText;
        } else if (mode === 'runner' && valueElRef) {
            appendRunnerDigits(valueElRef, remainingText);
            setRunnerAria(remainingText);
        }
    }

    function handleCountdown(state) {
        const lastMinute = isLastMinuteState(state);

        if (!lastMinute) {
            if (lastMinuteActive) {
                clearStage();
                lastMinuteActive = false;
            }
            prevRemaining = null;
            prevRemainingText = null;
            return;
        }

        const remaining = parseInt(state.secondsText, 10) || 0;
        const remainingText = state.secondsText || '00';
        const mode = getActiveMode();
        const host = getHostForMode(mode);

        const changed = prevRemainingText === null || prevRemainingText !== remainingText;
        const needsRebuild = !lastMinuteActive || !stageEl || activeModeHost !== host;

        if (lastMinuteActive && prevRemainingText !== null && changed) {
            createFlyer(mode, prevRemaining, prevRemainingText);
        }

        if (needsRebuild) {
            rebuildStage(mode, remainingText);
            lastMinuteActive = true;
            pulseStage();
        } else {
            updateStageDisplay(mode, remainingText);
            if (changed) pulseStage();
        }

        prevRemaining = remaining;
        prevRemainingText = remainingText;
        lastMinuteActive = true;
    }

    if (typeof window.registerCountdownListener === 'function') {
        window.registerCountdownListener(handleCountdown);
    }

    if (typeof window.getCountdownState === 'function') {
        const state = window.getCountdownState();
        if (state && isLastMinuteState(state)) {
            handleCountdown(state);
        }
    }

    document.addEventListener('viewchange', function () {
        const state = typeof window.getCountdownState === 'function'
            ? window.getCountdownState()
            : null;
        if (!state) return;

        if (!isLastMinuteState(state)) {
            if (lastMinuteActive) {
                clearStage();
                lastMinuteActive = false;
            }
            prevRemaining = null;
            prevRemainingText = null;
            return;
        }

        const remaining = parseInt(state.secondsText, 10) || 0;
        const remainingText = state.secondsText || '00';
        const mode = getActiveMode();

        rebuildStage(mode, remainingText);
        lastMinuteActive = true;
        prevRemaining = remaining;
        prevRemainingText = remainingText;
        pulseStage();
    });
})();