// Módulo de Interfaces, Modais, Acordeões, Validação de Formulários e Toast Notifications

// --- TOAST NOTIFICATIONS SYSTEM ---
export function showToast(message, type = 'success') {
  let toastContainer = document.getElementById('toast-container');
  
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  // Ícone dinâmico
  let iconSvg = '';
  if (type === 'success') {
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check-circle"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>`;
  } else if (type === 'warning') {
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-alert-triangle"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>`;
  } else {
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-info"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`;
  }

  toast.innerHTML = `
    ${iconSvg}
    <span>${message}</span>
  `;

  toastContainer.appendChild(toast);

  // Trigger para CSS animation
  setTimeout(() => {
    toast.classList.add('show');
  }, 50);

  // Auto destruir
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      toast.remove();
    }, 500);
  }, 4000);
}

// --- MENU RESPONSIVO ---
export function initResponsiveMenu() {
  const hamburger = document.getElementById('hamburger-btn');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!hamburger || !navMenu) return;

  hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    hamburger.classList.toggle('open');
    
    // Anima barras do hamburger
    const spans = hamburger.querySelectorAll('span');
    if (hamburger.classList.contains('open')) {
      spans[0].style.transform = 'rotate(45deg) translate(6px, 6px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      spans[0].style.transform = 'none';
      spans[1].style.opacity = '1';
      spans[2].style.transform = 'none';
    }
  });

  // Fecha menu ao clicar em links (especialmente âncoras na Home)
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('active');
      hamburger.classList.remove('open');
      hamburger.querySelectorAll('span').forEach(s => s.style.transform = 'none');
      hamburger.querySelectorAll('span')[1].style.opacity = '1';
    });
  });

  // Efeito header scrolled
  window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

// --- ACORDEÃO (FAQ) ---
export function initFaqAccordion() {
  const faqQuestions = document.querySelectorAll('.faq-question');

  faqQuestions.forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const answer = item.querySelector('.faq-answer');
      const isActive = item.classList.contains('active');

      // Fecha todos os outros acordeões
      document.querySelectorAll('.faq-item').forEach(otherItem => {
        otherItem.classList.remove('active');
        otherItem.querySelector('.faq-answer').style.maxHeight = null;
      });

      if (!isActive) {
        item.classList.add('active');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });
}

// --- CONFIGURAÇÃO E PERSISTÊNCIA DO TEMA (DARK MODE) ---
export function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  if (!toggleBtn) return;

  const currentTheme = localStorage.getItem('theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  // Define o tema inicial
  if (currentTheme === 'dark' || (!currentTheme && systemPrefersDark)) {
    document.documentElement.setAttribute('data-theme', 'dark');
    updateThemeIcon(true);
  } else {
    document.documentElement.setAttribute('data-theme', 'light');
    updateThemeIcon(false);
  }

  toggleBtn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('theme', 'light');
      updateThemeIcon(false);
      showToast('Modo claro ativado', 'info');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
      updateThemeIcon(true);
      showToast('Modo Jardim Noturno ativado', 'info');
    }
  });
}

function updateThemeIcon(isDark) {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  if (!toggleBtn) return;

  if (isDark) {
    // Ícone do Sol para mudar para o Light
    toggleBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
    `;
  } else {
    // Ícone da Lua para mudar para o Dark
    toggleBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-moon"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
    `;
  }
}

// --- VALIDAÇÃO DO FORMULÁRIO DE CONTATO ---
export function initContactForm() {
  const contactForm = document.getElementById('contact-form');
  if (!contactForm) return;

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('form-name');
    const email = document.getElementById('form-email');
    const phone = document.getElementById('form-phone');
    const msg = document.getElementById('form-message');

    let isValid = true;

    // Valida Nome
    if (name.value.trim().length < 3) {
      showInputError(name, 'Por favor, insira seu nome completo.');
      isValid = false;
    } else {
      clearInputError(name);
    }

    // Valida Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.value.trim())) {
      showInputError(email, 'Insira um e-mail válido.');
      isValid = false;
    } else {
      clearInputError(email);
    }

    // Valida Mensagem
    if (msg.value.trim().length < 10) {
      showInputError(msg, 'Sua mensagem deve conter no mínimo 10 caracteres.');
      isValid = false;
    } else {
      clearInputError(msg);
    }

    if (isValid) {
      // Simula envio
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Enviando...';
      submitBtn.disabled = true;

      setTimeout(() => {
        showToast('Mensagem enviada com sucesso! Em breve entraremos em contato.', 'success');
        contactForm.reset();
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }, 1500);
    }
  });
}

