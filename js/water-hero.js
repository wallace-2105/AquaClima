/* ==========================================================================
   WATER-HERO.JS — Simulação de água 2D com equação de onda, iluminação e jato
   --------------------------------------------------------------------------
   Engine reutilizável em Canvas 2D puro (sem bibliotecas externas).
   - Grid de alturas com propagação e amortecimento
   - Iluminação calculada pela inclinação da superfície (dx, dy)
   - Impulsos por mouse, toque e gotas aleatórias
   - Partículas de respingo/jato ao clicar e arrastar no hero
   - Pausa automática fora da viewport (IntersectionObserver) e aba oculta
   - Desativação graciosa quando prefers-reduced-motion está ativo
   ========================================================================== */

(function (global) {
  'use strict';

  class WaterCanvasEngine {
    /**
     * @param {HTMLCanvasElement} canvas
     * @param {Object} options
     */
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: true });
      if (!this.ctx) return;

      this.options = Object.assign(
        {
          interactive: true,
          enableJetParticles: true,
          damping: 0.976,
          dropIntervalMs: 900,
          lowDensity: false
        },
        options
      );

      this.reducedMotionQuery = global.matchMedia('(prefers-reduced-motion: reduce)');
      this.isReducedMotion = this.reducedMotionQuery.matches;

      this.isVisible = true;
      this.isTabActive = !document.hidden;
      this.isPointerDown = false;
      this.lastPointer = { x: 0, y: 0, active: false };
      this.lastDropTime = 0;
      this.rafId = null;

      // Grid de simulação
      this.cols = 0;
      this.rows = 0;
      this.prev = null;
      this.curr = null;
      this.imageData = null;

      // Buffer offscreen para escalonamento suave sem serrilhado
      this.bufferCanvas = document.createElement('canvas');
      this.bufferCtx = this.bufferCanvas.getContext('2d');

      // Pool de partículas de jato de água
      this.particles = [];

      this._bindEvents();
      this.resize();
      this._observeLifecycle();

      if (!this.isReducedMotion) {
        // Onda inicial sutil para dar vida ao entrar
        this._seedInitialRipple();
        this.start();
      } else {
        this._renderStaticBackdrop();
      }
    }

    /** Calcula resolução ideal do grid de acordo com largura e modo mobile/desktop */
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const cssW = Math.max(240, Math.round(rect.width || global.innerWidth));
      const cssH = Math.max(200, Math.round(rect.height || global.innerHeight));
      const dpr = Math.min(global.devicePixelRatio || 1, 2);

      this.cssWidth = cssW;
      this.cssHeight = cssH;
      this.canvas.width = Math.round(cssW * dpr);
      this.canvas.height = Math.round(cssH * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isMobile = cssW < 768;
      let targetCols = isMobile ? 84 : 185;
      if (this.options.lowDensity) {
        targetCols = isMobile ? 64 : 110;
      }

      const aspect = cssH / cssW;
      this.cols = targetCols;
      this.rows = Math.max(48, Math.round(targetCols * aspect));

      const total = this.cols * this.rows;
      this.prev = new Float32Array(total);
      this.curr = new Float32Array(total);

      this.bufferCanvas.width = this.cols;
      this.bufferCanvas.height = this.rows;
      this.imageData = this.bufferCtx.createImageData(this.cols, this.rows);

      // Limites adaptativos de partículas por frame
      this.maxParticles = isMobile ? 36 : 85;

      if (this.isReducedMotion) {
        this._renderStaticBackdrop();
      }
    }

    /** Semente inicial de ondulação ao carregar */
    _seedInitialRipple() {
      if (!this.cols || !this.rows) return;
      this.disturbNormalized(0.5, 0.45, 5, 160);
      this.disturbNormalized(0.28, 0.62, 4, 110);
      this.disturbNormalized(0.72, 0.35, 4, 110);
    }

    /** Renderiza um gradiente estático elegante quando prefers-reduced-motion está ativo */
    _renderStaticBackdrop() {
      const grad = this.ctx.createRadialGradient(
        this.cssWidth * 0.5,
        this.cssHeight * 0.38,
        20,
        this.cssWidth * 0.5,
        this.cssHeight * 0.45,
        Math.max(this.cssWidth, this.cssHeight) * 0.75
      );
      grad.addColorStop(0, 'rgba(0, 194, 255, 0.16)');
      grad.addColorStop(0.5, 'rgba(11, 59, 102, 0.35)');
      grad.addColorStop(1, 'rgba(5, 8, 15, 0.92)');
      this.ctx.clearRect(0, 0, this.cssWidth, this.cssHeight);
      this.ctx.fillStyle = grad;
      this.ctx.fillRect(0, 0, this.cssWidth, this.cssHeight);
    }

    /** Injeta impulso usando coordenadas normalizadas [0..1] */
    disturbNormalized(nx, ny, radius = 4, strength = 140) {
      if (this.isReducedMotion || !this.curr) return;
      const cx = Math.floor(nx * this.cols);
      const cy = Math.floor(ny * this.rows);
      const r2 = radius * radius;

      const minY = Math.max(1, cy - radius);
      const maxY = Math.min(this.rows - 2, cy + radius);
      const minX = Math.max(1, cx - radius);
      const maxX = Math.min(this.cols - 2, cx + radius);

      for (let y = minY; y <= maxY; y++) {
        const dy = y - cy;
        for (let x = minX; x <= maxX; x++) {
          const dx = x - cx;
          const dist2 = dx * dx + dy * dy;
          if (dist2 <= r2) {
            const falloff = 1 - Math.sqrt(dist2) / (radius + 0.5);
            const idx = y * this.cols + x;
            this.curr[idx] = Math.min(280, this.curr[idx] + strength * falloff);
          }
        }
      }
    }

    /** Cria partículas de jato de água e respingo */
    spawnJetParticles(clientX, clientY, vxBase = 0, vyBase = -2.5, count = 7) {
      if (!this.options.enableJetParticles || this.isReducedMotion) return;
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      const allowed = Math.min(count, this.maxParticles - this.particles.length);
      for (let i = 0; i < allowed; i++) {
        const spreadAngle = (Math.random() - 0.5) * 1.45;
        const speed = 1.6 + Math.random() * 4.2;
        this.particles.push({
          x,
          y,
          vx: vxBase * 0.32 + Math.cos(spreadAngle - Math.PI / 2) * speed + (Math.random() - 0.5) * 2.4,
          vy: vyBase * 0.32 + Math.sin(spreadAngle - Math.PI / 2) * speed - Math.random() * 1.8,
          radius: 1.6 + Math.random() * 2.6,
          alpha: 0.92,
          decay: 0.018 + Math.random() * 0.016,
          cyan: Math.random() > 0.45
        });
      }
    }

    /** Passo físico da equação de onda + cálculo de inclinação/iluminação */
    _stepWave() {
      const cols = this.cols;
      const rows = this.rows;
      const prev = this.prev;
      const curr = this.curr;
      const damping = this.options.damping;
      const data = this.imageData.data;

      // Atualiza células internas do grid
      for (let y = 1; y < rows - 1; y++) {
        const rowOffset = y * cols;
        for (let x = 1; x < cols - 1; x++) {
          const i = rowOffset + x;
          let next = (curr[i - 1] + curr[i + 1] + curr[i - cols] + curr[i + cols]) * 0.5 - prev[i];
          next *= damping;
          if (next > 255) next = 255;
          else if (next < -255) next = -255;
          prev[i] = next;
        }
      }

      // Swap dos buffers (prev passa a ser o estado atual)
      this.prev = curr;
      this.curr = prev;
      const wave = this.curr;

      // Renderiza cada célula com gradiente azul-profundo + luz por inclinação da onda
      for (let y = 0; y < rows; y++) {
        const ny = y / rows;
        const rowOffset = y * cols;

        for (let x = 0; x < cols; x++) {
          const i = rowOffset + x;
          const nx = x / cols;

          // Inclinação da superfície (normal aproximada)
          let dx = 0;
          let dy = 0;
          if (x > 0 && x < cols - 1 && y > 0 && y < rows - 1) {
            dx = wave[i - 1] - wave[i + 1];
            dy = wave[i - cols] - wave[i + cols];
          }

          const slope = dx * 0.52 + dy * 0.78;
          const heightGlow = Math.max(0, wave[i] * 0.28);

          // Iluminação ambiente centrada no hero
          const centerDist = Math.hypot(nx - 0.5, ny - 0.42);
          const radialBoost = Math.max(0, 1 - centerDist * 1.45);

          // Base azul-noite (#05080F) para azul profundo (#0B3B66)
          let r = 5 + radialBoost * 7;
          let g = 11 + radialBoost * 38;
          let b = 22 + radialBoost * 76;

          if (slope > 0) {
            // Crista iluminada com reflexo aqua/cyan
            const spec = Math.min(1, slope / 85);
            r += spec * 85 + heightGlow * 0.35;
            g += spec * 205 + heightGlow * 0.9;
            b += spec * 245 + heightGlow * 1.1;
          } else if (slope < 0) {
            // Vale levemente escurecido para profundidade 3D
            const shade = Math.max(-1, slope / 95);
            r += shade * 4;
            g += shade * 9;
            b += shade * 18;
          }

          const p = i * 4;
          data[p] = r < 0 ? 0 : r > 255 ? 255 : r;
          data[p + 1] = g < 0 ? 0 : g > 255 ? 255 : g;
          data[p + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
          data[p + 3] = 240;
        }
      }

      this.bufferCtx.putImageData(this.imageData, 0, 0);
      this.ctx.clearRect(0, 0, this.cssWidth, this.cssHeight);
      this.ctx.imageSmoothingEnabled = true;
      this.ctx.drawImage(this.bufferCanvas, 0, 0, this.cssWidth, this.cssHeight);
    }

    /** Atualiza e desenha partículas de jato de água */
    _stepParticles() {
      if (!this.particles.length) return;
      const ctx = this.ctx;

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.vy += 0.24; // gravidade
        pt.vx *= 0.985;
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.alpha -= pt.decay;

        if (pt.alpha <= 0 || pt.y > this.cssHeight + 12) {
          this.particles.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
        ctx.fillStyle = pt.cyan
          ? `rgba(94, 234, 212, ${pt.alpha.toFixed(3)})`
          : `rgba(0, 194, 255, ${pt.alpha.toFixed(3)})`;
        ctx.fill();
      }
    }

    /** Loop principal de animação */
    _loop(timestamp) {
      if (!this.isVisible || !this.isTabActive || this.isReducedMotion) {
        this.rafId = null;
        return;
      }

      if (timestamp - this.lastDropTime > this.options.dropIntervalMs) {
        this.lastDropTime = timestamp;
        const rx = 0.12 + Math.random() * 0.76;
        const ry = 0.15 + Math.random() * 0.7;
        this.disturbNormalized(rx, ry, 3, 95 + Math.random() * 55);
      }

      this._stepWave();
      this._stepParticles();

      this.rafId = global.requestAnimationFrame((ts) => this._loop(ts));
    }

    start() {
      if (this.rafId !== null || this.isReducedMotion || !this.isVisible || !this.isTabActive) return;
      this.rafId = global.requestAnimationFrame((ts) => this._loop(ts));
    }

    stop() {
      if (this.rafId !== null) {
        global.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    /** Registra interações de mouse, clique e toque na área do canvas */
    _bindEvents() {
      let resizeTimer = null;
      global.addEventListener(
        'resize',
        () => {
          clearTimeout(resizeTimer);
          resizeTimer = setTimeout(() => this.resize(), 160);
        },
        { passive: true }
      );

      this.reducedMotionQuery.addEventListener('change', (e) => {
        this.isReducedMotion = e.matches;
        if (this.isReducedMotion) {
          this.stop();
          this.particles = [];
          this._renderStaticBackdrop();
        } else {
          this._seedInitialRipple();
          this.start();
        }
      });

      if (!this.options.interactive) return;

      const host = this.canvas.closest('.hero') || this.canvas;

      const getNormalized = (clientX, clientY) => {
        const rect = this.canvas.getBoundingClientRect();
        return {
          nx: (clientX - rect.left) / Math.max(1, rect.width),
          ny: (clientY - rect.top) / Math.max(1, rect.height)
        };
      };

      host.addEventListener(
        'pointerdown',
        (e) => {
          if (e.target.closest('a, button')) return;
          this.isPointerDown = true;
          const { nx, ny } = getNormalized(e.clientX, e.clientY);
          this.disturbNormalized(nx, ny, 5, 210);
          this.spawnJetParticles(e.clientX, e.clientY, 0, -4.5, 9);
          this.lastPointer = { x: e.clientX, y: e.clientY, active: true };
        },
        { passive: true }
      );

      host.addEventListener(
        'pointermove',
        (e) => {
          const { nx, ny } = getNormalized(e.clientX, e.clientY);
          if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return;

          const vx = this.lastPointer.active ? e.clientX - this.lastPointer.x : 0;
          const vy = this.lastPointer.active ? e.clientY - this.lastPointer.y : 0;

          this.disturbNormalized(nx, ny, 3, this.isPointerDown ? 135 : 70);

          if (this.isPointerDown && (Math.abs(vx) > 2 || Math.abs(vy) > 2)) {
            this.spawnJetParticles(e.clientX, e.clientY, vx, vy, 4);
          }

          this.lastPointer = { x: e.clientX, y: e.clientY, active: true };
        },
        { passive: true }
      );

      global.addEventListener(
        'pointerup',
        () => {
          this.isPointerDown = false;
        },
        { passive: true }
      );

      host.addEventListener(
        'touchstart',
        (e) => {
          if (e.target.closest('a, button') || !e.touches.length) return;
          const touch = e.touches[0];
          const { nx, ny } = getNormalized(touch.clientX, touch.clientY);
          this.disturbNormalized(nx, ny, 5, 195);
          this.spawnJetParticles(touch.clientX, touch.clientY, 0, -4, 7);
        },
        { passive: true }
      );

      host.addEventListener(
        'touchmove',
        (e) => {
          if (!e.touches.length) return;
          const touch = e.touches[0];
          const { nx, ny } = getNormalized(touch.clientX, touch.clientY);
          this.disturbNormalized(nx, ny, 3, 95);
        },
        { passive: true }
      );
    }

    /** Pausa quando fora da tela ou quando a aba perde foco */
    _observeLifecycle() {
      if ('IntersectionObserver' in global) {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              this.isVisible = entry.isIntersecting;
              if (this.isVisible) this.start();
              else this.stop();
            });
          },
          { threshold: 0.05 }
        );
        observer.observe(this.canvas);
      }

      document.addEventListener('visibilitychange', () => {
        this.isTabActive = !document.hidden;
        if (this.isTabActive) this.start();
        else this.stop();
      });
    }
  }

  // Inicializa automaticamente os canvases da página após carregamento do DOM
  function initWaterCanvases() {
    const heroCanvas = document.getElementById('hero-water-canvas');
    if (heroCanvas) {
      global.__aquaHeroWater = new WaterCanvasEngine(heroCanvas, {
        interactive: true,
        enableJetParticles: true,
        damping: 0.977,
        dropIntervalMs: 850,
        lowDensity: false
      });
    }

    const ctaCanvas = document.getElementById('cta-water-canvas');
    if (ctaCanvas) {
      global.__aquaCtaWater = new WaterCanvasEngine(ctaCanvas, {
        interactive: false,
        enableJetParticles: false,
        damping: 0.982,
        dropIntervalMs: 1200,
        lowDensity: true
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWaterCanvases);
  } else {
    initWaterCanvases();
  }

  global.WaterCanvasEngine = WaterCanvasEngine;
})(typeof window !== 'undefined' ? window : globalThis);
