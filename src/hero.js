// Hero Section - Animated Product Showcase
// Inspired by shadcnspace sneaker showcase hero

import productos from './productos.js';

export function initHero() {
  const heroContainer = document.getElementById('hero-section');
  if (!heroContainer) return;

  // Get featured products (top rated/expensive from each category)
  const featuredProducts = getFeaturedProducts();
  
  heroContainer.innerHTML = `
    <section class="relative min-h-screen w-full overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-black" id="hero">
      <!-- Background Elements -->
      <div class="absolute inset-0" aria-hidden="true">
        <!-- Grid Pattern -->
        <div class="absolute inset-0 opacity-10" id="grid-pattern"></div>
        <!-- Floating Orbs -->
        <div class="absolute top-20 left-10 w-96 h-96 bg-red-600/20 rounded-full blur-3xl animate-float-1"></div>
        <div class="absolute bottom-20 right-10 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-float-2"></div>
        <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl animate-float-3"></div>
        <!-- Scanlines -->
        <div class="absolute inset-0 opacity-5" id="scanlines"></div>
      </div>

      <!-- Main Content -->
      <div class="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-20">
        <!-- Scroll Indicator -->
        <div class="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce" id="scroll-indicator">
          <svg class="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"/>
          </svg>
        </div>

        <!-- Badge -->
        <div class="mb-8 animate-slide-up delay-100" style="animation-delay: 100ms">
          <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/50 border border-slate-700 backdrop-blur-sm">
            <span class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            <span class="text-sm font-medium text-slate-300 tracking-wide uppercase">Nueva Colección 2025</span>
          </span>
        </div>

        <!-- Main Headline -->
        <div class="text-center mb-10 animate-slide-up delay-200" style="animation-delay: 200ms">
          <h1 class="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-none mb-6">
            <span class="bg-gradient-to-r from-white via-slate-200 to-white bg-clip-text text-transparent">
              Componentes
            </span>
            <br>
            <span class="bg-gradient-to-r from-red-500 via-amber-500 to-cyan-500 bg-clip-text text-transparent">
              de Alto Rendimiento
            </span>
          </h1>
          <p class="text-lg md:text-xl text-slate-400 max-w-3mx auto font-light tracking-wide">
            Los mejores componentes para tu setup gaming y trabajo profesional.<br class="hidden md:block">
            Rendimiento extremo, estética impecable.
          </p>
        </div>

        <!-- CTA Buttons -->
        <div class="flex flex-col sm:flex-row gap-4 justify-center mb-20 animate-slide-up delay-300" style="animation-delay: 300ms">
          <button 
            class="group relative px-8 py-4 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 text-white font-semibold text-lg overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(239,68,68,0.4)]"
            onclick="scrollToProducts()"
          >
            <span class="relative z-10 flex items-center gap-2">
              Explorar Catálogo
              <svg class="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6"/>
              </svg>
            </span>
            <div class="absolute inset-0 bg-gradient-to-r from-amber-500 to-red-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </button>
          <button 
            class="group relative px-8 py-4 rounded-xl bg-slate-800/50 border border-slate-700 text-white font-semibold text-lg backdrop-blur-sm transition-all duration-300 hover:border-slate-600 hover:bg-slate-800 hover:scale-105"
            onclick="scrollToCategories()"
          >
            Ver Categorías
          </button>
        </div>

        <!-- Product Showcase Carousel -->
        <div class="relative w-full max-w-7xl mx-auto animate-fade-in delay-400" style="animation-delay: 400ms" id="product-showcase">
          ${renderProductShowcase(featuredProducts)}
        </div>

        <!-- Stats Bar -->
        <div class="absolute bottom-20 w-full px-4 animate-slide-up delay-500" style="animation-delay: 500ms">
          <div class="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
            ${renderStats()}
          </div>
        </div>
      </div>
    </section>

    <style>
      @keyframes float-1 {
        0%, 100% { transform: translate(0, 0) scale(1); }
        33% { transform: translate(30px, -30px) scale(1.05); }
        66% { transform: translate(-20px, 20px) scale(0.95); }
      }
      @keyframes float-2 {
        0%, 100% { transform: translate(0, 0) scale(1); }
        33% { transform: translate(-30px, 30px) scale(1.05); }
        66% { transform: translate(20px, -20px) scale(0.95); }
      }
      @keyframes float-3 {
        0%, 100% { transform: translate(-50%, -50%) scale(1); }
        50% { transform: translate(-50%, -50%) scale(1.1); }
      }
      @keyframes slide-up {
        from { opacity: 0; transform: translateY(30px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes fade-in {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes scroll-bounce {
        0%, 20%, 50%, 80%, 100% { transform: translateX(-50%) translateY(0); }
        40% { transform: translateX(-50%) translateY(-10px); }
        60% { transform: translateX(-50%) translateY(-5px); }
      }

      .animate-float-1 { animation: float-1 20s ease-in-out infinite; }
      .animate-float-2 { animation: float-2 25s ease-in-out infinite; }
      .animate-float-3 { animation: float-3 15s ease-in-out infinite; }
      .animate-slide-up { animation: slide-up 0.8s ease-out forwards; opacity: 0; }
      .animate-fade-in { animation: fade-in 1s ease-out forwards; opacity: 0; }
      .animate-bounce { animation: scroll-bounce 2s infinite; }

      .delay-100 { animation-delay: 100ms; }
      .delay-200 { animation-delay: 200ms; }
      .delay-300 { animation-delay: 300ms; }
      .delay-400 { animation-delay: 400ms; }
      .delay-500 { animation-delay: 500ms; }

      /* Grid Pattern */
      #grid-pattern {
        background-image: 
          linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
        background-size: 60px 60px;
        animation: grid-move 20s linear infinite;
      }
      @keyframes grid-move {
        0% { background-position: 0 0; }
        100% { background-position: 60px 60px; }
      }

      /* Scanlines */
      #scanlines {
        background: repeating-linear-gradient(
          0deg,
          transparent,
          transparent 2px,
          rgba(0,0,0,0.1) 2px,
          rgba(0,0,0,0.1) 4px
        );
        animation: scanlines-move 8s linear infinite;
      }
      @keyframes scanlines-move {
        0% { background-position: 0 0; }
        100% { background-position: 0 8px; }
      }

      /* Product Card Styles */
      .product-card {
        @apply relative group cursor-pointer;
        perspective: 1000px;
      }
      .product-card-inner {
        @apply relative rounded-2xl overflow-hidden bg-slate-900/50 border border-slate-800 backdrop-blur-xl;
        transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        transform-style: preserve-3d;
      }
      .product-card:hover .product-card-inner {
        @apply border-red-500/50 shadow-[0_25px_50px_-12px_rgba(239,68,68,0.25)];
        transform: translateY(-12px) rotateX(2deg);
      }
      .product-card:hover .product-image {
        transform: scale(1.08);
      }
      .product-card:hover .product-glow {
        @apply opacity-100;
      }
      .product-image {
        @apply w-full h-64 object-contain p-6 transition-transform duration-700 ease-out;
      }
      .product-glow {
        @apply absolute inset-0 bg-gradient-to-t from-red-500/20 via-transparent to-transparent opacity-0 transition-opacity duration-500 pointer-events-none;
      }
      .product-badge {
        @apply absolute top-4 left-4 z-10 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm;
        transition: all 0.3s ease;
      }
      .product-info {
        @apply p-6 pt-0;
      }
      .product-category {
        @apply text-xs font-semibold tracking-wider uppercase mb-2;
      }
      .product-name {
        @apply text-lg font-bold text-white mb-1 truncate;
      }
      .product-price {
        @apply text-xl font-bold bg-gradient-to-r from-amber-400 to-red-400 bg-clip-text text-transparent;
      }
      .product-specs {
        @apply mt-4 flex flex-wrap gap-2;
      }
      .spec-tag {
        @apply px-2 py-1 text-xs rounded bg-slate-800 border border-slate-700 text-slate-400;
      }

      /* Carousel */
      .showcase-track {
        @apply flex gap-6 overflow-x-auto scrollbar-hide pb-4;
        scroll-snap-type: x mandatory;
        -webkit-overflow-scrolling: touch;
      }
      .showcase-track::-webkit-scrollbar { display: none; }
      .product-card { 
        @apply min-w-[280px] max-w-[320px] flex-shrink-0; 
        scroll-snap-align: start;
      }
      
      .nav-btn {
        @apply absolute top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-slate-900/80 border border-slate-700 
               flex items-center justify-center text-slate-300 hover:text-white hover:border-slate-600 
               hover:bg-slate-800 transition-all duration-300 backdrop-blur-sm;
      }
      .nav-btn:hover { @apply scale-110 shadow-lg shadow-red-500/20; }
      .nav-prev { left: -20px; }
      .nav-next { right: -20px; }
      @media (max-width: 768px) {
        .nav-prev { left: -10px; }
        .nav-next { right: -10px; }
      }

      /* Stats */
      .stat-card {
        @apply relative p-6 rounded-2xl bg-slate-900/50 border border-slate-800 backdrop-blur-sm 
               transition-all duration-300 hover:border-slate-700 hover:bg-slate-900;
      }
      .stat-card::before {
        content: '';
        @apply absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-amber-500 rounded-t-2xl;
        opacity: 0;
        transition: opacity 0.3s ease;
      }
      .stat-card:hover::before { opacity: 1; }
      .stat-number {
        @apply text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent;
      }
      .stat-label {
        @apply text-sm text-slate-400 mt-1 font-medium;
      }

      /* Reduced Motion */
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      }
    </style>
  `;

  // Initialize interactions
  initCarousel();
  initParallax();
  initProductCardEffects();
}

