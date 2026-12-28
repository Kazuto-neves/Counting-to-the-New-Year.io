// ============================================================
// Menu de modos (mobile/touch)
// ============================================================
// Cria um botão flutuante que abre uma lista suspensa com
// mini-ícones de cada modo. Pensado para dispositivos sem
// teclado (celular/tablet).
//
// Depende de: Script.js (setView, getCurrentView, evento viewchange)
// ============================================================

(function () {
    const container = document.getElementById('flex-container');
    if (!container) return;

    // ------------------------------------------------------------
    // Ícones (SVG inline)
    // ------------------------------------------------------------

    const ICON_HAMBURGER = `
        <svg class="icon-menu" viewBox="0 0 24 24" aria-hidden="true">
            <line x1="4" y1="7"  x2="20" y2="7"  stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
            <line x1="4" y1="12" x2="20" y2="12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
            <line x1="4" y1="17" x2="20" y2="17" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
        </svg>
    `;

    const ICON_CLOSE = `
        <svg class="icon-close" viewBox="0 0 24 24" aria-hidden="true">
            <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
            <line x1="18" y1="6" x2="6"  y2="18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
        </svg>
    `;

    // Mini mostrador digital (usa a fonte 'Time' carregada via @font-face)
    const ICON_DIGITAL = `
        <svg viewBox="0 0 40 24" aria-hidden="true">
            <rect x="1" y="1" width="38" height="22" rx="3"
                  fill="#262626" stroke="#ffcc00" stroke-width="1.5"/>
            <text x="20" y="12" text-anchor="middle" dominant-baseline="central"
                  font-family="'Time', monospace" font-size="11" fill="#ffff00">12:34</text>
        </svg>
    `;

    // Mini relógio analógico (círculo + 2 ponteiros + centro)
    const ICON_ANALOG = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="10"
                    fill="#262626" stroke="#ffcc00" stroke-width="1.5"/>
            <line x1="12" y1="12" x2="12" y2="6.5"
                  stroke="#ffff00" stroke-width="1.8" stroke-linecap="round"/>
            <line x1="12" y1="12" x2="16.5" y2="12"
                  stroke="#ffff00" stroke-width="1.4" stroke-linecap="round"/>
            <circle cx="12" cy="12" r="1.3" fill="#ffcc00"/>
        </svg>
    `;

    // Mini número cartoon (o '2' do modo corrida com braços e pernas)
    const ICON_RUNNER = `
        <svg viewBox="0 0 100 160" aria-hidden="true">
            <!-- corpo '2' -->
            <path d="M 22 34 C 24 14 74 14 76 38 C 78 58 54 74 24 114 L 80 114"
                  fill="none" stroke="#ffd600" stroke-width="26"
                  stroke-linecap="round" stroke-linejoin="round"/>
            <!-- braço esquerdo (para trás/cima) -->
            <path d="M 20 48 Q 10 38 6 30"
                  fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>
            <!-- braço direito (para frente/baixo) -->
            <path d="M 76 42 Q 86 52 92 60"
                  fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>
            <!-- perna esquerda -->
            <path d="M 34 108 Q 28 130 20 156"
                  fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>
            <!-- perna direita -->
            <path d="M 68 108 Q 74 130 82 156"
                  fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>
        </svg>
    `;

    // ------------------------------------------------------------
    // Botão flutuante
    // ------------------------------------------------------------

    const toggle = document.createElement('button');
    toggle.id = 'mode-menu-toggle';
    toggle.className = 'mode-menu-toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-label', 'Abrir menu de modos');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'mode-menu');
    toggle.innerHTML = ICON_HAMBURGER + ICON_CLOSE;

    // ------------------------------------------------------------
    // Menu suspenso
    // ------------------------------------------------------------

    const menu = document.createElement('nav');
    menu.id = 'mode-menu';
    menu.className = 'mode-menu hidden';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', 'Modos de visualização');

    const ITEMS = [
        { view: 'digital', label: 'Digital',   ariaLabel: 'Modo relógio digital',   icon: ICON_DIGITAL },
        { view: 'analog',  label: 'Analógico', ariaLabel: 'Modo relógio analógico', icon: ICON_ANALOG  },
        { view: 'runner',  label: 'Runner',    ariaLabel: 'Modo corrida dos anos',  icon: ICON_RUNNER  },
    ];

    ITEMS.forEach(({ view, label, ariaLabel, icon }) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mode-menu-item';
        btn.dataset.view = view;
        btn.setAttribute('role', 'menuitem');
        btn.setAttribute('aria-label', ariaLabel);
        btn.innerHTML = `
            <span class="mode-icon" aria-hidden="true">${icon}</span>
            <span class="mode-icon-label">${label}</span>
        `;

        btn.addEventListener('click', () => {
            if (typeof setView === 'function') setView(view);
            closeMenu();
        });

        menu.appendChild(btn);
    });

    // Insere no DOM (dentro do #flex-container, que é position: relative)
    container.appendChild(toggle);
    container.appendChild(menu);

    // ------------------------------------------------------------
    // Abrir / fechar
    // ------------------------------------------------------------

    function openMenu() {
        menu.classList.remove('hidden');
        toggle.setAttribute('aria-expanded', 'true');
    }

    function closeMenu() {
        menu.classList.add('hidden');
        toggle.setAttribute('aria-expanded', 'false');
    }

    function toggleMenu() {
        if (menu.classList.contains('hidden')) openMenu();
        else closeMenu();
    }

    toggle.addEventListener('click', toggleMenu);

    // Fecha ao clicar fora
    document.addEventListener('click', (e) => {
        if (menu.classList.contains('hidden')) return;
        if (toggle.contains(e.target) || menu.contains(e.target)) return;
        closeMenu();
    });

    // Fecha com Escape e devolve o foco ao botão
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !menu.classList.contains('hidden')) {
            closeMenu();
            toggle.focus();
        }
    });

    // ------------------------------------------------------------
    // Destaque do item ativo
    // ------------------------------------------------------------

    function updateActiveItem(view) {
        menu.querySelectorAll('.mode-menu-item').forEach((item) => {
            const active = item.dataset.view === view;
            item.classList.toggle('is-active', active);
            item.setAttribute('aria-current', active ? 'true' : 'false');
        });
    }

    // Sincroniza com o estado inicial
    if (typeof window.getCurrentView === 'function') {
        updateActiveItem(window.getCurrentView());
    }

    // Reage a trocas de modo (teclado, clique no relógio, etc.)
    document.addEventListener('viewchange', (e) => {
        if (e.detail && e.detail.view) updateActiveItem(e.detail.view);
    });
})();