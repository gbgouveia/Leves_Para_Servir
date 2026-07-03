// Script Principal de Entrada - Leves para Servir
import { initDailyVerse } from './modules/verses.js';
import { initCheckIn } from './modules/checkin.js';
import { initCatalog } from './modules/catalog.js';
import { 
  initResponsiveMenu, 
  initFaqAccordion, 
  initThemeToggle, 
  initContactForm 
} from './modules/ui.js';
import { initAnimations } from './modules/animations.js';

document.addEventListener('DOMContentLoaded', () => {
  // Inicialização dos Módulos Funcionais
  initThemeToggle();
  initResponsiveMenu();
  initDailyVerse();
  initCheckIn();
  initCatalog();
  initFaqAccordion();
  initContactForm();
  
  // Highlight do Link Ativo no Menu de Navegação
  highlightActiveLink();

  // Lazy Loading de Imagens (Fallback Manual caso o navegador não suporte loading="lazy")
  initLazyLoading();

  // Inicializa animações GSAP após todos os dados e elementos estarem renderizados
  // Damos um pequeno timeout para garantir a renderização de elementos assíncronos/JS
  setTimeout(() => {
    initAnimations();
  }, 100);
});

// Destaca a página atual no menu de navegação
function highlightActiveLink() {
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll('.nav-link');
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    
    // Se for a Home e o path for vazio, root ou index.html
    if (href === 'index.html' && (currentPath === '/' || currentPath === '/index.html' || currentPath.endsWith('site%20mam%C3%A3e/') || currentPath.endsWith('site mamãe/'))) {
      link.classList.add('active');
    } else if (href && currentPath.includes(href) && href !== 'index.html') {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// Fallback manual para Lazy Loading de imagens
function initLazyLoading() {
  if ('IntersectionObserver' in window) {
    const lazyImages = document.querySelectorAll('img[loading="lazy"]');
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const image = entry.target;
          // Se houver um data-src, carrega dele, senão o navegador já está lidando com o lazy nativo
          if (image.dataset.src) {
            image.src = image.dataset.src;
          }
          imageObserver.unobserve(image);
        }
      });
    });
    
    lazyImages.forEach(image => {
      imageObserver.observe(image);
    });
  }
}
