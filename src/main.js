import './style.css';
import productos from './productos.js';
import categorias from './categorias.js';

// Estado global
let carrito = [];
let currentProductIndex = 0;
let autoplayInterval = null;
let isAutoplayPaused = false;

// Productos destacados (uno por categoría, el más caro/premium)
const featuredProducts = categorias.map(cat => {
  const catProducts = productos.filter(p => p.category === cat.id);
  return catProducts.reduce((max, p) => p.price > max.price ? p : max, catProducts[0]);
}).filter(Boolean);

// --- Utilidades ---
const formatPrice = (price) => `$${price.toFixed(2)}`;

function getCategoryName(id) {
  const cat = categorias.find(c => c.id === id);
  return cat ? cat.nombre : 'Sin categoría';
}

function extractKeySpecs(product) {
  const specs = [];
  const desc = product.description.toLowerCase();
  
  if (desc.includes('núcleos') || desc.includes('core')) {
    const match = desc.match(/(\d+)\s*(núcleos|core)/i);
    if (match) specs.push({ label: 'Núcleos', value: match[1] });
  }
  if (desc.includes('hilos') || desc.includes('thread')) {
    const match = desc.match(/(\d+)\s*(hilos|threads)/i);
    if (match) specs.push({ label: 'Hilos', value: match[1] });
  }
  if (desc.includes('ghz')) {
    const match = desc.match(/(\d+\.?\d*)\s*ghz/i);
    if (match) specs.push({ label: 'Frecuencia', value: `${match[1]} GHz` });
  }
  if (desc.includes('gb') && !desc.includes('gbps')) {
    const match = desc.match(/(\d+)\s*gb/i);
    if (match) specs.push({ label: 'Memoria', value: `${match[1]} GB` });
  }
  if (desc.includes('tb')) {
    const match = desc.match(/(\d+)\s*tb/i);
    if (match) specs.push({ label: 'Capacidad', value: `${match[1]} TB` });
  }
  if (desc.includes('hz') && !desc.includes('ghz')) {
    const match = desc.match(/(\d+)\s*hz/i);
    if (match) specs.push({ label: 'Refresco', value: `${match[1]} Hz` });
  }
  if (desc.includes('w') && (desc.includes('tdp') || desc.includes('vatios'))) {
    const match = desc.match(/(\d+)\s*w/i);
    if (match) specs.push({ label: 'TDP', value: `${match[1]}W` });
  }
  if (desc.includes('rgb')) specs.push({ label: 'Iluminación', value: 'RGB' });
  if (desc.includes('líquido') || desc.includes('liquid') || desc.includes('water')) specs.push({ label: 'Tipo', value: 'Líquido' });
  if (desc.includes('nvme')) specs.push({ label: 'Interfaz', value: 'NVMe' });
  if (desc.includes('ddr4') || desc.includes('ddr5')) {
    const match = desc.match(/ddr[45]/i);
    if (match) specs.push({ label: 'Tipo', value: match[0].toUpperCase() });
  }
  
  return specs.slice(0, 5);
}

