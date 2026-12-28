// ============================================================
// MODO 3: Corrida dos Anos
// ============================================================
// Depende de: Script.js (registerModeUpdater, currentView, currentState)
// ============================================================

(function () {
    const RUNNER_VIEW = document.getElementById('runner-view');
    const RUNNER_STAGE = document.getElementById('runner-stage');
    const RUNNER_CURRENT_GROUP = document.getElementById('runner-current-group');
    const RUNNER_NEXT_GROUP = document.getElementById('runner-next-group');
    const RUNNER_NEXT_DIGITS = document.getElementById('runner-next-digits');
    const RUNNER_SIGN = document.getElementById('runner-sign');
    const RUNNER_SIGN_TIME = document.getElementById('runner-sign-time');

    const RUN_FULL_NEXT_YEAR = false;

    const RUNNER_CURRENT_COLOR = '#ffd600';
    const RUNNER_NEXT_COLOR = '#ff8a00';
    const RUNNER_FACE_DETAIL_COLOR = '#111';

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
        const ax = anchor[0];
        const ay = anchor[1];
        const dir = side === 'left' ? -1 : 1;

        const g = document.createElementNS(SVG_NS, 'g');
        g.setAttribute('class', 'digit-limb-swing limb-' + type + ' limb-' + side);
        g.style.transformBox = 'view-box';
        g.style.transformOrigin = ax + 'px ' + ay + 'px';

        const path = document.createElementNS(SVG_NS, 'path');
        let d, bx, by, r;

        if (type === 'arm') {
            if (isNext) {
                const endX = ax + dir * 7;
                const endY = ay - 52;
                const ctrlX = ax + dir * 13;
                const ctrlY = ay - 24;
                d = 'M ' + ax + ' ' + ay + ' Q ' + ctrlX + ' ' + ctrlY + ' ' + endX + ' ' + endY;
                bx = endX; by = endY; r = 6;
            } else {
                const endX = ax + dir * 16;
                const endY = ay + 28;
                const ctrlX = ax + dir * 10;
                const ctrlY = ay + 14;
                d = 'M ' + ax + ' ' + ay + ' Q ' + ctrlX + ' ' + ctrlY + ' ' + endX + ' ' + endY;
                bx = endX; by = endY; r = 6;
            }
        } else {
            const endX = ax + dir * 14;
            const endY = ay + 48;
            const ctrlX = ax + dir * 6;
            const ctrlY = ay + 22;
            d = 'M ' + ax + ' ' + ay + ' Q ' + ctrlX + ' ' + ctrlY + ' ' + endX + ' ' + endY;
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

    function createDigitSVG(digit, options) {
        options = options || {};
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
        face.setAttribute('transform', 'translate(' + meta.faceX + ', ' + meta.faceY + ')');

        const eyes = document.createElementNS(SVG_NS, 'g');
        eyes.setAttribute('class', 'digit-eyes');

        const eyeRx = 5.8;
        const eyeRy = 6.3;

        [-meta.eyeGap, meta.eyeGap].forEach(function (dx) {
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
        mouth.setAttribute('d', 'M ' + (-mw) + ' ' + my + ' Q 0 ' + (my + 8) + ' ' + mw + ' ' + my + ' Q 0 ' + (my + 2.5) + ' ' + (-mw) + ' ' + my + ' Z');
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
        wrapper.style.setProperty('--tilt', tilt.toFixed(2) + 'deg');

        const body = document.createElement('div');
        body.className = 'digit-body';

        const rig = document.createElement('div');
        rig.className = 'digit-rig';
        rig.appendChild(createDigitSVG(digit, { isNext: isNext }));
        body.appendChild(rig);

        wrapper.appendChild(body);

        const shadow = document.createElement('span');
        shadow.className = 'digit-shadow';
        wrapper.appendChild(shadow);

        return wrapper;
    }

    function renderRunnerGroup(groupEl, text, direction, options) {
        options = options || {};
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
        chars.forEach(function (ch, idx) {
            groupEl.appendChild(createCartoonDigit(ch, idx, chars.length, direction, isNext));
        });
    }

    function updateRunnerSign(state) {
        if (!RUNNER_SIGN || !RUNNER_SIGN_TIME) return;
        const h = state.hoursText || '00';
        const m = state.minutesText || '00';
        const s = state.secondsText || '00';
        RUNNER_SIGN_TIME.textContent = h + ':' + m + ':' + s;
    }

    function getCommonPrefixLength(a, b) {
        let i = 0;
        while (i < a.length && i < b.length && a[i] === b[i]) i++;
        return i;
    }

    function updateRunnerView(state) {
        if (!RUNNER_VIEW || !RUNNER_STAGE) return;

        // Durante o último minuto, o palco de last-minute.js mostra os segundos
        if (window.isLastMinuteActive && window.isLastMinuteActive()) return;

        const isCelebration = state.isNewYear || state.mode === 'celebrate';

        if (isCelebration) {
            RUNNER_STAGE.classList.add('celebrating');
            RUNNER_STAGE.style.setProperty('--progress', '100%');
            const celebratingYear = String(state.currentYear);
            renderRunnerGroup(RUNNER_CURRENT_GROUP, celebratingYear, 1, { isNext: false });
            if (RUNNER_NEXT_DIGITS) {
                RUNNER_NEXT_DIGITS.innerHTML = '';
                RUNNER_NEXT_DIGITS.dataset.renderedText = '';
                RUNNER_NEXT_DIGITS.dataset.renderedDir = '';
                RUNNER_NEXT_DIGITS.dataset.renderedNext = '';
            }
            RUNNER_VIEW.setAttribute('aria-label', 'Ano Novo ' + celebratingYear + '!');
            return;
        }

        RUNNER_STAGE.classList.remove('celebrating');

        const currentYear = String(state.currentYear);
        const nextYear = String(state.nextYear);
        const common = getCommonPrefixLength(currentYear, nextYear);
        const nextSuffix = nextYear.slice(common);

        renderRunnerGroup(RUNNER_CURRENT_GROUP, currentYear, 1, { isNext: false });

        const incomingText = RUN_FULL_NEXT_YEAR ? nextYear : nextSuffix;
        if (RUNNER_NEXT_DIGITS) {
            renderRunnerGroup(RUNNER_NEXT_DIGITS, incomingText, -1, { isNext: true });
        }

        updateRunnerSign(state);

        RUNNER_VIEW.setAttribute(
            'aria-label',
            'Corrida dos anos: ' + currentYear + ' até ' + nextYear + '. Tempo restante ' + state.hoursText + ':' + state.minutesText + ':' + state.secondsText + '.'
        );

        const rawProgress = typeof state.yearFraction === 'number' ? state.yearFraction : 0;
        const progress = Math.pow(Math.min(1, Math.max(0, rawProgress)), 0.7);

        const stageWidth = RUNNER_STAGE.clientWidth;
        const currentWidth = RUNNER_CURRENT_GROUP.offsetWidth;
        const nextWidth = RUNNER_NEXT_GROUP.offsetWidth;
        const maxTravel = Math.max(0, stageWidth * 0.92 - currentWidth - nextWidth);
        const travel = maxTravel * progress;

        RUNNER_STAGE.style.setProperty('--approach', travel.toFixed(1) + 'px');
        RUNNER_STAGE.style.setProperty('--progress', (progress * 100).toFixed(2) + '%');
    }

    window.registerModeUpdater('runner', updateRunnerView);

    // Usado pelo last-minute.js para montar segundos em estilo runner
    window.createRunnerDigitsElement = function (text, options) {
        options = options || {};
        const wrapper = document.createElement('div');
        wrapper.className = 'runner-group current-year last-minute-runner-group';
        const str = String(text);
        const chars = Array.from(str);
        chars.forEach(function (ch, idx) {
            wrapper.appendChild(createCartoonDigit(ch, idx, chars.length, 1, Boolean(options.isNext)));
        });
        return wrapper;
    };

    window.addEventListener('resize', function () {
        if (typeof currentView !== 'undefined' && currentView === 'runner') {
            updateRunnerView(currentState);
        }
    });
})();