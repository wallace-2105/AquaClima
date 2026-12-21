/* ==========================================================================
   UI.JS — Hidratação via CONFIG, loader, menu mobile, slider Antes/Depois,
           accordion FAQ, barra de progresso e botão flutuante WhatsApp
   ========================================================================== */

(function (global) {
  'use strict';

  const reducedMotionQuery = global.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReducedMotion = () => reducedMotionQuery.matches;

  /**
   * Preenche textos, links de WhatsApp, contadores, FAQ e ano com base em js/config.js
   */
  function hydrateFromConfig() {
    const cfg = global.CONFIG;
    if (!cfg) return;

    // Marca, slogan e textos principais
    document.querySelectorAll('[data-brand-name]').forEach((el) => {
      el.textContent = cfg.nomeMarca;
    });

    document.querySelectorAll('[data-city]').forEach((el) => {
      el.textContent = cfg.cidadeAtendimento;
    });

    const sloganEl = document.getElementById('hero-title');
    if (sloganEl && cfg.slogan) {
      sloganEl.textContent = cfg.slogan;
      if (cfg.palavraDestaqueHero) {
        sloganEl.dataset.highlight = cfg.palavraDestaqueHero;
      }
    }

    const subtitleEl = document.getElementById('hero-subtitle');
    if (subtitleEl && cfg.subtituloHero) {
      subtitleEl.textContent = cfg.subtituloHero;
    }

    const promiseEl = document.getElementById('hero-promise');
    if (promiseEl && cfg.mensagemCentral) {
      promiseEl.textContent = cfg.mensagemCentral;
    }

    // Número visível no footer
    const phoneDisplay = document.getElementById('footer-phone-text');
    if (phoneDisplay && typeof global.formatarWhatsApp === 'function') {
      phoneDisplay.textContent = global.formatarWhatsApp(cfg.whatsappNumero);
    }

    // Ano automático no footer
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    // Atualiza todos os links do WhatsApp com mensagem específica
    if (typeof global.gerarLinkWhatsApp === 'function') {
      document.querySelectorAll('a[data-wa]').forEach((anchor) => {
        const tipo = anchor.getAttribute('data-wa') || 'geral';
        anchor.href = global.gerarLinkWhatsApp(tipo);
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
      });
    }

    // Atualiza JSON-LD dinamicamente com dados de CONFIG
    const jsonLdEl = document.getElementById('seo-jsonld');
    if (jsonLdEl) {
      try {
        const schema = JSON.parse(jsonLdEl.textContent);
        schema.name = cfg.nomeMarca;
        schema.telephone = `+${String(cfg.whatsappNumero || '').replace(/\D/g, '')}`;
        schema.areaServed = cfg.cidadeAtendimento;
        jsonLdEl.textContent = JSON.stringify(schema, null, 2);
      } catch (_) {}
    }

    // Atualiza contadores com os valores de CONFIG.estatisticas
    if (Array.isArray(cfg.estatisticas)) {
      const statCards = document.querySelectorAll('.stat-card');
      statCards.forEach((card, index) => {
        const stat = cfg.estatisticas[index];
        if (!stat) return;
        const valEl = card.querySelector('[data-counter]');
        const labelEl = card.querySelector('.stat-label');
        if (valEl) {
          valEl.dataset.target = String(stat.valor);
          valEl.dataset.prefix = stat.prefixo || '';
          valEl.dataset.suffix = stat.sufixo || '';
          valEl.textContent = `${stat.prefixo || ''}0${stat.sufixo || ''}`;
        }
        if (labelEl) {
          labelEl.textContent = stat.label;
        }
      });
    }

    // Atualiza perguntas e respostas do FAQ a partir de CONFIG.faq
    if (Array.isArray(cfg.faq)) {
      const faqItems = document.querySelectorAll('.faq-item');
      faqItems.forEach((item, index) => {
        const entry = cfg.faq[index];
        if (!entry) return;
        const qText = item.querySelector('.faq-question-text');
        const aText = item.querySelector('.faq-answer-text');
        if (qText) qText.textContent = entry.pergunta;
        if (aText) aText.textContent = entry.resposta;
      });
    }
  }

  /**
   * 5.1 — Loader inicial apenas na primeira visita da sessão (~1,2s)
   */
  function initLoader() {
    const loader = document.getElementById('page-loader');
    if (!loader) return;

    const storageKey = 'aquaclima_loader_seen';
    let alreadySeen = false;
    try {
      alreadySeen = global.sessionStorage.getItem(storageKey) === '1';
    } catch (_) {
      alreadySeen = false;
    }

    if (prefersReducedMotion() || alreadySeen) {
      loader.classList.add('is-hidden');
      loader.setAttribute('aria-hidden', 'true');
      return;
    }

    loader.classList.add('is-playing');
    try {
      global.sessionStorage.setItem(storageKey, '1');
    } catch (_) {
      // Ignora erro caso sessionStorage esteja restrito
    }

    const hideLoader = () => {
      loader.classList.add('is-hidden');
      loader.setAttribute('aria-hidden', 'true');
    };

    setTimeout(hideLoader, 1200);
  }

  /**
   * 5.2 — Header fixo ao rolar e menu mobile em tela cheia
   */
  function initHeaderAndMobileMenu() {
    const header = document.getElementById('site-header');
    const hamburger = document.getElementById('hamburger-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = mobileMenu ? mobileMenu.querySelectorAll('a') : [];

    // Glass blur progressivo ao rolar
    const updateHeaderState = () => {
      if (!header) return;
      header.classList.toggle('is-scrolled', (global.scrollY || 0) > 24);
    };

    updateHeaderState();
    global.addEventListener('scroll', updateHeaderState, { passive: true });

    if (!hamburger || !mobileMenu) return;

    const setMenuOpen = (open) => {
      hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
      hamburger.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
      mobileMenu.classList.toggle('is-open', open);
      mobileMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
      document.body.style.overflow = open ? 'hidden' : '';
    };

    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    // Fecha ao clicar em qualquer link ou CTA do menu mobile
    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => {
        setMenuOpen(false);
      });
    });

    // Fecha com tecla Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        setMenuOpen(false);
        hamburger.focus();
      }
    });

    // Garante fechamento caso a tela cresça para desktop
    global.addEventListener(
      'resize',
      () => {
        if (global.innerWidth >= 960 && mobileMenu.classList.contains('is-open')) {
          setMenuOpen(false);
        }
      },
      { passive: true }
    );
  }

  /**
   * 5.6 — Slider comparativo Antes e Depois com pointer events e demo única
   */
  function initBeforeAfterSlider() {
    const slider = document.getElementById('ba-slider');
    if (!slider) return;

    let currentPos = 50;
    let isDragging = false;
    let userInteracted = false;
    let demoRan = false;
    let demoRaf = null;

    const setPosition = (percent) => {
      currentPos = Math.max(4, Math.min(96, percent));
      slider.style.setProperty('--pos', `${currentPos.toFixed(2)}%`);
      slider.setAttribute('aria-valuenow', String(Math.round(currentPos)));
    };

    const updateFromClientX = (clientX) => {
      const rect = slider.getBoundingClientRect();
      const pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
      setPosition(pct);
    };

    const cancelDemo = () => {
      userInteracted = true;
      if (demoRaf) {
        global.cancelAnimationFrame(demoRaf);
        demoRaf = null;
      }
    };

    slider.addEventListener('pointerdown', (e) => {
      cancelDemo();
      isDragging = true;
      slider.classList.add('is-dragging');
      if (slider.setPointerCapture) {
        try {
          slider.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
      updateFromClientX(e.clientX);
    });

    slider.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      updateFromClientX(e.clientX);
    });

    const stopDragging = () => {
      if (!isDragging) return;
      isDragging = false;
      slider.classList.remove('is-dragging');
    };

    slider.addEventListener('pointerup', stopDragging);
    slider.addEventListener('pointercancel', stopDragging);

    // Acessibilidade via teclado
    slider.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 10 : 4;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        cancelDemo();
        setPosition(currentPos - step);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        cancelDemo();
        setPosition(currentPos + step);
      } else if (e.key === 'Home') {
        e.preventDefault();
        cancelDemo();
        setPosition(5);
      } else if (e.key === 'End') {
        e.preventDefault();
        cancelDemo();
        setPosition(95);
      }
    });

    // Animação automática única de demonstração ao entrar na tela
    const runDemo = () => {
      if (demoRan || userInteracted || prefersReducedMotion()) return;
      demoRan = true;
      const startTime = performance.now();
      const duration = 2200;

      const step = (now) => {
        if (userInteracted) return;
        const t = Math.min(1, (now - startTime) / duration);
        // Movimento senoidal suave: 50% -> 24% -> 76% -> 50%
        const wave = Math.sin(t * Math.PI * 2);
        setPosition(50 - wave * 26);

        if (t < 1) {
          demoRaf = global.requestAnimationFrame(step);
        } else {
          setPosition(50);
          demoRaf = null;
        }
      };

      demoRaf = global.requestAnimationFrame(step);
    };

    if ('IntersectionObserver' in global) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setTimeout(runDemo, 350);
              observer.unobserve(slider);
            }
          });
        },
        { threshold: 0.45 }
      );
      observer.observe(slider);
    }
  }

  /**
   * 5.10 — Accordion FAQ (apenas um item aberto por vez)
   */
  function initFaqAccordion() {
    const items = Array.from(document.querySelectorAll('.faq-item'));
    if (!items.length) return;

    items.forEach((item) => {
      const trigger = item.querySelector('.faq-trigger');
      if (!trigger) return;

      trigger.addEventListener('click', () => {
        const willOpen = !item.classList.contains('is-open');

        // Fecha todos os itens antes de abrir o clicado
        items.forEach((other) => {
          const otherTrigger = other.querySelector('.faq-trigger');
          other.classList.remove('is-open');
          if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
        });

        if (willOpen) {
          item.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /**
   * 5.13 & 6.O — Barra de progresso de scroll + exibição do botão flutuante WhatsApp
   */
  function initScrollProgressAndFloat() {
    const progressBar = document.getElementById('scroll-progress-bar');
    const floatBtn = document.getElementById('whatsapp-float');
    let ticking = false;
    let timerTriggered = false;

    const update = () => {
      const docEl = document.documentElement;
      const scrollTop = global.scrollY || docEl.scrollTop || 0;
      const maxScroll = Math.max(1, docEl.scrollHeight - global.innerHeight);
      const ratio = Math.max(0, Math.min(1, scrollTop / maxScroll));

      if (progressBar) {
        progressBar.style.setProperty('--scroll-progress', ratio.toFixed(4));
        progressBar.style.setProperty('--scroll-active', scrollTop > 12 ? '1' : '0');
      }

      if (floatBtn && (timerTriggered || scrollTop > 180)) {
        floatBtn.classList.add('is-visible');
      }

      ticking = false;
    };

    // Aparece suavemente após ~1s mesmo sem rolagem
    setTimeout(() => {
      timerTriggered = true;
      if (floatBtn) floatBtn.classList.add('is-visible');
    }, 1000);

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

  /** Inicialização coordenada de toda a página */
  function bootstrap() {
    hydrateFromConfig();
    if (global.AquaEffects && typeof global.AquaEffects.initAll === 'function') {
      global.AquaEffects.initAll();
    }
    initLoader();
    initHeaderAndMobileMenu();
    initBeforeAfterSlider();
    initFaqAccordion();
    initScrollProgressAndFloat();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(typeof window !== 'undefined' ? window : globalThis);