// --- Render Principal ---
function renderApp() {
  const app = document.querySelector('#app');
  app.innerHTML = `
    <div class="min-h-screen bg-white text-slate-900 overflow-x-hidden">
      <!-- Hero Showcase Section -->
      <section class="relative min-h-screen w-full flex items-center justify-center px-4 py-20 border-b border-slate-200" id="hero-showcase">
        ${renderHeroShowcase()}
      </section>

      <!-- Product Grid Section -->
      <section class="relative w-full px-4 py-20 bg-slate-50" id="product-grid-section">
        ${renderProductGridSection()}
      </section>

      <!-- Footer -->
      <footer class="border-t border-slate-200 bg-white">
        <div class="max-w-7xl mx-auto px-4 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div class="flex items-center gap-3">
            <img src="./shopgle_cart2.png" class="h-10" alt="Logo">
            <span class="text-xl font-bold text-slate-900">arsistema</span>
          </div>
          <p class="text-slate-500 text-sm">Componentes de alto rendimiento para gamers y profesionales</p>
          <div class="flex gap-4">
            <a href="/datos (2).rar" class="text-slate-400 hover:text-slate-700 transition text-sm">Datos</a>
            <a href="/img (3).rar" class="text-slate-400 hover:text-slate-700 transition text-sm">Imágenes</a>
          </div>
        </div>
      </footer>

      <!-- Cart Sidebar -->
      <aside id="carrito-sidebar" class="fixed top-0 right-0 h-full w-full max-w-md bg-white border-l border-slate-200 shadow-2xl transform translate-x-full transition-transform duration-300 ease-in-out z-50 flex flex-col">
        <div class="p-6 border-b border-slate-200 flex justify-between items-center">
          <h3 class="text-2xl font-bold text-slate-900">Tu Carrito</h3>
          <button class="text-slate-400 hover:text-slate-700 transition" onclick="cerrarCarrito()">✕</button>
        </div>
        <div id="carrito-items-container" class="flex-grow p-6 overflow-y-auto space-y-4"></div>
        <div class="p-6 border-t border-slate-200 space-y-4">
          <div class="flex justify-between items-center text-lg font-bold text-slate-900">
            <span>Total:</span>
            <span id="carrito-total" class="text-slate-900">$0.00</span>
          </div>
          <div class="flex gap-3">
            <button class="btn flex-1 bg-slate-100 hover:bg-slate-200 text-slate-900" onclick="cerrarCarrito()">Seguir Comprando</button>
            <button class="btn btn-primary flex-1 bg-slate-900 hover:bg-slate-700 text-white" onclick="finalizarCompra()">Finalizar Compra</button>
          </div>
        </div>
      </aside>

      <!-- Cart Overlay -->
      <div id="cart-overlay" class="fixed inset-0 bg-black/30 z-40 hidden" onclick="cerrarCarrito()"></div>

      <!-- Product Detail Modal -->
      <div id="detail-modal-container"></div>

      <!-- Styles -->
      <style id="showcase-styles">${getShowcaseStyles()}</style>
    </div>
  `;

  // Inicializar hero showcase
  initHeroShowcase();
  
  // Inicializar event listeners globales
  setupGlobalListeners();
  
  // Render carrito inicial
  renderCarrito();
}

