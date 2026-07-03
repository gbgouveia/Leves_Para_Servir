// Módulo de Catálogo e Detalhes de Produtos
import { products } from '../data/products-data.js';
import { setupCheckoutModal } from './ui.js';

export function initCatalog() {
  const catalogGrid = document.getElementById('catalog-grid');
  if (catalogGrid) {
    renderCatalogList(catalogGrid);
  }

  const featuredGrid = document.getElementById('featured-products-grid');
  if (featuredGrid) {
    renderFeaturedList(featuredGrid);
  }

  // Verifica se estamos na página de detalhe do produto
  const productDetailContainer = document.getElementById('product-detail-container');
  if (productDetailContainer) {
    renderProductDetail();
  }
}


// Renderiza a lista de produtos na página de vitrine
function renderCatalogList(container) {
  container.innerHTML = '';
  
  products.forEach(product => {
    const card = document.createElement('article');
    card.className = 'product-card gsap-reveal';
    
    card.innerHTML = `
      <div class="product-img-wrapper">
        <a href="produto.html?id=${product.id}">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
        </a>
      </div>
      <div class="product-info">
        <span class="product-tagline">${product.tagline}</span>
        <h3>${product.name}</h3>
        <p class="product-description">${product.description.substring(0, 120)}...</p>
        <div class="product-price">
          R$ ${product.price.toFixed(2).replace('.', ',')}
          <span>/ un</span>
        </div>
        <div class="product-actions">
          <a href="produto.html?id=${product.id}" class="btn btn-secondary text-center">Detalhes</a>
          <button class="btn btn-gold btn-buy" data-id="${product.id}">Comprar</button>
        </div>
      </div>
    `;
    
    container.appendChild(card);
  });

  // Configura os botões de compra para abrir o modal de checkout
  setupBuyButtons();
}

// Renderiza a lista de produtos em destaque na Home
function renderFeaturedList(container) {
  container.innerHTML = '';
  const featured = products.slice(0, 2);
  
  featured.forEach(product => {
    const card = document.createElement('article');
    card.className = 'product-card gsap-reveal';
    
    card.innerHTML = `
      <div class="product-img-wrapper">
        <a href="produto.html?id=${product.id}">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
        </a>
      </div>
      <div class="product-info">
        <span class="product-tagline">${product.tagline}</span>
        <h3>${product.name}</h3>
        <p class="product-description">${product.description.substring(0, 120)}...</p>
        <div class="product-price">
          R$ ${product.price.toFixed(2).replace('.', ',')}
          <span>/ un</span>
        </div>
        <div class="product-actions">
          <a href="produto.html?id=${product.id}" class="btn btn-secondary text-center">Detalhes</a>
          <button class="btn btn-gold btn-buy" data-id="${product.id}">Comprar</button>
        </div>
      </div>
    `;
    
    container.appendChild(card);
  });

  setupBuyButtons();
}