function getFeaturedProducts() {
  // Get top product from each category (by price as proxy for "premium")
  const categories = [...new Set(productos.map(p => p.category))];
  return categories.map(catId => {
    const catProducts = productos.filter(p => p.category === catId);
    return catProducts.reduce((max, p) => p.price > max.price ? p : max, catProducts[0]);
  }).slice(0, 8); // Limit to 8 for carousel
}

function renderProductShowcase(products) {
  return `
    <div class="relative">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-2xl font-bold text-white">Productos Destacados</h2>
        <div class="flex items-center gap-2 text-slate-400 text-sm">
          <span>Arrastra o usa las flechas</span>
          <svg class="w-4 h-4 animate-ping" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
        </div>
      </div>
      <div class="relative">
        <button class="nav-btn nav-prev" id="carousel-prev" aria-label="Producto anterior">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
          </svg>
        </button>
        <div class="showcase-track" id="showcase-track">
          ${products.map((product, index) => renderProductCard(product, index)).join('')}
        </div>
        <button class="nav-btn nav-next" id="carousel-next" aria-label="Siguiente producto">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
        </button>
      </div>
      <!-- Scroll Progress -->
      <div class="h-1 bg-slate-800 rounded-full mt-4 overflow-hidden">
        <div class="h-full bg-gradient-to-r from-red-500 to-amber-500" id="scroll-progress" style="width: 0%"></div>
      </div>
    </div>
  `;
}