// --- Hero Showcase ---
function renderHeroShowcase() {
  const product = featuredProducts[currentProductIndex];
  const specs = extractKeySpecs(product);
  const categoryName = getCategoryName(product.category);

  return `
    <div class="relative z-10 w-full max-w-7xl mx-auto">
      <!-- Top Nav Bar -->
      <nav class="mb-12 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <img src="./shopgle_cart2.png" class="h-10" alt="Logo">
          <span class="text-xl font-bold text-slate-900 hidden sm:block">arsistema</span>
        </div>
        <div class="flex items-center gap-4">
          <button class="btn-ghost text-slate-500 hover:text-slate-900 transition" onclick="scrollToProducts()">Catálogo</button>
          <button class="btn-ghost text-slate-500 hover:text-slate-900 transition" onclick="scrollToProducts()">Categorías</button>
          <button class="btn-ghost text-slate-500 hover:text-slate-900 transition" onclick="scrollToProducts()">Soporte</button>
          <div class="relative">
            <button class="btn btn-primary flex items-center gap-2 bg-slate-900 hover:bg-slate-700 text-white" onclick="abrirCarrito()">
              🛒 Carrito
              <span class="badge badge-primary bg-slate-100 text-slate-900" id="carrito-badge">0</span>
            </button>
          </div>
        </div>
      </nav>

      <!-- Main Showcase Content -->
      <div class="grid lg:grid-cols-2 gap-12 items-center">
        <!-- Left: Product Info & Animated Name -->
        <div class="relative">
          <!-- Category Label -->
          <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 text-slate-700 text-sm font-medium mb-6 animate-slide-up">
            <span class="w-2 h-2 rounded-full bg-slate-900"></span>
            <span class="uppercase tracking-wider">${categoryName}</span>
          </div>

          <!-- Animated Product Name -->
          <div class="mb-8 animate-slide-up" style="animation-delay: 100ms">
            <div class="relative h-32 md:h-40 lg:h-48 overflow-hidden" id="name-container">
              <div class="absolute inset-0 flex items-center justify-center" id="name-layers">
                ${renderAnimatedName(product.nombre)}
              </div>
            </div>
          </div>

          <!-- Product Switcher Tabs -->
          <div class="mb-8 animate-slide-up" style="animation-delay: 200ms" id="product-switcher">
            <div class="flex flex-wrap gap-2" role="tablist" aria-label="Cambiar producto destacado">
              ${featuredProducts.map((p, i) => `
                <button 
                  role="tab" 
                  aria-selected="${i === currentProductIndex}"
                  aria-label="${p.nombre}"
                  class="switch-tab px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${i === currentProductIndex 
                    ? 'bg-slate-900 text-white shadow-sm' 
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 border border-slate-200'}"
                  data-index="${i}"
                >
                  ${truncateName(p.nombre, 25)}
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Key Specs -->
          <div class="mb-8 animate-slide-up" style="animation-delay: 300ms" id="key-specs">
            <div class="flex flex-wrap gap-3">
              ${specs.map((spec, i) => `
                <div class="spec-pill px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 animate-stagger" style="animation-delay: ${300 + i * 50}ms">
                  <span class="text-xs text-slate-500 uppercase tracking-wider">${spec.label}</span>
                  <span class="ml-2 font-semibold text-slate-900">${spec.value}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Price & CTA -->
          <div class="animate-slide-up" style="animation-delay: 400ms">
            <div class="flex items-baseline gap-4 mb-6">
              <span class="text-4xl md:text-5xl font-bold text-slate-900" id="hero-price">${formatPrice(product.price)}</span>
              <span class="text-slate-400 line-through text-lg">$${(product.price * 1.15).toFixed(2)}</span>
              <span class="ml-auto px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium">-15% OFF</span>
            </div>
            <div class="flex flex-col sm:flex-row gap-4">
              <button class="btn btn-primary w-full sm:w-auto py-4 px-8 text-lg font-semibold bg-slate-900 hover:bg-slate-700 text-white shadow-sm transition-colors" onclick="agregarAlCarrito(${productos.findIndex(p => p.nombre === product.nombre)}); mostrarNotificacion('✅ ${product.nombre} agregado al carrito')">
                Añadir al Carrito
              </button>
              <button class="btn w-full sm:w-auto py-4 px-8 text-lg font-medium bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-900 transition-colors" onclick="abrirModalDetalles(${productos.findIndex(p => p.nombre === product.nombre)})">
                Ver Detalles
              </button>
            </div>
          </div>

          <!-- Trust Indicators -->
          <div class="mt-12 animate-fade-in" style="animation-delay: 500ms">
            <div class="flex flex-wrap items-center gap-6 text-slate-500 text-sm">
              <span class="flex items-center gap-1"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg> Pago seguro</span>
              <span class="flex items-center gap-1"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"/></svg> Envío 24-48h</span>
              <span class="flex items-center gap-1"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg> Garantía 3 años</span>
              <span class="flex items-center gap-1"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg> Devolución 30 días</span>
            </div>
          </div>
        </div>

        <!-- Right: Product Visual -->
        <div class="relative animate-slide-right" style="animation-delay: 150ms" id="product-visual">
          <!-- Floating Product Image -->
          <div class="relative aspect-square max-w-md mx-auto" id="product-image-container">
            
            <!-- Product Image -->
            <div class="relative z-10 aspect-square bg-slate-50 rounded-xl p-8" id="product-image-wrapper">
              <img 
                src="/img/productos2${product.img}" 
                alt="${product.nombre}" 
                class="w-full h-full object-contain"
                id="hero-product-img"
                loading="eager"
              >
            </div>

            <!-- Rotation Indicator -->
            <div class="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 text-slate-400 text-sm">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M23 12a11 11 0 11-22 0 11 11 0 0122 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 2v2m0 16v2"/></svg>
              <span>Arrastra para rotar</span>
            </div>
          </div>

          <!-- Carousel Controls -->
          <div class="mt-8 flex items-center justify-center gap-4" id="carousel-controls">
            <button class="carousel-btn p-3 rounded-full bg-slate-100 border border-slate-200 hover:border-slate-300 hover:bg-slate-200 transition" id="prev-btn" aria-label="Producto anterior">
              <svg class="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
            </button>
            
            <!-- Progress Dots -->
            <div class="flex items-center gap-3" id="progress-indicator">
              ${featuredProducts.map((_, i) => `
                <button class="progress-dot w-2.5 h-2.5 rounded-full transition-all duration-300 ${i === currentProductIndex ? 'bg-slate-900 w-8' : 'bg-slate-300 hover:bg-slate-400'}" data-index="${i}" aria-label="Ir a producto ${i + 1}"></button>
              `).join('')}
            </div>

            <button class="carousel-btn p-3 rounded-full bg-slate-100 border border-slate-200 hover:border-slate-300 hover:bg-slate-200 transition" id="next-btn" aria-label="Siguiente producto">
              <svg class="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
            </button>
          </div>

          <!-- Autoplay Toggle -->
          <div class="mt-6 flex items-center justify-center gap-3">
            <button class="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition" id="autoplay-toggle" aria-label="Pausar reproducción automática">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" id="autoplay-icon"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              <span class="text-sm" id="autoplay-text">Auto</span>
            </button>
            <div class="h-px w-32 bg-slate-200"></div>
            <span class="text-xs text-slate-500">${currentProductIndex + 1} / ${featuredProducts.length}</span>
          </div>
        </div>
      </div>

      <!-- Scroll Indicator -->
      <div class="absolute bottom-10 left-1/2 -translate-x-1/2 animate-scroll-bounce" id="scroll-indicator">
        <div class="flex flex-col items-center gap-2 text-slate-400">
          <span class="text-xs uppercase tracking-wider">Explorar catálogo</span>
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"/></svg>
        </div>
      </div>
    </div>
  `;
}

function renderAnimatedName(name) {
  const words = name.split(' ');
  
  return words.map((word, wordIndex) => `
    <div class="name-layer absolute left-0 top-1/2 -translate-y-1/2 whitespace-nowrap" style="z-index: ${10 - wordIndex}; opacity: ${wordIndex === 0 ? 1 : 0.2}; transform: translateY(${wordIndex * 8}px);">
      ${word.split('').map((char, charIndex) => `
        <span class="inline-block name-char" style="animation-delay: ${wordIndex * 200 + charIndex * 40}ms">${char === ' ' ? '&nbsp;' : char}</span>
      `).join('')}
    </div>
  `).join('');
}

function truncateName(name, maxLen) {
  return name.length > maxLen ? name.substring(0, maxLen) + '…' : name;
}

// --- Product Grid Section ---
function renderProductGridSection() {
  return `
    <div class="max-w-7xl mx-auto">
      <!-- Section Header -->
      <div class="mb-12 text-center animate-slide-up">
        <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 text-slate-700 text-sm font-medium mb-4">
          <span class="w-2 h-2 rounded-full bg-slate-900"></span>
          <span class="uppercase tracking-wider">Catálogo Completo</span>
        </span>
        <h2 class="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-4 text-slate-900">
          Todos nuestros <span class="text-slate-600">componentes</span>
        </h2>
        <p class="text-lg text-slate-500 max-w-2xl mx-auto">Más de ${productos.length} productos en ${categorias.length} categorías para tu setup perfecto</p>
      </div>

      <!-- Category Filter -->
      <div class="mb-10 animate-slide-up" style="animation-delay: 100ms" id="category-filter">
        <div class="flex flex-wrap gap-2 justify-center" role="tablist">
          <button role="tab" aria-selected="true" class="filter-tab px-5 py-2.5 rounded-full text-sm font-medium bg-slate-900 text-white shadow-sm" data-category="all">Todos</button>
          ${categorias.map(cat => `
            <button role="tab" class="filter-tab px-5 py-2.5 rounded-full text-sm font-medium bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 border border-slate-200 transition" data-category="${cat.id}">${cat.nombre}</button>
          `).join('')}
        </div>
      </div>

      <!-- Products Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" id="products-grid">
        ${productos.map((producto, index) => renderProductCard(producto, index)).join('')}
      </div>

      <!-- View More -->
      <div class="mt-12 text-center animate-fade-in" style="animation-delay: 200ms">
        <button class="btn btn-ghost text-lg px-8 py-3 border-slate-300 hover:border-slate-400 hover:text-slate-700 transition" onclick="scrollToTop()">
          Volver al inicio
          <svg class="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
        </button>
      </div>
    </div>
  `;
}

function renderProductCard(producto, index) {
  const categoryName = getCategoryName(producto.category);

  return `
    <article class="product-card group relative bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm transition-all duration-300 hover:border-slate-300 hover:shadow-lg animate-stagger" style="animation-delay: ${index * 30}ms" tabindex="0" data-index="${productos.indexOf(producto)}">
      <!-- Image Container -->
      <div class="relative aspect-square overflow-hidden p-6 bg-slate-50">
        <img 
          src="/img/productos2${producto.img}" 
          alt="${producto.nombre}" 
          class="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 200 200%22%3E%3Crect fill=%22%23f1f5f9%22 width=%22200%22 height=%22200%22/%3E%3Ctext fill=%22%2394a3b8%22 font-size=%2214%22 x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22%3EImagen no disponible%3C/text%3E%3C/svg%3E'"
        >
        <!-- Category Badge -->
        <div class="absolute top-3 left-3 px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-bold">
          ${categoryName}
        </div>
        <!-- Quick Add Button -->
        <button class="absolute bottom-3 right-3 p-2 rounded-full bg-white/90 border border-slate-200 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-900 hover:border-slate-900 hover:text-white" onclick="event.stopPropagation(); agregarAlCarrito(${productos.indexOf(producto)}); mostrarNotificacion('✅ ${producto.nombre} agregado')">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg>
        </button>
      </div>

      <!-- Info -->
      <div class="p-6">
        <h3 class="font-bold text-lg mb-1 line-clamp-1 group-hover:text-slate-700 transition-colors">${producto.nombre}</h3>
        <p class="text-sm text-slate-500 mb-3">${categoryName}</p>
        <div class="flex items-baseline justify-between">
          <span class="text-2xl font-bold text-slate-900">${formatPrice(producto.price)}</span>
          <button class="btn btn-primary px-4 py-2 text-sm bg-slate-900 hover:bg-slate-700 text-white" onclick="event.stopPropagation(); abrirModalDetalles(${productos.indexOf(producto)})">Ver</button>
        </div>
      </div>
    </article>
  `;
}

// --- Hero Showcase Logic ---
function initHeroShowcase() {
  // Start autoplay
  startAutoplay();
  
  // Product Switcher Tabs
  document.querySelectorAll('.switch-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const index = parseInt(tab.dataset.index);
      switchProduct(index);
    });
  });

  // Progress Dots
  document.querySelectorAll('.progress-dot').forEach(dot => {
    dot.addEventListener('click', () => {
      const index = parseInt(dot.dataset.index);
      switchProduct(index);
    });
  });

  // Carousel Buttons
  document.getElementById('prev-btn')?.addEventListener('click', () => {
    const newIndex = (currentProductIndex - 1 + featuredProducts.length) % featuredProducts.length;
    switchProduct(newIndex);
  });
  
  document.getElementById('next-btn')?.addEventListener('click', () => {
    const newIndex = (currentProductIndex + 1) % featuredProducts.length;
    switchProduct(newIndex);
  });

  // Autoplay Toggle
  document.getElementById('autoplay-toggle')?.addEventListener('click', toggleAutoplay);

  // Keyboard Navigation
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      const newIndex = (currentProductIndex - 1 + featuredProducts.length) % featuredProducts.length;
      switchProduct(newIndex);
    } else if (e.key === 'ArrowRight') {
      const newIndex = (currentProductIndex + 1) % featuredProducts.length;
      switchProduct(newIndex);
    } else if (e.key === ' ') {
      e.preventDefault();
      toggleAutoplay();
    }
  });

  // Touch/Swipe on Product Image
  const imageContainer = document.getElementById('product-image-container');
  let touchStartX = 0;
  imageContainer?.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  imageContainer?.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      const newIndex = diff > 0 ? (currentProductIndex + 1) % featuredProducts.length : (currentProductIndex - 1 + featuredProducts.length) % featuredProducts.length;
      switchProduct(newIndex);
    }
  }, { passive: true });

  // 3D Tilt Effect on Product Image
  const imgWrapper = document.getElementById('product-image-wrapper');
  imgWrapper?.addEventListener('mousemove', (e) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = imgWrapper.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    const img = document.getElementById('hero-product-img');
    if (img) {
      img.style.transform = `perspective(1000px) rotateY(${x * 15}deg) rotateX(${-y * 15}deg) scale(1.02)`;
    }
  });
  imgWrapper?.addEventListener('mouseleave', () => {
    const img = document.getElementById('hero-product-img');
    if (img) img.style.transform = 'perspective(1000px) rotateY(0) rotateX(0) scale(1)';
  });
}

