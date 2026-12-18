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
    <div class="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      <!-- Hero Showcase Section -->
      <section class="relative min-h-screen w-full flex items-center justify-center px-4 py-20" id="hero-showcase">
        ${renderHeroShowcase()}
      </section>

      <!-- Product Grid Section -->
      <section class="relative w-full px-4 py-20 bg-slate-950" id="product-grid-section">
        ${renderProductGridSection()}
      </section>

      <!-- Footer -->
      <footer class="border-t border-slate-800 bg-slate-950/50 backdrop-blur-sm">
        <div class="max-w-7xl mx-auto px-4 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div class="flex items-center gap-3">
            <img src="./shopgle_cart2.png" class="h-10" alt="Logo">
            <span class="text-xl font-bold bg-gradient-to-r from-red-500 to-amber-500 bg-clip-text text-transparent">arsistema</span>
          </div>
          <p class="text-slate-500 text-sm">Componentes de alto rendimiento para gamers y profesionales</p>
          <div class="flex gap-4">
            <a href="/datos (2).rar" class="text-slate-400 hover:text-red-400 transition text-sm">Datos</a>
            <a href="/img (3).rar" class="text-slate-400 hover:text-red-400 transition text-sm">Imágenes</a>
          </div>
        </div>
      </footer>

      <!-- Cart Sidebar -->
      <aside id="carrito-sidebar" class="fixed top-0 right-0 h-full w-full max-w-md bg-slate-900 border-l border-slate-800 shadow-2xl transform translate-x-full transition-transform duration-300 ease-in-out z-50 flex flex-col">
        <div class="p-6 border-b border-slate-800 flex justify-between items-center">
          <h3 class="text-2xl font-bold">🛒 Tu Carrito</h3>
          <button class="text-slate-400 hover:text-white transition" onclick="cerrarCarrito()">✕</button>
        </div>
        <div id="carrito-items-container" class="flex-grow p-6 overflow-y-auto space-y-4"></div>
        <div class="p-6 border-t border-slate-800 space-y-4">
          <div class="flex justify-between items-center text-lg font-bold">
            <span>Total:</span>
            <span id="carrito-total" class="text-red-400">$0.00</span>
          </div>
          <div class="flex gap-3">
            <button class="btn flex-1 bg-slate-800 hover:bg-slate-700" onclick="cerrarCarrito()">Seguir Comprando</button>
            <button class="btn btn-primary flex-1 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500" onclick="finalizarCompra()">Finalizar Compra</button>
          </div>
        </div>
      </aside>

      <!-- Cart Overlay -->
      <div id="cart-overlay" class="fixed inset-0 bg-black/50 z-40 hidden" onclick="cerrarCarrito()"></div>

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
    <div class="absolute inset-0" aria-hidden="true">
      <!-- Background Gradient Orbs -->
      <div class="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-red-600/15 rounded-full blur-3xl animate-blob-slow"></div>
      <div class="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-amber-500/15 rounded-full blur-3xl animate-blob-slow" style="animation-delay: -5s;"></div>
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-3xl animate-blob-slow" style="animation-delay: -10s;"></div>
      <!-- Grid Pattern -->
      <div class="absolute inset-0 opacity-3" id="hero-grid"></div>
      <!-- Noise Texture -->
      <div class="absolute inset-0 opacity-5" id="hero-noise"></div>
    </div>

    <div class="relative z-10 w-full max-w-7xl mx-auto">
      <!-- Top Nav Bar -->
      <nav class="mb-12 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <img src="./shopgle_cart2.png" class="h-10" alt="Logo">
          <span class="text-xl font-bold bg-gradient-to-r from-red-500 to-amber-500 bg-clip-text text-transparent hidden sm:block">arsistema</span>
        </div>
        <div class="flex items-center gap-4">
          <button class="btn-ghost text-slate-300 hover:text-white transition" onclick="scrollToProducts()">Catálogo</button>
          <button class="btn-ghost text-slate-300 hover:text-white transition" onclick="scrollToProducts()">Categorías</button>
          <button class="btn-ghost text-slate-300 hover:text-white transition" onclick="scrollToProducts()">Soporte</button>
          <div class="relative">
            <button class="btn btn-primary flex items-center gap-2 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500" onclick="abrirCarrito()">
              🛒 Carrito
              <span class="badge badge-primary" id="carrito-badge">0</span>
            </button>
          </div>
        </div>
      </nav>

      <!-- Main Showcase Content -->
      <div class="grid lg:grid-cols-2 gap-12 items-center">
        <!-- Left: Product Info & Animated Name -->
        <div class="relative">
          <!-- Category Pill -->
          <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/50 border border-slate-700 backdrop-blur-sm mb-6 animate-slide-up">
            <span class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            <span class="text-sm font-medium text-slate-300 uppercase tracking-wider">${categoryName}</span>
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
                  class="switch-tab px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${i === currentProductIndex 
                    ? 'bg-gradient-to-r from-red-600 to-amber-600 text-white shadow-lg shadow-red-500/30' 
                    : 'bg-slate-800/50 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700'}"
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
                <div class="spec-pill px-4 py-2.5 rounded-xl bg-slate-800/50 border border-slate-700 backdrop-blur-sm animate-stagger" style="animation-delay: ${300 + i * 50}ms">
                  <span class="text-xs text-slate-400 uppercase tracking-wider">${spec.label}</span>
                  <span class="ml-2 font-semibold text-white">${spec.value}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Price & CTA -->
          <div class="animate-slide-up" style="animation-delay: 400ms">
            <div class="flex items-baseline gap-4 mb-6">
              <span class="text-4xl md:text-5xl font-bold bg-gradient-to-r from-amber-400 to-red-400 bg-clip-text text-transparent" id="hero-price">${formatPrice(product.price)}</span>
              <span class="text-slate-500 line-through text-lg">$${(product.price * 1.15).toFixed(2)}</span>
              <span class="ml-auto px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-sm font-medium">-15% OFF</span>
            </div>
            <div class="flex flex-col sm:flex-row gap-4">
              <button class="btn btn-primary w-full sm:w-auto py-4 px-8 text-lg font-semibold bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 shadow-lg shadow-red-500/30 transition-all duration-300 hover:scale-[1.02]" onclick="agregarAlCarrito(${productos.findIndex(p => p.nombre === product.nombre)}); mostrarNotificacion('✅ ${product.nombre} agregado al carrito')">
                Añadir al Carrito
              </button>
              <button class="btn w-full sm:w-auto py-4 px-8 text-lg font-medium bg-slate-800/50 border border-slate-700 hover:border-slate-600 hover:bg-slate-800 backdrop-blur-sm transition" onclick="abrirModalDetalles(${productos.findIndex(p => p.nombre === product.nombre)})">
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
            <!-- Glow Rings -->
            <div class="absolute inset-0 -inset-4 bg-gradient-to-r from-red-500/20 via-transparent to-amber-500/20 rounded-full blur-3xl animate-pulse-ring"></div>
            <div class="absolute inset-0 -inset-8 bg-gradient-to-r from-cyan-500/10 via-transparent to-red-500/10 rounded-full blur-3xl animate-pulse-ring" style="animation-delay: -2s;"></div>
            
            <!-- Product Image -->
            <div class="relative z-10 aspect-square" id="product-image-wrapper">
              <img 
                src="/img/productos2${product.img}" 
                alt="${product.nombre}" 
                class="w-full h-full object-contain drop-shadow-[0_50px_100px_rgba(0,0,0,0.5)]"
                id="hero-product-img"
                loading="eager"
              >
            </div>

            <!-- Rotation Indicator -->
            <div class="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 text-slate-400 text-sm animate-bounce-subtle">
              <svg class="w-5 h-5 animate-spin-slow" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M23 12a11 11 0 11-22 0 11 11 0 0122 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 2v2m0 16v2"/></svg>
              <span>Arrastra para rotar</span>
            </div>
          </div>

          <!-- Carousel Controls -->
          <div class="mt-8 flex items-center justify-center gap-4" id="carousel-controls">
            <button class="carousel-btn p-3 rounded-full bg-slate-800/50 border border-slate-700 hover:border-slate-600 hover:bg-slate-800 transition" id="prev-btn" aria-label="Producto anterior">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
            </button>
            
            <!-- Progress Dial / Dots -->
            <div class="flex items-center gap-3" id="progress-indicator">
              ${featuredProducts.map((_, i) => `
                <button class="progress-dot w-2.5 h-2.5 rounded-full transition-all duration-300 ${i === currentProductIndex ? 'bg-gradient-to-r from-red-500 to-amber-500 w-8' : 'bg-slate-600 hover:bg-slate-500'}" data-index="${i}" aria-label="Ir a producto ${i + 1}"></button>
              `).join('')}
            </div>

            <button class="carousel-btn p-3 rounded-full bg-slate-800/50 border border-slate-700 hover:border-slate-600 hover:bg-slate-800 transition" id="next-btn" aria-label="Siguiente producto">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
            </button>
          </div>

          <!-- Autoplay Toggle -->
          <div class="mt-6 flex items-center justify-center gap-3">
            <button class="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/50 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition" id="autoplay-toggle" aria-label="Pausar reproducción automática">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" id="autoplay-icon"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              <span class="text-sm" id="autoplay-text">Auto</span>
            </button>
            <div class="h-px w-32 bg-gradient-to-r from-transparent via-slate-700 to-transparent"></div>
            <span class="text-xs text-slate-500">${currentProductIndex + 1} / ${featuredProducts.length}</span>
          </div>
        </div>
      </div>

      <!-- Scroll Indicator -->
      <div class="absolute bottom-10 left-1/2 -translate-x-1/2 animate-scroll-bounce" id="scroll-indicator">
        <div class="flex flex-col items-center gap-2 text-slate-500">
          <span class="text-xs uppercase tracking-wider">Explorar catálogo</span>
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"/></svg>
        </div>
      </div>
    </div>
  `;
}

function renderAnimatedName(name) {
  // Split name into words, create layered effect
  const words = name.split(' ');
  const maxLength = Math.max(...words.map(w => w.length));
  
  return words.map((word, wordIndex) => `
    <div class="name-layer absolute left-0 top-1/2 -translate-y-1/2 whitespace-nowrap" style="z-index: ${10 - wordIndex}; opacity: ${wordIndex === 0 ? 1 : 0.15}; transform: translateY(${wordIndex * 8}px);">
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
        <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/50 border border-slate-700 backdrop-blur-sm mb-4">
          <span class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
          <span class="text-sm font-medium text-slate-300 uppercase tracking-wider">Catálogo Completo</span>
        </span>
        <h2 class="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-4">
          Todos nuestros <span class="bg-gradient-to-r from-red-500 to-amber-500 bg-clip-text text-transparent">componentes</span>
        </h2>
        <p class="text-lg text-slate-400 max-w-2xl mx-auto">Más de ${productos.length} productos en ${categorias.length} categorías para tu setup perfecto</p>
      </div>

      <!-- Category Filter -->
      <div class="mb-10 animate-slide-up" style="animation-delay: 100ms" id="category-filter">
        <div class="flex flex-wrap gap-2 justify-center" role="tablist">
          <button role="tab" aria-selected="true" class="filter-tab px-5 py-2.5 rounded-full text-sm font-medium bg-gradient-to-r from-red-600 to-amber-600 text-white shadow-lg shadow-red-500/30" data-category="all">Todos</button>
          ${categorias.map(cat => `
            <button role="tab" class="filter-tab px-5 py-2.5 rounded-full text-sm font-medium bg-slate-800/50 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700 transition" data-category="${cat.id}">${cat.nombre}</button>
          `).join('')}
        </div>
      </div>

      <!-- Products Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" id="products-grid">
        ${productos.map((producto, index) => renderProductCard(producto, index)).join('')}
      </div>

      <!-- View More -->
      <div class="mt-12 text-center animate-fade-in" style="animation-delay: 200ms">
        <button class="btn btn-ghost text-lg px-8 py-3 border-slate-700 hover:border-red-500 hover:text-red-400 transition" onclick="scrollToTop()">
          Volver al inicio
          <svg class="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
        </button>
      </div>
    </div>
  `;
}

function renderProductCard(producto, index) {
  const categoryName = getCategoryName(producto.category);
  const categoryColors = {
    1: 'from-blue-500 to-blue-600', 2: 'from-cyan-500 to-cyan-600', 3: 'from-purple-500 to-purple-600',
    4: 'from-indigo-500 to-indigo-600', 5: 'from-green-500 to-green-600', 6: 'from-red-500 to-red-600',
    7: 'from-amber-500 to-amber-600', 8: 'from-pink-500 to-pink-600', 9: 'from-orange-500 to-orange-600',
    10: 'from-rose-500 to-rose-600', 11: 'from-slate-500 to-slate-600'
  };
  const gradient = categoryColors[producto.category] || categoryColors[1];

  return `
    <article class="product-card group relative bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-xl transition-all duration-500 hover:border-slate-700 hover:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] animate-stagger" style="animation-delay: ${index * 30}ms" tabindex="0">
      <!-- Image Container -->
      <div class="relative aspect-square overflow-hidden p-6 bg-slate-950/50">
        <img 
          src="/img/productos2${producto.img}" 
          alt="${producto.nombre}" 
          class="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
          onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 200 200%22%3E%3Crect fill=%22%230f172a%22 width=%22200%22 height=%22200%22/%3E%3Ctext fill=%22%23475569%22 font-size=%2214%22 x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22%3EImagen no disponible%3C/text%3E%3C/svg%3E'"
        >
        <!-- Category Badge -->
        <div class="absolute top-3 left-3 px-3 py-1 rounded-full bg-gradient-to-r ${gradient} text-white text-xs font-bold">
          ${categoryName}
        </div>
        <!-- Quick Add Button -->
        <button class="absolute bottom-3 right-3 p-2 rounded-full bg-slate-900/80 border border-slate-700 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 hover:border-red-500 hover:text-white" onclick="event.stopPropagation(); agregarAlCarrito(${index}); mostrarNotificacion('✅ ${producto.nombre} agregado')">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg>
        </button>
      </div>

      <!-- Info -->
      <div class="p-6">
        <h3 class="font-bold text-lg mb-1 line-clamp-1 group-hover:text-red-400 transition-colors">${producto.nombre}</h3>
        <p class="text-sm text-slate-400 mb-3">${categoryName}</p>
        <div class="flex items-baseline justify-between">
          <span class="text-2xl font-bold bg-gradient-to-r from-amber-400 to-red-400 bg-clip-text text-transparent">${formatPrice(producto.price)}</span>
          <button class="btn btn-primary px-4 py-2 text-sm bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500" onclick="event.stopPropagation(); abrirModalDetalles(${index})">Ver</button>
        </div>
      </div>

      <!-- Hover Glow -->
      <div class="absolute inset-0 bg-gradient-to-t from-red-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"></div>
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

  // Parallax on Hero Background
  const hero = document.getElementById('hero-showcase');
  if (hero && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let ticking = false;
    hero.addEventListener('mousemove', (e) => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        document.querySelectorAll('#hero-showcase .animate-blob-slow').forEach((blob, i) => {
          const factor = (i + 1) * 20;
          blob.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
        });
        const grid = document.getElementById('hero-grid');
        if (grid) grid.style.transform = `translate(${x * 30}px, ${y * 30}px)`;
        ticking = false;
      });
    });
  }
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
    tab.classList.toggle('bg-gradient-to-r', i === currentProductIndex);
    tab.classList.toggle('from-red-600', i === currentProductIndex);
    tab.classList.toggle('to-amber-600', i === currentProductIndex);
    tab.classList.toggle('text-white', i === currentProductIndex);
    tab.classList.toggle('shadow-lg', i === currentProductIndex);
    tab.classList.toggle('shadow-red-500/30', i === currentProductIndex);
    tab.classList.toggle('bg-slate-800/50', i !== currentProductIndex);
    tab.classList.toggle('text-slate-300', i !== currentProductIndex);
    tab.classList.toggle('border', i !== currentProductIndex);
    tab.classList.toggle('border-slate-700', i !== currentProductIndex);
    tab.setAttribute('aria-selected', i === currentProductIndex);
  });

  // Update specs
  const specsContainer = document.getElementById('key-specs');
  if (specsContainer) {
    specsContainer.innerHTML = `
      <div class="flex flex-wrap gap-3">
        ${specs.map((spec, i) => `
          <div class="spec-pill px-4 py-2.5 rounded-xl bg-slate-800/50 border border-slate-700 backdrop-blur-sm animate-stagger" style="animation-delay: ${i * 50}ms">
            <span class="text-xs text-slate-400 uppercase tracking-wider">${spec.label}</span>
            <span class="ml-2 font-semibold text-white">${spec.value}</span>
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
    dot.classList.toggle('bg-gradient-to-r', i === currentProductIndex);
    dot.classList.toggle('from-red-500', i === currentProductIndex);
    dot.classList.toggle('to-amber-500', i === currentProductIndex);
    dot.classList.toggle('w-8', i === currentProductIndex);
    dot.classList.toggle('bg-slate-600', i !== currentProductIndex);
    dot.classList.remove('hover:bg-slate-500');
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
        t.classList.remove('bg-gradient-to-r', 'from-red-600', 'to-amber-600', 'text-white', 'shadow-lg', 'shadow-red-500/30');
        t.classList.add('bg-slate-800/50', 'text-slate-300', 'border', 'border-slate-700');
      });
      tab.classList.add('bg-gradient-to-r', 'from-red-600', 'to-amber-600', 'text-white', 'shadow-lg', 'shadow-red-500/30');
      tab.classList.remove('bg-slate-800/50', 'text-slate-300', 'border', 'border-slate-700');
    });
  });

  // Product Card Click -> Modal
  document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      const index = parseInt(card.dataset.index) || Array.from(card.parentNode.children).indexOf(card);
      abrirModalDetalles(index);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const index = parseInt(card.dataset.index) || Array.from(card.parentNode.children).indexOf(card);
        abrirModalDetalles(index);
      }
    });
  });
}