function renderProductCard(product, index) {
  const categoryNames = {
    1: 'Procesadores', 2: 'Refrigeración', 3: 'Placas Base', 4: 'Memoria RAM',
    5: 'Almacenamiento', 6: 'Tarjetas Gráficas', 7: 'Fuentes', 8: 'Monitores',
    9: 'Ratones', 10: 'Teclados', 11: 'Gabinetes'
  };
  
  const categoryColor = {
    1: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    2: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    3: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    4: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
    5: 'bg-green-500/20 text-green-400 border-green-500/30',
    6: 'bg-red-500/20 text-red-400 border-red-500/30',
    7: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    8: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
    9: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    10: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
    11: 'bg-slate-500/20 text-slate-400 border-slate-500/30'
  };

  const badgeClass = categoryColor[product.category] || categoryColor[1];
  const specs = extractSpecs(product);

  return `
    <article class="product-card" data-index="${index}" tabindex="0" role="button" aria-label="${product.nombre}">
      <div class="product-card-inner">
        <div class="product-glow"></div>
        <span class="product-badge ${badgeClass}">${categoryNames[product.category]}</span>
        <figure class="relative overflow-hidden">
          <img 
            src="/img/productos2${product.img}" 
            alt="${product.nombre}" 
            class="product-image"
            loading="lazy"
            onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 200 200%22%3E%3Crect fill=%22%231e293b%22 width=%22200%22 height=%22200%22/%3E%3Ctext fill=%22%23475569%22 font-size=%2214%22 x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22%3EImagen no disponible%3C/text%3E%3C/svg%3E'"
          >
        </figure>
        <div class="product-info">
          <p class="product-category text-slate-400">${categoryNames[product.category]}</p>
          <h3 class="product-name">${product.nombre}</h3>
          <p class="product-price">$${product.price.toFixed(2)}</p>
          <div class="product-specs">
            ${specs.map(spec => `<span class="spec-tag">${spec}</span>`).join('')}
          </div>
        </div>
      </div>
    </article>
  `;
}