function switchProduct(index) {
  if (index === currentProductIndex) return;
  currentProductIndex = index;
  updateHeroShowcase();
  resetAutoplay();
}

function updateHeroShowcase() {
  const product = featuredProducts[currentProductIndex];
  const specs = extractKeySpecs(product);
  const categoryName = getCategoryName(product.category);

  // Update animated name
  const nameContainer = document.getElementById('name-layers');
  if (nameContainer) {
    nameContainer.style.opacity = '0';
    nameContainer.style.transform = 'translateY(20px)';
    setTimeout(() => {
      nameContainer.innerHTML = renderAnimatedName(product.nombre);
      nameContainer.style.opacity = '1';
      nameContainer.style.transform = 'translateY(0)';
    }, 200);
  }

  // Update switcher tabs
  document.querySelectorAll('.switch-tab').forEach((tab, i) => {
    tab.classList.toggle('bg-slate-900', i === currentProductIndex);
    tab.classList.toggle('text-white', i === currentProductIndex);
    tab.classList.toggle('shadow-sm', i === currentProductIndex);
    tab.classList.toggle('bg-slate-100', i !== currentProductIndex);
    tab.classList.toggle('text-slate-600', i !== currentProductIndex);
    tab.classList.toggle('border', i !== currentProductIndex);
    tab.classList.toggle('border-slate-200', i !== currentProductIndex);
    tab.setAttribute('aria-selected', i === currentProductIndex);
  });

  // Update specs
  const specsContainer = document.getElementById('key-specs');
  if (specsContainer) {
    specsContainer.innerHTML = `
      <div class="flex flex-wrap gap-3">
        ${specs.map((spec, i) => `
          <div class="spec-pill px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 animate-stagger" style="animation-delay: ${i * 50}ms">
            <span class="text-xs text-slate-500 uppercase tracking-wider">${spec.label}</span>
            <span class="ml-2 font-semibold text-slate-900">${spec.value}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  // Update price
  const priceEl = document.getElementById('hero-price');
  if (priceEl) priceEl.textContent = formatPrice(product.price);

  // Update product image
  const img = document.getElementById('hero-product-img');
  if (img) {
    img.style.opacity = '0';
    img.style.transform = 'scale(0.95)';
    setTimeout(() => {
      img.src = `/img/productos2${product.img}`;
      img.alt = product.nombre;
      img.style.opacity = '1';
      img.style.transform = 'scale(1)';
    }, 200);
  }

  // Update progress dots
  document.querySelectorAll('.progress-dot').forEach((dot, i) => {
    dot.classList.toggle('bg-slate-900', i === currentProductIndex);
    dot.classList.toggle('w-8', i === currentProductIndex);
    dot.classList.toggle('bg-slate-300', i !== currentProductIndex);
    dot.classList.remove('hover:bg-slate-400');
  });

  // Update counter
  document.querySelector('#autoplay-text').textContent = isAutoplayPaused ? 'Pausado' : 'Auto';
}

function startAutoplay() {
  if (autoplayInterval) clearInterval(autoplayInterval);
  autoplayInterval = setInterval(() => {
    if (!isAutoplayPaused) {
      const newIndex = (currentProductIndex + 1) % featuredProducts.length;
      switchProduct(newIndex);
    }
  }, 5000);
}

function resetAutoplay() {
  startAutoplay();
}

function toggleAutoplay() {
  isAutoplayPaused = !isAutoplayPaused;
  const icon = document.getElementById('autoplay-icon');
  const text = document.getElementById('autoplay-text');
  if (icon) {
    icon.innerHTML = isAutoplayPaused 
      ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>'
      : '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"/>';
  }
  if (text) text.textContent = isAutoplayPaused ? 'Pausado' : 'Auto';
}

// --- Product Grid Logic ---
function setupGlobalListeners() {
  // Category Filter
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const category = tab.dataset.category;
      filterProducts(category);
      
      // Update active tab
      document.querySelectorAll('.filter-tab').forEach(t => {
        t.classList.remove('bg-slate-900', 'text-white', 'shadow-sm');
        t.classList.add('bg-slate-100', 'text-slate-600', 'border', 'border-slate-200');
      });
      tab.classList.add('bg-slate-900', 'text-white', 'shadow-sm');
      tab.classList.remove('bg-slate-100', 'text-slate-600', 'border', 'border-slate-200');
    });
  });

  // Product Card Click -> Modal
  document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      const index = parseInt(card.dataset.index);
      if (!isNaN(index)) abrirModalDetalles(index);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const index = parseInt(card.dataset.index);
        if (!isNaN(index)) abrirModalDetalles(index);
      }
    });
  });
}