function filterProducts(category) {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  let filtered = category === 'all' ? productos : productos.filter(p => p.category == category);
  
  grid.innerHTML = filtered.map((producto, index) => renderProductCard(producto, productos.indexOf(producto))).join('');
  
  // Re-attach listeners
  grid.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      const idx = productos.findIndex(p => p.nombre === card.querySelector('h3').textContent);
      if (idx !== -1) abrirModalDetalles(idx);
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
  alert(`🎉 ¡Compra realizada!\nTotal: ${formatPrice(total)}\n¡Gracias!`);
  carrito = [];
  actualizarCarrito();
  cerrarCarrito();
};

function renderCarrito() {
  const container = document.getElementById('carrito-items-container');
  const totalEl = document.getElementById('carrito-total');
  const badge = document.getElementById('carrito-badge');
  
  if (carrito.length === 0) {
    container.innerHTML = `<div class="text-center py-12"><p class="text-lg mb-2">Carrito vacío</p><p class="text-slate-500">Añade componentes para empezar</p></div>`;
  } else {
    container.innerHTML = carrito.map((item, i) => `
      <div class="flex gap-4 p-3 bg-slate-800/50 rounded-xl border border-slate-700">
        <img src="/img/productos2${item.img}" alt="${item.nombre}" class="w-16 h-16 object-contain rounded-lg">
        <div class="flex-1 min-w-0">
          <p class="font-medium truncate">${item.nombre}</p>
          <p class="text-sm text-slate-400">${formatPrice(item.price)} c/u</p>
          <div class="flex items-center gap-2 mt-2">
            <button class="btn btn-xs btn-ghost" onclick="decrementarCantidad(${i})">−</button>
            <span class="font-semibold w-8 text-center">${item.cantidad}</span>
            <button class="btn btn-xs btn-ghost" onclick="incrementarCantidad(${i})">+</button>
            <span class="ml-auto font-bold text-red-400">${formatPrice(item.price * item.cantidad)}</span>
          </div>
        </div>
        <button class="btn btn-ghost btn-sm text-error" onclick="eliminarDelCarrito(${i})">🗑️</button>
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
          <div class="relative aspect-square bg-slate-900/50 rounded-2xl p-8">
            <img src="/img/productos2${producto.img}" alt="${producto.nombre}" class="w-full h-full object-contain">
          </div>
          <div>
            <span class="inline-block px-3 py-1 rounded-full bg-gradient-to-r from-red-600 to-amber-600 text-white text-xs font-bold mb-4">${categoryName}</span>
            <h3 class="text-3xl font-bold mb-2">${producto.nombre}</h3>
            <p class="text-3xl font-bold bg-gradient-to-r from-amber-400 to-red-400 bg-clip-text text-transparent mb-6">${formatPrice(producto.price)}</p>
            <p class="text-slate-300 mb-6">${producto.description}</p>
            
            <div class="mb-6">
              <h4 class="font-semibold mb-3">Especificaciones</h4>
              <div class="grid grid-cols-2 gap-3">
                ${specs.map(spec => `
                  <div class="p-3 bg-slate-800/50 rounded-xl border border-slate-700">
                    <p class="text-xs text-slate-400 uppercase tracking-wider">${spec.label}</p>
                    <p class="font-semibold">${spec.value}</p>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="flex gap-4">
              <button class="btn btn-primary flex-1 py-4 text-lg bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500" onclick="agregarAlCarrito(${index}); cerrarModalDetalles(); mostrarNotificacion('✅ Añadido al carrito')">
                Añadir al Carrito
              </button>
              <button class="btn flex-1 py-4 text-lg bg-slate-800 border border-slate-700 hover:border-slate-600" onclick="cerrarModalDetalles()">Cancelar</button>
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
  notif.className = 'fixed bottom-6 right-6 z-50 px-6 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white shadow-xl animate-slide-up';
  notif.innerHTML = `<div class="flex items-center gap-3"><span class="text-green-400">✓</span><span>${mensaje}</span></div>`;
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
    @keyframes blob-slow { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(30px,-30px) scale(1.05)} 66%{transform:translate(-20px,20px) scale(0.95)} }
    @keyframes slide-up { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
    @keyframes slide-right { from{opacity:0;transform:translateX(30px)} to{opacity:1;transform:translateX(0)} }
    @keyframes fade-in { from{opacity:0} to{opacity:1} }
    @keyframes stagger { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
    @keyframes pulse-ring { 0%,100%{opacity:0.3;transform:scale(1)} 50%{opacity:0.1;transform:scale(1.15)} }
    @keyframes spin-slow { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
    @keyframes scroll-bounce { 0%,20%,50%,80%,100%{transform:translateX(-50%) translateY(0)} 40%{transform:translateX(-50%) translateY(-8px)} 60%{transform:translateX(-50%) translateY(-4px)} }
    @keyframes name-char-in { 0%{opacity:0;transform:translateY(100%)} 100%{opacity:1;transform:translateY(0)} }

    .animate-blob-slow { animation: blob-slow 20s ease-in-out infinite; }
    .animate-slide-up { animation: slide-up 0.8s ease-out forwards; opacity: 0; }
    .animate-slide-right { animation: slide-right 0.8s ease-out forwards; opacity: 0; }
    .animate-fade-in { animation: fade-in 1s ease-out forwards; opacity: 0; }
    .animate-stagger { animation: stagger 0.6s ease-out forwards; opacity: 0; }
    .animate-pulse-ring { animation: pulse-ring 4s ease-in-out infinite; }
    .animate-spin-slow { animation: spin-slow 20s linear infinite; }
    .animate-scroll-bounce { animation: scroll-bounce 2.5s ease-in-out infinite; }
    .name-char { display: inline-block; animation: name-char-in 0.6s cubic-bezier(0.16,1,0.3,1) forwards; opacity: 0; }
    .name-layer { transition: opacity 0.3s ease, transform 0.3s ease; }

    /* Grid Pattern */
    #hero-grid { background-image: linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px); background-size: 80px 80px; animation: grid-move 30s linear infinite; }
    @keyframes grid-move { 0%{background-position:0 0} 100%{background-position:80px 80px} }
    #hero-noise { background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E"); animation: noise-move 0.2s infinite; }
    @keyframes noise-move { 0%{transform:translate(0,0)} 10%{transform:translate(-5%,-10%)} 20%{transform:translate(-10%,5%)} 30%{transform:translate(5%,-10%)} 40%{transform:translate(-5%,15%)} 50%{transform:translate(-10%,5%)} 60%{transform:translate(15%,0)} 70%{transform:translate(0,10%)} 80%{transform:translate(-15%,0)} 90%{transform:translate(10%,5%)} 100%{transform:translate(5%,0)} }

    /* Product Card */
    .product-card { cursor: pointer; perspective: 1000px; }
    .product-card:focus-visible { outline: 2px solid #ef4444; outline-offset: 2px; }
    .product-card img { transition: transform 0.7s cubic-bezier(0.4,0,0.2,1); }
    .product-card:hover img { transform: scale(1.08); }

    /* Carousel Buttons */
    .carousel-btn { transition: all 0.2s ease; }
    .carousel-btn:hover { background: #1f2937; border-color: #ef4444; transform: scale(1.1); }
    .carousel-btn:focus-visible { outline: 2px solid #ef4444; outline-offset: 2px; }

    /* Progress Dots */
    .progress-dot { transition: all 0.3s cubic-bezier(0.4,0,0.2,1); }
    .progress-dot:hover { transform: scale(1.3); }

    /* Filter Tabs */
    .filter-tab { transition: all 0.2s ease; }
    .filter-tab:focus-visible { outline: 2px solid #ef4444; outline-offset: 2px; }

    /* Switch Tabs */
    .switch-tab { transition: all 0.3s cubic-bezier(0.4,0,0.2,1); }
    .switch-tab:hover:not(.bg-gradient-to-r) { border-color: #374151; }

    /* Spec Pills */
    .spec-pill { transition: all 0.2s ease; }
    .spec-pill:hover { border-color: #374151; transform: translateY(-2px); }

    /* Scrollbar Hide */
    .scrollbar-hide::-webkit-scrollbar { display: none; }
    .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }

    /* Modal */
    .modal::backdrop { background: rgba(0,0,0,0.8); backdrop-filter: blur(4px); }

    /* Reduced Motion */
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
      .name-char { animation: none; opacity: 1; }
    }
  `;
}

// --- Init ---
document.addEventListener('DOMContentLoaded', renderApp);