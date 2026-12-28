// ============================================================
// Motor de Fogos de Artifício — Canvas 2D (implementação própria)
// ============================================================
// Baseado em técnicas consagradas de fogos de artifício (foguetes com
// rastro, explosão radial, partículas com gravidade/atrito, blending
// aditivo). Sem dependências externas, sem som.
//
// Uso:
//   const fw = new FireworksEngine(container, { /* opções */ });
//   fw.start();   // começa o loop
//   fw.stop();    // para e limpa
//   fw.destroy(); // remove o canvas e listeners
// ============================================================

(function () {
    'use strict';

    // Paletas de cores (matiz variado, brilho alto)
    const DEFAULT_PALETTES = [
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

    class FireworksEngine {
        constructor(container, options) {
            if (!container) {
                throw new Error('FireworksEngine: container é obrigatório');
            }

            this.container = container;

            // Opções com valores razoáveis como default
            this.options = Object.assign(
                {
                    palette: DEFAULT_PALETTES,

                    // Partículas
                    particleCount: 80,           // por explosão
                    particleSize: 2.2,           // raio base
                    particleSpeed: 6,            // velocidade base da explosão
                    particleFriction: 0.96,      // atrito (0-1, mais perto de 1 = menos atrito)
                    particleGravity: 0.06,       // gravidade aplicada por frame
                    particleFade: 0.016,         // fade por frame (0-1)

                    // Foguete
                    // ⬅️ MUDOU: rocketSpeed removido — agora é calculado
                    //            dinamicamente a partir do alvo (ver _launchRocket).
                    rocketSpeedJitter: 0.12,     // variação de ±12% na velocidade inicial
                    rocketTrailLength: 10,       // pontos no rastro
                    rocketGravity: 0.14,         // gravidade do foguete

                    // Disparo
                    launchInterval: 650,         // ms entre disparos
                    launchJitter: 0.4,           // variação aleatória (0-1)

                    // Render
                    trailFade: 0.15,             // fade do canvas por frame
                    maxDpr: 2,                   // limita devicePixelRatio (performance)
                },
                options || {}
            );

            this._initCanvas();
            this._initState();
            this._bindEvents();
        }

        // ------------------------------------------------------------
        // Inicialização
        // ------------------------------------------------------------

        _initCanvas() {
            this.canvas = document.createElement('canvas');
            this.canvas.className = 'fireworks-canvas';
            this.canvas.style.cssText =
                'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
            this.container.appendChild(this.canvas);
            this.ctx = this.canvas.getContext('2d');
        }

        _initState() {
            this.rockets = [];
            this.particles = [];
            this.running = false;
            this._rafId = null;
            this._launchTimer = null;
            this._onResize = () => this._resize();
            this._resize();
        }

        _bindEvents() {
            window.addEventListener('resize', this._onResize);
        }

        // ------------------------------------------------------------
        // Dimensionamento
        // ------------------------------------------------------------

        _resize() {
            const rect = this.container.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, this.options.maxDpr);

            this.width = rect.width;
            this.height = rect.height;

            // Evita divisão por zero em containers ainda não medidos
            if (this.width === 0 || this.height === 0) return;

            this.canvas.width = Math.floor(this.width * dpr);
            this.canvas.height = Math.floor(this.height * dpr);
            this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        // ------------------------------------------------------------
        // Controle público
        // ------------------------------------------------------------

        start() {
            if (this.running) return;
            this.running = true;
            this._loop();
            this._scheduleNextLaunch();
        }

        stop() {
            if (!this.running) return;
            this.running = false;

            if (this._rafId) {
                cancelAnimationFrame(this._rafId);
                this._rafId = null;
            }
            if (this._launchTimer) {
                clearTimeout(this._launchTimer);
                this._launchTimer = null;
            }

            // Limpa o estado e a tela
            this.rockets = [];
            this.particles = [];
            this.ctx.clearRect(0, 0, this.width, this.height);
        }

        destroy() {
            this.stop();
            window.removeEventListener('resize', this._onResize);
            if (this.canvas.parentNode) {
                this.canvas.parentNode.removeChild(this.canvas);
            }
        }

        // ------------------------------------------------------------
        // Disparo de foguetes
        // ------------------------------------------------------------

        _scheduleNextLaunch() {
            if (!this.running) return;

            const jitter = this.options.launchJitter;
            const delay = this.options.launchInterval * (1 - jitter + Math.random() * jitter * 2);

            this._launchTimer = setTimeout(() => {
                this._launchRocket();
                this._scheduleNextLaunch();
            }, delay);
        }

        _launchRocket() {
            const x = this.width * (0.15 + Math.random() * 0.7);

            // ⬅️ MUDOU: alvo mais alto — 6% a 26% do topo
            //           (antes: 12% a 47% do topo).
            //           Assim o fogo sobe bem mais antes de explodir.
            const targetY = this.height * (0.06 + Math.random() * 0.20);

            const palette = this.options.palette[Math.floor(Math.random() * this.options.palette.length)];
            const startY = this.height + 8;

            // ⬅️ MUDOU: velocidade inicial calculada pela cinemática.
            //   Para o foguete atingir targetY no ponto mais alto (v = 0):
            //     v² = v₀² − 2g·Δy  →  v₀ = √(2g·Δy)
            //   Assim o foguete chega exatamente na altura-alvo, seja qual
            //   for o tamanho do viewport (desktop, mobile, paisagem...).
            const distance = startY - targetY;
            const gravity = this.options.rocketGravity;
            const jitterAmt = this.options.rocketSpeedJitter;          // ex.: 0.12
            const speedJitter = 1 - jitterAmt + Math.random() * jitterAmt * 2; // 0.88 a 1.12
            const speed = Math.sqrt(2 * gravity * distance) * speedJitter;

            this.rockets.push({
                x,
                y: startY,
                vx: (Math.random() - 0.5) * 0.6,
                vy: -speed,
                targetY,
                color: palette[Math.floor(Math.random() * palette.length)],
                palette,
                trail: [],
                trailLength: this.options.rocketTrailLength,
            });
        }

        // ------------------------------------------------------------
        // Explosão
        // ------------------------------------------------------------

        _explode(rocket) {
            const count = Math.floor(this.options.particleCount * (0.75 + Math.random() * 0.5));
            const palette = rocket.palette;
            const speed = this.options.particleSpeed;
            const baseAngle = Math.random() * Math.PI * 2;

            for (let i = 0; i < count; i++) {
                // Distribuição radial + leve jitter
                const angle = baseAngle + (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
                const vel = speed * (0.35 + Math.random() * 1.0);
                const isSparkle = Math.random() < 0.12;

                this.particles.push({
                    x: rocket.x,
                    y: rocket.y,
                    vx: Math.cos(angle) * vel,
                    vy: Math.sin(angle) * vel,
                    color: isSparkle
                        ? '#ffffff'
                        : palette[Math.floor(Math.random() * palette.length)],
                    alpha: 1,
                    size:
                        this.options.particleSize *
                        (0.5 + Math.random() * 0.9) *
                        (isSparkle ? 1.3 : 1),
                });
            }
        }

        // ------------------------------------------------------------
        // Loop principal (requestAnimationFrame)
        // ------------------------------------------------------------

        _loop() {
            if (!this.running) return;

            const ctx = this.ctx;

            // 1) Fade dos pixels existentes → cria o "rastro" dos fogos
            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillStyle = `rgba(0,0,0,${this.options.trailFade})`;
            ctx.fillRect(0, 0, this.width, this.height);

            // 2) Fogos e partículas usam blending aditivo (brilho)
            ctx.globalCompositeOperation = 'lighter';

            this._updateRockets();
            this._updateParticles();

            ctx.globalAlpha = 1;

            this._rafId = requestAnimationFrame(() => this._loop());
        }

        _updateRockets() {
            const ctx = this.ctx;
            const gravity = this.options.rocketGravity;

            for (let i = this.rockets.length - 1; i >= 0; i--) {
                const r = this.rockets[i];

                // Registra o rastro
                r.trail.push({ x: r.x, y: r.y });
                if (r.trail.length > r.trailLength) r.trail.shift();

                // Física
                r.x += r.vx;
                r.y += r.vy;
                r.vy += gravity;

                // Desenha o rastro (mais transparente na ponta mais antiga)
                for (let j = 0; j < r.trail.length; j++) {
                    const t = r.trail[j];
                    const progress = j / r.trail.length;
                    ctx.globalAlpha = progress * 0.85;
                    ctx.fillStyle = r.color;
                    ctx.beginPath();
                    ctx.arc(t.x, t.y, 1.2 + progress * 1.2, 0, Math.PI * 2);
                    ctx.fill();
                }

                // Cabeça do foguete
                ctx.globalAlpha = 1;
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
                ctx.fill();

                // Explode ao atingir o alvo ou começar a cair
                if (r.y <= r.targetY || r.vy >= 0) {
                    this._explode(r);
                    this.rockets.splice(i, 1);
                }
            }

            ctx.globalAlpha = 1;
        }

        _updateParticles() {
            const ctx = this.ctx;
            const friction = this.options.particleFriction;
            const gravity = this.options.particleGravity;
            const fade = this.options.particleFade;

            for (let i = this.particles.length - 1; i >= 0; i--) {
                const p = this.particles[i];

                // Física
                p.vx *= friction;
                p.vy *= friction;
                p.vy += gravity;
                p.x += p.vx;
                p.y += p.vy;
                p.alpha -= fade;

                // Remove partículas mortas ou fora da tela
                if (p.alpha <= 0 || p.y > this.height + 40) {
                    this.particles.splice(i, 1);
                    continue;
                }

                ctx.globalAlpha = Math.max(0, p.alpha);
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.globalAlpha = 1;
        }
    }

    // Expõe globalmente para o Script.js
    window.FireworksEngine = FireworksEngine;
})();