function filterProducts(category) {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  let filtered = category === 'all' ? productos : productos.filter(p => p.category == category);
  
  grid.innerHTML = filtered.map((producto) => renderProductCard(producto, productos.indexOf(producto))).join('');
  
  // Re-attach listeners
  grid.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      const idx = parseInt(card.dataset.index);
      if (!isNaN(idx)) abrirModalDetalles(idx);
    });
  });
}

// --- Cart Functions ---
window.agregarAlCarrito = function(index) {
  const producto = productos[index];
  const existente = carrito.find(item => item.nombre === producto.nombre);
  if (existente) existente.cantidad++;
  else carrito.push({ ...producto, cantidad: 1 });
  actualizarCarrito();
};

window.eliminarDelCarrito = function(index) {
  carrito.splice(index, 1);
  actualizarCarrito();
};

window.incrementarCantidad = function(index) {
  carrito[index].cantidad++;
  actualizarCarrito();
};

window.decrementarCantidad = function(index) {
  if (carrito[index].cantidad > 1) carrito[index].cantidad--;
  else carrito.splice(index, 1);
  actualizarCarrito();
};

window.abrirCarrito = function() {
  document.getElementById('carrito-sidebar').classList.remove('translate-x-full');
  document.getElementById('cart-overlay').classList.remove('hidden');
};