function showInputError(input, msg) {
  input.style.borderColor = '#e74c3c';
  const group = input.parentElement;
  let errorEl = group.querySelector('.form-error-msg');
  
  if (!errorEl) {
    errorEl = document.createElement('span');
    errorEl.className = 'form-error-msg';
    errorEl.style.color = '#e74c3c';
    errorEl.style.fontSize = '0.8rem';
    errorEl.style.marginTop = '4px';
    group.appendChild(errorEl);
  }
  errorEl.textContent = msg;
}

function clearInputError(input) {
  input.style.borderColor = 'rgba(135, 159, 132, 0.2)';
  const group = input.parentElement;
  const errorEl = group.querySelector('.form-error-msg');
  if (errorEl) {
    errorEl.remove();
  }
}

// --- MODAL DE CHECKOUT MOCK (COMPRAR) ---
export function setupCheckoutModal(product) {
  let modalOverlay = document.getElementById('checkout-modal');

  // Cria o HTML do modal dinamicamente caso não exista
  if (!modalOverlay) {
    modalOverlay = document.createElement('div');
    modalOverlay.id = 'checkout-modal';
    modalOverlay.className = 'modal-overlay';
    document.body.appendChild(modalOverlay);
  }

  modalOverlay.innerHTML = `
    <div class="modal-content">
      <button class="modal-close" id="modal-close-btn">&times;</button>
      <div class="modal-header">
        <h3>Finalizar Pedido</h3>
        <p>Você está adquirindo um produto premium Leves para Servir</p>
      </div>
      
      <div class="checkout-product-details">
        <img src="${product.image}" alt="${product.name}" class="checkout-product-img">
        <div class="checkout-product-info">
          <h4>${product.name}</h4>
          <p>R$ ${product.price.toFixed(2).replace('.', ',')}</p>
        </div>
      </div>

      <form id="checkout-form" class="checkbox-group" style="gap: 16px;">
        <div class="input-text-group">
          <label for="checkout-name">Nome Completo</label>
          <input type="text" id="checkout-name" required placeholder="Insira seu nome">
        </div>
        <div class="input-text-group">
          <label for="checkout-whatsapp">WhatsApp (para contato)</label>
          <input type="text" id="checkout-whatsapp" required placeholder="(00) 00000-0000">
        </div>
        
        <div style="margin-top: 15px; font-size: 0.85rem; color: var(--warm-gray); display: flex; gap: 8px;">
          <input type="checkbox" id="checkout-terms" required style="width: auto; height: auto; transform: scale(1.1); accent-color: var(--sage-green);">
          <label for="checkout-terms">Aceito os termos de envio e privacidade.</label>
        </div>

        <button type="submit" class="btn btn-gold text-center" style="width: 100%; margin-top: 15px;">Confirmar e Enviar Pedido</button>
      </form>
    </div>
  `;

  // Exibe o modal
  setTimeout(() => {
    modalOverlay.classList.add('show');
  }, 50);

  // Fechar
  const closeBtn = document.getElementById('modal-close-btn');
  closeBtn.addEventListener('click', () => closeModal(modalOverlay));

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal(modalOverlay);
  });

  // Evento submit do Checkout
  const checkoutForm = document.getElementById('checkout-form');
  checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const clientName = document.getElementById('checkout-name').value;
    const clientPhone = document.getElementById('checkout-whatsapp').value;
    
    const submitBtn = checkoutForm.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Enviando...';
    submitBtn.disabled = true;

    // Simula disparo e redirecionamento de WhatsApp estruturado
    setTimeout(() => {
      closeModal(modalOverlay);
      
      const storePhone = "5511999999999"; // Fictício
      const message = `Olá! Meu nome é ${clientName}. Acabo de fazer um pedido de *${product.name}* (R$ ${product.price.toFixed(2).replace('.', ',')}) pelo site! Meu contato é ${clientPhone}. Gostaria de combinar a entrega.`;
      const encodedMsg = encodeURIComponent(message);
      
      showToast('Pedido iniciado! Redirecionando para o WhatsApp...', 'success');
      
      setTimeout(() => {
        window.open(`https://wa.me/${storePhone}?text=${encodedMsg}`, '_blank');
      }, 1000);
    }, 1500);
  });
}

function closeModal(modal) {
  modal.classList.remove('show');
  setTimeout(() => {
    modal.innerHTML = '';
  }, 500);
}
