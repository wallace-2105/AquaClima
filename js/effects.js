/* ==========================================================================
   EFFECTS.JS — Cursor, ripple, spotlight, tilt 3D, magnetic, reveal,
                split de texto, parallax, contadores, marquee, bolhas e processo
   ========================================================================== */

(function (global) {
  'use strict';

  const reducedMotionQuery = global.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery = global.matchMedia('(hover: hover) and (pointer: fine)');

  const prefersReducedMotion = () => reducedMotionQuery.matches;
  const isFinePointer = () => finePointerQuery.matches;

  /**
   * 6.C — Cursor personalizado com lerp (apenas desktop com pointer: fine)
   */
  function initCustomCursor() {
    if (!isFinePointer() || prefersReducedMotion()) return;

    const cursor = document.getElementById('custom-cursor');
    const dot = cursor ? cursor.querySelector('.custom-cursor__dot') : null;
    const ring = cursor ? cursor.querySelector('.custom-cursor__ring') : null;
    if (!cursor || !dot || !ring) return;

    document.documentElement.classList.add('has-custom-cursor');

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let isActive = false;

    const interactiveSelector = 'a, button, .service-card, .faq-trigger, .ba-slider, [role="slider"]';

    document.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        targetX = e.clientX;
        targetY = e.clientY;
        if (!isActive) {
          isActive = true;
          ringX = targetX;
          ringY = targetY;
          cursor.classList.remove('is-hidden');
        }
        dot.style.transform = `translate3d(${targetX - 5}px, ${targetY - 5}px, 0)`;

        const hovered = e.target.closest(interactiveSelector);
        cursor.classList.toggle('is-hovering', Boolean(hovered));
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      cursor.classList.add('is-hidden');
    });

    document.addEventListener('mouseenter', () => {
      if (isActive) cursor.classList.remove('is-hidden');
    });

    function animateRing() {
      if (!prefersReducedMotion()) {
        ringX += (targetX - ringX) * 0.16;
        ringY += (targetY - ringY) * 0.16;
        const sizeOffset = cursor.classList.contains('is-hovering') ? 27 : 17;
        ring.style.transform = `translate3d(${ringX - sizeOffset}px, ${ringY - sizeOffset}px, 0)`;
      }
      global.requestAnimationFrame(animateRing);
    }

    global.requestAnimationFrame(animateRing);
  }

  /**
   * 6.E — Efeito ripple circular ao clicar em botões e cards clicáveis
   */
  function initRipple() {
    document.addEventListener('pointerdown', (e) => {
      const target = e.target.closest('.btn, .js-ripple, .faq-trigger');
      if (!target || prefersReducedMotion()) return;

      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.9;
      const x = (e.clientX ? e.clientX - rect.left : rect.width / 2) - size / 2;
      const y = (e.clientY ? e.clientY - rect.top : rect.height / 2) - size / 2;

      const ripple = document.createElement('span');
      ripple.className = 'ripple-effect';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;

      target.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
      setTimeout(() => ripple.remove(), 750);
    });
  }

  /**
   * 6.F — Spotlight radial nos cards (--x e --y)
   */
  function initSpotlight() {
    const cards = document.querySelectorAll('.js-spotlight');
    cards.forEach((card) => {
      card.addEventListener(
        'pointermove',
        (e) => {
          const rect = card.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
          const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
          card.style.setProperty('--x', `${x.toFixed(1)}%`);
          card.style.setProperty('--y', `${y.toFixed(1)}%`);
        },
        { passive: true }
      );

      // Spotlight sutil por toque em dispositivos móveis
      card.addEventListener(
        'touchstart',
        (e) => {
          if (!e.touches.length) return;
          const rect = card.getBoundingClientRect();
          const touch = e.touches[0];
          const x = ((touch.clientX - rect.left) / Math.max(1, rect.width)) * 100;
          const y = ((touch.clientY - rect.top) / Math.max(1, rect.height)) * 100;
          card.style.setProperty('--x', `${x.toFixed(1)}%`);
          card.style.setProperty('--y', `${y.toFixed(1)}%`);
          card.classList.add('is-spot-active');
          setTimeout(() => card.classList.remove('is-spot-active'), 650);
        },
        { passive: true }
      );
    });
  }

  /**
   * 6.G — Tilt 3D suave até 8 graus (somente desktop pointer: fine)
   */
  function initTilt() {
    if (!isFinePointer() || prefersReducedMotion()) return;

    const tiltCards = document.querySelectorAll('.js-tilt');
    const maxDeg = 8;

    tiltCards.forEach((card) => {
      card.addEventListener(
        'pointermove',
        (e) => {
          if (e.pointerType !== 'mouse') return;
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
          const py = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
          const rotY = px * maxDeg * 2;
          const rotX = -py * maxDeg * 2;

          card.style.transition = 'transform 0.12s ease-out';
          card.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(4px)`;
        },
        { passive: true }
      );

      card.addEventListener('pointerleave', () => {
        card.style.transition = 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0)';
      });
    });
  }

  /**
   * 6.H — Botões magnéticos que atraem levemente ao cursor (somente desktop)
   */
  function initMagnetic() {
    if (!isFinePointer() || prefersReducedMotion()) return;

    const items = document.querySelectorAll('.js-magnetic');
    items.forEach((el) => {
      el.addEventListener(
        'pointermove',
        (e) => {
          if (e.pointerType !== 'mouse') return;
          const rect = el.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.26;
          el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        },
        { passive: true }
      );

      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });
  }

  /**
   * 6.J — Split de texto acessível por palavra e caractere com delay escalonado
   */
  function initSplitText() {
    const targets = document.querySelectorAll('.js-split-text');
    targets.forEach((el) => {
      const fullText = el.textContent.trim().replace(/\s+/g, ' ');
      el.setAttribute('aria-label', fullText);

      if (prefersReducedMotion()) {
        el.classList.add('is-split-ready');
        return;
      }

      const highlightWord = el.dataset.highlight || '';
      const words = fullText.split(' ');
      let charCounter = 0;

      const fragment = document.createDocumentFragment();
      words.forEach((word, wIdx) => {
        const isHighlighted = highlightWord && word.toLowerCase().includes(highlightWord.toLowerCase());
        const wordWrap = document.createElement('span');
        wordWrap.className = isHighlighted
          ? 'split-word gradient-text gradient-text--animated'
          : 'split-word';
        wordWrap.setAttribute('aria-hidden', 'true');

        for (const ch of word) {
          const charSpan = document.createElement('span');
          charSpan.className = 'split-char';
          charSpan.style.setProperty('--char-index', String(charCounter++));
          charSpan.textContent = ch;
          wordWrap.appendChild(charSpan);
        }

        fragment.appendChild(wordWrap);
        if (wIdx < words.length - 1) {
          fragment.appendChild(document.createTextNode(' '));
        }
      });

      el.textContent = '';
      el.appendChild(fragment);

      // Dispara revelação no próximo frame para permitir transição suave
      global.requestAnimationFrame(() => {
        global.requestAnimationFrame(() => {
          el.classList.add('is-split-ready');
        });
      });
    });
  }

  /**
   * 6.I — Revelação ao rolar com IntersectionObserver e stagger por grupo
   */
  function initReveal() {
    // Aplica delays em cascata dentro de grupos marcados
    document.querySelectorAll('[data-stagger]').forEach((group) => {
      const stepMs = Number(group.dataset.stagger) || 70;
      const children = group.querySelectorAll('[data-reveal]');
      children.forEach((child, idx) => {
        child.style.setProperty('--reveal-delay', `${idx * stepMs}ms`);
      });
    });

    const items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;

    if (prefersReducedMotion() || !('IntersectionObserver' in global)) {
      items.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  /**
   * 6.L — Parallax leve via transform para blobs de aurora
   */
  function initParallax() {
    const layers = document.querySelectorAll('[data-parallax]');
    if (!layers.length || prefersReducedMotion()) return;

    let ticking = false;
    function update() {
      const scrollY = global.scrollY || global.pageYOffset || 0;
      layers.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax) || 0.08;
        const offset = Math.round(scrollY * speed * 10) / 10;
        el.style.transform = `translate3d(0, ${-offset}px, 0)`;
      });
      ticking = false;
    }

    global.addEventListener(
      'scroll',
      () => {
        if (!ticking && !prefersReducedMotion()) {
          ticking = true;
          global.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
  }

  /**
   * 6.P — Contadores animados com easing suave
   */
  function initCounters() {
    const counters = document.querySelectorAll('[data-counter]');
    if (!counters.length) return;

    const formatNumber = (num) => num.toLocaleString('pt-BR');

    const animateCounter = (el) => {
      const target = Number(el.dataset.target) || 0;
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';

      if (prefersReducedMotion()) {
        el.textContent = `${prefix}${formatNumber(target)}${suffix}`;
        return;
      }

      const duration = 1500;
      const startTime = performance.now();

      function tick(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        // easeOutCubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(target * eased);
        el.textContent = `${prefix}${formatNumber(current)}${suffix}`;

        if (progress < 1) {
          global.requestAnimationFrame(tick);
        }
      }

      global.requestAnimationFrame(tick);
    };

    if (!('IntersectionObserver' in global)) {
      counters.forEach(animateCounter);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );

    counters.forEach((el) => observer.observe(el));
  }

  /**
   * 6.Q & 6.U — Duplica trilhos do marquee (sem corte) e cria bolhas no CTA final
   */
  function initMarqueeAndBubbles() {
    document.querySelectorAll('.marquee-track').forEach((track) => {
      const firstGroup = track.querySelector('.marquee-group');
      if (!firstGroup || track.children.length > 1) return;
      const clone = firstGroup.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });

    const bubblesContainer = document.getElementById('cta-bubbles');
    if (!bubblesContainer || prefersReducedMotion()) return;

    const isMobile = global.innerWidth < 768;
    const count = isMobile ? 8 : 16;

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const bubble = document.createElement('span');
      bubble.className = 'cta-bubble';
      const size = Math.round(10 + Math.random() * 24);
      bubble.style.width = `${size}px`;
      bubble.style.height = `${size}px`;
      bubble.style.left = `${(4 + Math.random() * 92).toFixed(1)}%`;
      bubble.style.setProperty('--dur', `${(5.5 + Math.random() * 5).toFixed(2)}s`);
      bubble.style.setProperty('--delay', `${(-Math.random() * 6).toFixed(2)}s`);
      bubble.style.setProperty('--sway', `${Math.round((Math.random() - 0.5) * 34)}px`);
      fragment.appendChild(bubble);
    }
    bubblesContainer.appendChild(fragment);
  }

  /**
   * 6.T — Linha de processo preenchida conforme o scroll (desktop vertical e mobile horizontal)
   */
  function initProcessScrollFill() {
    const section = document.getElementById('processo');
    if (!section) return;

    const steps = Array.from(section.querySelectorAll('.process-step'));
    const mobileNodes = Array.from(section.querySelectorAll('.process-node-pill'));
    let ticking = false;

    const update = () => {
      const rect = section.getBoundingClientRect();
      const vh = global.innerHeight || 800;

      // Calcula progresso de 0 a 1 conforme a seção atravessa a zona de leitura
      const start = vh * 0.72;
      const total = Math.max(1, rect.height - vh * 0.25);
      const passed = start - rect.top;
      const progress = Math.max(0, Math.min(1, passed / total));

      section.style.setProperty('--process-progress', progress.toFixed(4));

      steps.forEach((step, idx) => {
        const threshold = idx / Math.max(1, steps.length - 0.65);
        const lit = progress >= threshold * 0.85 || progress >= 0.96;
        step.classList.toggle('is-lit', lit);
        if (mobileNodes[idx]) {
          mobileNodes[idx].classList.toggle('is-active', lit);
        }
      });

      ticking = false;
    };

    update();
    global.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          global.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
  }

  function initAll() {
    initCustomCursor();
    initRipple();
    initSpotlight();
    initTilt();
    initMagnetic();
    initSplitText();
    initReveal();
    initParallax();
    initCounters();
    initMarqueeAndBubbles();
    initProcessScrollFill();
  }

  global.AquaEffects = { initAll };
})(typeof window !== 'undefined' ? window : globalThis);