window.cerrarCarrito = function() {
  document.getElementById('carrito-sidebar').classList.add('translate-x-full');
  document.getElementById('cart-overlay').classList.add('hidden');
};

window.finalizarCompra = function() {
  if (carrito.length === 0) return;
  const total = carrito.reduce((sum, item) => sum + item.price * item.cantidad, 0);
  alert(`¡Compra realizada!\nTotal: ${formatPrice(total)}\n¡Gracias!`);
  carrito = [];
  actualizarCarrito();
  cerrarCarrito();
};

function renderCarrito() {
  const container = document.getElementById('carrito-items-container');
  const totalEl = document.getElementById('carrito-total');
  const badge = document.getElementById('carrito-badge');
  
  if (carrito.length === 0) {
    container.innerHTML = `<div class="text-center py-12"><p class="text-lg mb-2 text-slate-900">Carrito vacío</p><p class="text-slate-500">Añade componentes para empezar</p></div>`;
  } else {
    container.innerHTML = carrito.map((item, i) => `
      <div class="flex gap-4 p-3 bg-slate-50 rounded-xl border border-slate-200">
        <img src="/img/productos2${item.img}" alt="${item.nombre}" class="w-16 h-16 object-contain rounded-lg">
        <div class="flex-1 min-w-0">
          <p class="font-medium truncate text-slate-900">${item.nombre}</p>
          <p class="text-sm text-slate-500">${formatPrice(item.price)} c/u</p>
          <div class="flex items-center gap-2 mt-2">
            <button class="btn btn-xs btn-ghost" onclick="decrementarCantidad(${i})">−</button>
            <span class="font-semibold w-8 text-center text-slate-900">${item.cantidad}</span>
            <button class="btn btn-xs btn-ghost" onclick="incrementarCantidad(${i})">+</button>
            <span class="ml-auto font-bold text-slate-900">${formatPrice(item.price * item.cantidad)}</span>
          </div>
        </div>
        <button class="btn btn-ghost btn-sm text-slate-500 hover:text-slate-700" onclick="eliminarDelCarrito(${i})">🗑️</button>
      </div>
    `).join('');
  }
  
  const total = carrito.reduce((sum, item) => sum + item.price * item.cantidad, 0);
  if (totalEl) totalEl.textContent = formatPrice(total);
  if (badge) badge.textContent = carrito.reduce((sum, item) => sum + item.cantidad, 0);
}