function extractSpecs(product) {
  const specs = [];
  const desc = product.description.toLowerCase();
  
  // Extract key specs from description
  if (desc.includes('núcleos') || desc.includes('cores') || desc.includes('core')) {
    const match = desc.match(/(\d+)\s*(núcleos|core)/i);
    if (match) specs.push(`${match[1]} Núcleos`);
  }
  if (desc.includes('hilos') || desc.includes('threads') || desc.includes('thread')) {
    const match = desc.match(/(\d+)\s*(hilos|threads)/i);
    if (match) specs.push(`${match[1]} Hilos`);
  }
  if (desc.includes('ghz')) {
    const match = desc.match(/(\d+\.?\d*)\s*ghz/i);
    if (match) specs.push(`${match[1]} GHz`);
  }
  if (desc.includes('gb') && !desc.includes('gbps')) {
    const match = desc.match(/(\d+)\s*gb/i);
    if (match) specs.push(`${match[1]} GB`);
  }
  if (desc.includes('tb')) {
    const match = desc.match(/(\d+)\s*tb/i);
    if (match) specs.push(`${match[1]} TB`);
  }
  if (desc.includes('hz') && !desc.includes('ghz')) {
    const match = desc.match(/(\d+)\s*hz/i);
    if (match) specs.push(`${match[1]} Hz`);
  }
  if (desc.includes('w') && (desc.includes('tdp') || desc.includes('vatios') || desc.includes('watts'))) {
    const match = desc.match(/(\d+)\s*w/i);
    if (match) specs.push(`${match[1]}W TDP`);
  }
  if (desc.includes('rgb')) specs.push('RGB');
  if (desc.includes('liquido') || desc.includes('liquid') || desc.includes('water')) specs.push('Líquido');
  if (desc.includes('nvme')) specs.push('NVMe');
  if (desc.includes('ddr4') || desc.includes('ddr5')) {
    const match = desc.match(/ddr[45]/i);
    if (match) specs.push(match[0].toUpperCase());
  }

  // Fallback: use price tier
  if (specs.length === 0) {
    if (product.price > 500) specs.push('Gama Alta');
    else if (product.price > 200) specs.push('Gama Media');
    else specs.push('Gama Entrada');
  }

  return specs.slice(0, 3);
}

