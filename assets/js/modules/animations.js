// Módulo de Animações com GSAP e ScrollTrigger
export function initAnimations() {
  // Acessibilidade: Verifica se a usuária prefere movimento reduzido
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    // Mantém todos os elementos com visualização limpa e estática
    return;
  }

  // Verifica se o GSAP e o ScrollTrigger estão carregados globalmente (via CDN)
  if (typeof gsap === 'undefined') {
    console.warn('[GSAP] Biblioteca indisponível. Executando em modo de compatibilidade estática.');
    return;
  }

  // Registra ScrollTrigger
  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  // --- ANIMAÇÃO DE CARREGAMENTO (HERO SECTION) ---
  if (document.querySelector('.hero-content')) {
    const heroTl = gsap.timeline({ 
      defaults: { ease: 'power3.out', duration: 1.2 },
      onComplete: () => {
        // Limpa os estilos inline gerados pelo GSAP para permitir hover CSS sem conflito
        gsap.set('.hero-content h1, .hero-content .subtitle, .hero-actions .btn, .hero-bg-image', { clearProps: 'all' });
      }
    });

    // Define estados iniciais para evitar FOUC (Flash of Unstyled Content)
    gsap.set('.hero-content h1, .hero-content .subtitle, .hero-actions .btn, .hero-bg-image', { opacity: 0 });
    
    heroTl.fromTo('.hero-content h1', 
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, delay: 0.2 }
    )
    .fromTo('.hero-content .subtitle', 
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0 },
      '-=0.9'
    )
    .fromTo('.hero-actions .btn', 
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, stagger: 0.15 },
      '-=0.9'
    )
    .fromTo('.hero-bg-image', 
      { opacity: 0, x: 80 },
      { opacity: 1, x: 0, duration: 1.5 },
      '-=1.2'
    );
  }

  // --- REVELAR ELEMENTOS AO ROLAR O MOUSE (ScrollTrigger) ---
  const revealElements = document.querySelectorAll('.gsap-reveal');
  
  revealElements.forEach(el => {
    // Evita reaplicar na Hero
    if (el.closest('.hero-section')) return;

    // Define estado inicial
    gsap.set(el, { opacity: 0, y: 40 });

    gsap.fromTo(el, 
      { opacity: 0, y: 40 },
      {
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none',
          once: true
        },
        opacity: 1,
        y: 0,
        duration: 1,
        ease: 'power2.out',
        clearProps: 'transform,opacity' // Restaura propriedades CSS originais
      }
    );
  });

  // --- ANIMAÇÃO DE GRUPOS DE CARDS (STAGGER) ---
  
  // Cards dos Pilares na Home
  if (document.querySelector('.pillar-grid')) {
    gsap.set('.pillar-card', { opacity: 0, y: 50 });

    gsap.fromTo('.pillar-card', 
      { opacity: 0, y: 50 },
      {
        scrollTrigger: {
          trigger: '.pillar-grid',
          start: 'top 80%',
          once: true
        },
        opacity: 1,
        y: 0,
        stagger: 0.15,
        duration: 0.8,
        ease: 'power2.out',
        clearProps: 'transform,opacity'
      }
    );
  }

  // Itens da Linha do Tempo
  if (document.querySelector('.timeline')) {
    const timelineItems = document.querySelectorAll('.timeline-item');
    timelineItems.forEach(item => {
      const content = item.querySelector('.timeline-content');
      const dot = item.querySelector('.timeline-dot');
      
      if (!content || !dot) return;

      gsap.set(dot, { scale: 0 });
      gsap.set(content, { opacity: 0, x: item.classList.contains('left') ? -50 : 50 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: item,
          start: 'top 85%',
          once: true
        }
      });

      tl.fromTo(dot, 
        { scale: 0 },
        { scale: 1, duration: 0.4, ease: 'back.out(2)', clearProps: 'transform' }
      )
      .fromTo(content, 
        { 
          opacity: 0, 
          x: item.classList.contains('left') ? -50 : 50 
        },
        {
          opacity: 1,
          x: 0,
          duration: 0.6,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }, 
        '-=0.2'
      );
    });
  }

  // Cards do Catálogo de Produtos
  if (document.querySelector('.catalog-grid')) {
    // Pequeno timeout para garantir que os cards foram injetados dinamicamente via JS antes de animar
    setTimeout(() => {
      const cards = document.querySelectorAll('.catalog-grid .product-card');
      if (cards.length > 0) {
        gsap.set(cards, { opacity: 0, y: 50 });

        gsap.fromTo(cards, 
          { opacity: 0, y: 50 },
          {
            scrollTrigger: {
              trigger: '.catalog-grid',
              start: 'top 85%',
              once: true
            },
            opacity: 1,
            y: 0,
            stagger: 0.15,
            duration: 0.8,
            ease: 'power2.out',
            clearProps: 'transform,opacity'
          }
        );
      }
    }, 150);
  }
}