function actualizarCarrito() {
  renderCarrito();
}

// --- Modal Detalles ---
window.abrirModalDetalles = function(index) {
  const producto = productos[index];
  const categoryName = getCategoryName(producto.category);
  const specs = extractKeySpecs(producto);

  const modalHTML = `
    <dialog id="detalles-modal" class="modal modal-open">
      <div class="modal-box max-w-4xl">
        <button class="btn btn-ghost btn-circle absolute right-4 top-4" onclick="cerrarModalDetalles()">✕</button>
        <div class="grid md:grid-cols-2 gap-8">
          <div class="relative aspect-square bg-slate-50 rounded-2xl p-8">
            <img src="/img/productos2${producto.img}" alt="${producto.nombre}" class="w-full h-full object-contain">
          </div>
          <div>
            <span class="inline-block px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-bold mb-4">${categoryName}</span>
            <h3 class="text-3xl font-bold mb-2 text-slate-900">${producto.nombre}</h3>
            <p class="text-3xl font-bold text-slate-900 mb-6">${formatPrice(producto.price)}</p>
            <p class="text-slate-600 mb-6">${producto.description}</p>
            
            <div class="mb-6">
              <h4 class="font-semibold mb-3 text-slate-900">Especificaciones</h4>
              <div class="grid grid-cols-2 gap-3">
                ${specs.map(spec => `
                  <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <p class="text-xs text-slate-500 uppercase tracking-wider">${spec.label}</p>
                    <p class="font-semibold text-slate-900">${spec.value}</p>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="flex gap-4">
              <button class="btn btn-primary flex-1 py-4 text-lg bg-slate-900 hover:bg-slate-700 text-white" onclick="agregarAlCarrito(${index}); cerrarModalDetalles(); mostrarNotificacion('✅ Añadido al carrito')">
                Añadir al Carrito
              </button>
              <button class="btn flex-1 py-4 text-lg bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-900" onclick="cerrarModalDetalles()">Cancelar</button>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  `;
  
  document.getElementById('detail-modal-container').innerHTML = modalHTML;
};

window.cerrarModalDetalles = function() {
  const modal = document.getElementById('detalles-modal');
  if (modal) modal.remove();
};

// --- Notifications ---
function mostrarNotificacion(mensaje) {
  const notif = document.createElement('div');
  notif.className = 'fixed bottom-6 right-6 z-50 px-6 py-3 rounded-xl bg-slate-900 text-white shadow-xl animate-slide-up border border-slate-700';
  notif.innerHTML = `<div class="flex items-center gap-3"><span class="text-green-500">✓</span><span>${mensaje}</span></div>`;
  document.body.appendChild(notif);
  setTimeout(() => { notif.style.opacity = '0'; notif.style.transform = 'translateY(20px)'; setTimeout(() => notif.remove(), 300); }, 3000);
}

// --- Scroll Helpers ---
window.scrollToProducts = function() {
  document.getElementById('product-grid-section')?.scrollIntoView({ behavior: 'smooth' });
};

window.scrollToTop = function() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// --- Styles ---
function getShowcaseStyles() {
  return `
    @keyframes slide-up { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
    @keyframes slide-right { from{opacity:0;transform:translateX(30px)} to{opacity:1;transform:translateX(0)} }
    @keyframes fade-in { from{opacity:0} to{opacity:1} }
    @keyframes stagger { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
    @keyframes scroll-bounce { 0%,20%,50%,80%,100%{transform:translateX(-50%) translateY(0)} 40%{transform:translateX(-50%) translateY(-8px)} 60%{transform:translateX(-50%) translateY(-4px)} }
    @keyframes name-char-in { 0%{opacity:0;transform:translateY(100%)} 100%{opacity:1;transform:translateY(0)} }

    .animate-slide-up { animation: slide-up 0.8s ease-out forwards; opacity: 0; }
    .animate-slide-right { animation: slide-right 0.8s ease-out forwards; opacity: 0; }
    .animate-fade-in { animation: fade-in 1s ease-out forwards; opacity: 0; }
    .animate-stagger { animation: stagger 0.6s ease-out forwards; opacity: 0; }
    .animate-scroll-bounce { animation: scroll-bounce 2.5s ease-in-out infinite; }
    .name-char { display: inline-block; animation: name-char-in 0.6s cubic-bezier(0.16,1,0.3,1) forwards; opacity: 0; }
    .name-layer { transition: opacity 0.3s ease, transform 0.3s ease; }

    /* Product Card */
    .product-card { cursor: pointer; perspective: 1000px; }
    .product-card:focus-visible { outline: 2px solid #1e293b; outline-offset: 2px; }
    .product-card img { transition: transform 0.5s cubic-bezier(0.4,0,0.2,1); }
    .product-card:hover img { transform: scale(1.05); }

    /* Carousel Buttons */
    .carousel-btn { transition: all 0.2s ease; }
    .carousel-btn:hover { background: #f1f5f9; border-color: #cbd5e1; transform: scale(1.05); }
    .carousel-btn:focus-visible { outline: 2px solid #1e293b; outline-offset: 2px; }

    /* Progress Dots */
    .progress-dot { transition: all 0.3s cubic-bezier(0.4,0,0.2,1); }
    .progress-dot:hover { transform: scale(1.3); }

    /* Filter Tabs */
    .filter-tab { transition: all 0.2s ease; }
    .filter-tab:focus-visible { outline: 2px solid #1e293b; outline-offset: 2px; }

    /* Switch Tabs */
    .switch-tab { transition: all 0.3s cubic-bezier(0.4,0,0.2,1); }
    .switch-tab:hover:not(.bg-slate-900) { border-color: #cbd5e1; background: #f1f5f9; }

    /* Spec Pills */
    .spec-pill { transition: all 0.2s ease; }
    .spec-pill:hover { border-color: #cbd5e1; transform: translateY(-2px); }

    /* Modal */
    .modal::backdrop { background: rgba(0,0,0,0.5); }

    /* Reduced Motion */
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
      .name-char { animation: none; opacity: 1; }
    }
  `;
}

// --- Init ---
document.addEventListener('DOMContentLoaded', renderApp);