// Renderiza os detalhes específicos de um produto baseado no Query Param ?id=xxx
function renderProductDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  let productId = urlParams.get('id');

  // Fallback se não vier ID
  if (!productId) {
    productId = 'creatina';
  }

  const product = products.find(p => p.id === productId);
  if (!product) {
    document.getElementById('product-detail-container').innerHTML = `
      <div class="text-center" style="padding: 100px 0;">
        <h2>Produto não encontrado</h2>
        <p>Pedimos desculpas, mas o produto selecionado não existe.</p>
        <a href="produtos.html" class="btn btn-primary" style="margin-top:20px;">Voltar ao Catálogo</a>
      </div>
    `;
    return;
  }

  // Preenche Título da Página / Meta Tags dinamicamente para SEO de páginas internas
  document.title = `${product.name} | Leves para Servir - Premium`;

  // Preenche os dados nos elementos correspondentes
  const mainImg = document.getElementById('main-product-image');
  if (mainImg) {
    mainImg.src = product.image;
    mainImg.alt = product.name;
  }

  // Galeria de Thumbs
  const thumbsContainer = document.getElementById('product-thumbnails');
  if (thumbsContainer) {
    thumbsContainer.innerHTML = '';
    product.gallery.forEach((imgSrc, idx) => {
      const thumb = document.createElement('div');
      thumb.className = `thumb-img ${idx === 0 ? 'active' : ''}`;
      thumb.innerHTML = `<img src="${imgSrc}" alt="Galeria do produto ${product.name} - imagem ${idx + 1}">`;
      
      // Clique na thumbnail
      thumb.addEventListener('click', () => {
        // Remove active de todos
        thumbsContainer.querySelectorAll('.thumb-img').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
        // Altera imagem principal
        mainImg.src = imgSrc;
      });
      thumbsContainer.appendChild(thumb);
    });
  }

  // Textos básicos
  document.getElementById('product-name').textContent = product.name;
  document.getElementById('product-tagline').textContent = product.tagline;
  document.getElementById('product-description').textContent = product.description;
  document.getElementById('product-price').innerHTML = `R$ ${product.price.toFixed(2).replace('.', ',')} <span>/ un</span>`;
  document.getElementById('product-usage').textContent = product.usage;

  // Botões de Ação
  const btnBuy = document.getElementById('btn-detail-buy');
  if (btnBuy) {
    btnBuy.setAttribute('data-id', product.id);
  }

  const btnWhatsapp = document.getElementById('btn-detail-whatsapp');
  if (btnWhatsapp) {
    // Formata o link do WhatsApp
    const phone = "5511999999999"; // Substituir com o telefone real do projeto
    const encodedText = encodeURIComponent(product.whatsappText + " (ID: " + product.id + ")");
    btnWhatsapp.href = `https://wa.me/${phone}?text=${encodedText}`;
    btnWhatsapp.target = "_blank";
  }

  // Lista de Benefícios
  const benefitsList = document.getElementById('product-benefits');
  if (benefitsList) {
    benefitsList.innerHTML = '';
    product.benefits.forEach(benefit => {
      const li = document.createElement('li');
      li.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check"><path d="M20 6 9 17l-5-5"/></svg>
        <span>${benefit}</span>
      `;
      benefitsList.appendChild(li);
    });
  }

  // Tabela Nutricional
  const nutritionServing = document.getElementById('nutrition-serving');
  if (nutritionServing) {
    nutritionServing.textContent = `Porção recomendada: ${product.nutritionTable.servingSize}`;
  }

  const nutritionTableBody = document.querySelector('#nutrition-table tbody');
  if (nutritionTableBody) {
    nutritionTableBody.innerHTML = '';
    product.nutritionTable.items.forEach(row => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${row.name}</strong></td>
        <td>${row.value}</td>
        <td>${row.dailyValue}</td>
      `;
      nutritionTableBody.appendChild(tr);
    });
  }

  // Renderizar Produtos Relacionados (outros produtos)
  renderRelatedProducts(product.id);
}

// Renderiza a seção de produtos relacionados
function renderRelatedProducts(currentId) {
  const relatedGrid = document.getElementById('related-products-grid');
  if (!relatedGrid) return;

  relatedGrid.innerHTML = '';
  
  // Filtra o produto atual
  const related = products.filter(p => p.id !== currentId);
  
  related.forEach(product => {
    const card = document.createElement('article');
    card.className = 'product-card';
    
    card.innerHTML = `
      <div class="product-img-wrapper">
        <a href="produto.html?id=${product.id}">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
        </a>
      </div>
      <div class="product-info">
        <span class="product-tagline">${product.tagline}</span>
        <h3>${product.name}</h3>
        <div class="product-price">
          R$ ${product.price.toFixed(2).replace('.', ',')}
        </div>
        <div class="product-actions" style="grid-template-columns: 1fr;">
          <a href="produto.html?id=${product.id}" class="btn btn-secondary text-center">Ver Detalhes</a>
        </div>
      </div>
    `;
    relatedGrid.appendChild(card);
  });
}

// Adiciona eventos aos botões de compra para disparar o Modal
export function setupBuyButtons() {
  const buyBtns = document.querySelectorAll('.btn-buy');
  buyBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = btn.getAttribute('data-id');
      const product = products.find(p => p.id === id);
      if (product) {
        setupCheckoutModal(product);
      }
    });
  });
}