function renderStats() {
  const stats = [
    { value: productos.length, label: 'Productos' },
    { value: 11, label: 'Categorías' },
    { value: '4.9', label: 'Valoración' },
    { value: '24h', label: 'Envío Rápido' }
  ];
  return stats.map((stat, i) => `
    <div class="stat-card text-center" style="animation-delay: ${500 + i * 100}ms">
      <div class="stat-number">${stat.value}</div>
      <div class="stat-label">${stat.label}</div>
    </div>
  `).join('');
}

function initCarousel() {
  const track = document.getElementById('showcase-track');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const progress = document.getElementById('scroll-progress');

  if (!track || !prevBtn || !nextBtn) return;

  const scrollAmount = 340; // card width + gap

  prevBtn.addEventListener('click', () => {
    track.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
  });

  nextBtn.addEventListener('click', () => {
    track.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  });

  // Update progress bar
  track.addEventListener('scroll', () => {
    const maxScroll = track.scrollWidth - track.clientWidth;
    const percentage = (track.scrollLeft / maxScroll) * 100;
    if (progress) progress.style.width = `${percentage}%`;
    
    // Update button states
    prevBtn.style.opacity = track.scrollLeft > 10 ? '1' : '0.5';
    prevBtn.style.pointerEvents = track.scrollLeft > 10 ? 'auto' : 'none';
    nextBtn.style.opacity = track.scrollLeft < maxScroll - 10 ? '1' : '0.5';
    nextBtn.style.pointerEvents = track.scrollLeft < maxScroll - 10 ? 'auto' : 'none';
  });

  // Keyboard navigation
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') track.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    if (e.key === 'ArrowRight') track.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  });

  // Touch/swipe support
  let startX = 0;
  track.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', (e) => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      track.scrollBy({ left: diff > 0 ? scrollAmount : -scrollAmount, behavior: 'smooth' });
    }
  }, { passive: true });

  // Initial button state
  prevBtn.style.opacity = '0.5';
  prevBtn.style.pointerEvents = 'none';
}

function initParallax() {
  const hero = document.getElementById('hero');
  const orbs = hero?.querySelectorAll('.animate-float-1, .animate-float-2, .animate-float-3');
  const gridPattern = document.getElementById('grid-pattern');
  
  if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let ticking = false;
  hero.addEventListener('mousemove', (e) => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const rect = hero.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      
      orbs?.forEach((orb, i) => {
        const factor = (i + 1) * 15;
        orb.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
      });
      
      if (gridPattern) {
        gridPattern.style.transform = `translate(${x * 30}px, ${y * 30}px)`;
      }
      ticking = false;
    });
  });
}

function initProductCardEffects() {
  const cards = document.querySelectorAll('.product-card');
  
  cards.forEach(card => {
    const inner = card.querySelector('.product-card-inner');
    if (!inner) return;

    card.addEventListener('mousemove', (e) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      
      inner.style.transform = `
        perspective(1000px)
        rotateY(${x * 8}deg)
        rotateX(${-y * 8}deg)
        translateY(-12px)
      `;
    });

    card.addEventListener('mouseleave', () => {
      inner.style.transform = 'perspective(1000px) rotateY(0) rotateX(0) translateY(0)';
    });

    // Click to view details
    card.addEventListener('click', () => {
      const index = parseInt(card.dataset.index);
      const featuredProducts = getFeaturedProducts();
      const product = featuredProducts[index];
      if (product) {
        const productIndex = productos.findIndex(p => p.nombre === product.nombre);
        if (productIndex !== -1 && window.abrirModalDetalles) {
          window.abrirModalDetalles(productIndex);
        }
      }
    });

    // Keyboard accessibility
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });
  });
}

// Global scroll functions
window.scrollToProducts = function() {
  const productsSection = document.getElementById('products-grid');
  if (productsSection) {
    productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

window.scrollToCategories = function() {
  const categoriesDropdown = document.querySelector('#categorias-list a');
  if (categoriesDropdown) {
    categoriesDropdown.click();
    const productsSection = document.getElementById('products-grid');
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
};

// Export for manual initialization if needed
export default { initHero };