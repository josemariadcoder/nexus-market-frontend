/* ==========================================
   NEXUSMARKET MAIN APPLICATION CONTROLLER
   ================================---------- */

class App {
    constructor() {
        this.currentView = 'home';
        this.cart = JSON.parse(localStorage.getItem('nexus_cart')) || [];
        this.wishlist = JSON.parse(localStorage.getItem('nexus_wishlist')) || [];
        this.orders = JSON.parse(localStorage.getItem('nexus_orders')) || [];
        this.recentlyViewed = JSON.parse(localStorage.getItem('nexus_recent')) || [];
        this.searchQuery = '';
        this.selectedCategory = 'all';
        this.catalogFilters = {
            minPrice: '',
            maxPrice: '',
            minRating: 0,
            category: 'all',
            sort: 'popular'
        };

        this.initTheme();
        this.initEventListeners();
        this.renderCategoriesList();
        this.switchView('home');
        this.updateCartCount();
        this.updateWishlistCount();
        this.updateBudgetBadge();
    }

    initTheme() {
        const savedTheme = localStorage.getItem('nexus_theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        const themeBtnIcon = document.querySelector('#theme-toggle i');
        if (themeBtnIcon) {
            themeBtnIcon.className = savedTheme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
        }
    }

    toggleTheme() {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('nexus_theme', next);
        const themeBtnIcon = document.querySelector('#theme-toggle i');
        if (themeBtnIcon) {
            themeBtnIcon.className = next === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
        }
        this.showToast(`Switched to ${next} mode`, 'success');
    }

    initEventListeners() {
        document.getElementById('theme-toggle').addEventListener('click', () => this.toggleTheme());

        const searchInput = document.getElementById('header-search-input');
        const searchBtn = document.getElementById('header-search-btn');
        const categorySelect = document.getElementById('header-category-select');

        searchBtn.addEventListener('click', () => {
            this.searchQuery = searchInput.value.trim();
            this.selectedCategory = categorySelect.value;
            this.switchView('catalog');
        });

        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchQuery = searchInput.value.trim();
                this.selectedCategory = categorySelect.value;
                this.switchView('catalog');
            }
        });
    }

    renderCategoriesList() {
        const navList = document.getElementById('nav-categories-list');
        const headerSelect = document.getElementById('header-category-select');

        let navHtml = `<li><a href="#" onclick="app.filterByCategory('all')"><i class="fa-solid fa-border-all" style="margin-right: 8px; color: var(--primary);"></i> All Categories</a></li>`;
        let selectHtml = `<option value="all">All Categories</option>`;

        CATEGORIES.forEach(cat => {
            navHtml += `<li><a href="#" onclick="app.filterByCategory('${cat}')">${cat}</a></li>`;
            selectHtml += `<option value="${cat}">${cat}</option>`;
        });

        if (navList) navList.innerHTML = navHtml;
        if (headerSelect) headerSelect.innerHTML = selectHtml;
    }

    filterByCategory(category) {
        this.selectedCategory = category;
        this.catalogFilters.category = category;
        this.switchView('catalog');
    }

    switchView(viewName, param = null) {
        this.currentView = viewName;
        window.scrollTo(0, 0);
        const main = document.getElementById('main-content');

        // Update active nav links
        document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));

        switch(viewName) {
            case 'home':
                main.innerHTML = this.renderHomeView();
                break;
            case 'catalog':
                main.innerHTML = this.renderCatalogView();
                this.initCatalogEventListeners();
                break;
            case 'details':
                main.innerHTML = this.renderProductDetailsView(param);
                this.addToRecentlyViewed(param);
                break;
            case 'wishlist':
                main.innerHTML = this.renderWishlistView();
                break;
            case 'budget':
                main.innerHTML = this.renderBudgetView();
                this.initBudgetEventListeners();
                break;
            case 'guide':
                main.innerHTML = this.renderSpendingGuideView();
                break;
            case 'external-search':
                main.innerHTML = this.renderExternalSearchView();
                break;
            case 'dashboard':
                main.innerHTML = this.renderDashboardView('profile');
                break;
            case 'checkout':
                main.innerHTML = this.renderCheckoutView();
                break;
            default:
                main.innerHTML = this.renderHomeView();
        }
    }

    showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let icon = 'fa-circle-check';
        if (type === 'error') icon = 'fa-circle-exclamation';
        if (type === 'warning') icon = 'fa-triangle-exclamation';

        toast.innerHTML = `
            <i class="fa-solid ${icon}" style="font-size: 1.25rem;"></i>
            <div style="flex: 1; font-weight: 600; font-size: 0.95rem;">${message}</div>
        `;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    getFallbackImage(name) {
        const label = encodeURIComponent((name || 'Product').slice(0, 22));
        return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 600 600'><rect width='600' height='600' fill='%234f46e5'/><text x='50%25' y='48%25' dominant-baseline='middle' text-anchor='middle' fill='white' font-family='sans-serif' font-size='28' font-weight='bold'>NexusMarket</text><text x='50%25' y='56%25' dominant-baseline='middle' text-anchor='middle' fill='%23e0e7ff' font-family='sans-serif' font-size='20'>${label}</text></svg>`;
    }

    // --- HOME VIEW ---
    renderHomeView() {
        const featured = PRODUCTS.slice(0, 8);
        const deals = PRODUCTS.filter(p => p.oldPrice > p.price).slice(0, 8);

        return `
            <div class="container">
                <!-- Hero Section -->
                <section class="hero-section">
                    <div class="hero-content">
                        <h1>Next-Gen Shopping & <span>Smart Budgeting</span></h1>
                        <p>Explore elite electronics, fashion, home goods, and intelligent financial tools designed for modern digital lifestyle.</p>
                        <div class="hero-buttons">
                            <button class="btn btn-primary" onclick="app.switchView('catalog')">
                                Explore Catalog <i class="fa-solid fa-arrow-right"></i>
                            </button>
                            <button class="btn btn-outline" onclick="app.switchView('budget')">
                                Budget Planner <i class="fa-solid fa-wallet"></i>
                            </button>
                        </div>
                    </div>
                    <div class="hero-image-slider">
                        <img src="${PRODUCTS[0].image}" alt="Hero Featured" onerror="this.onerror=null;this.src=app.getFallbackImage('Nexus X1 Pro');">
                        <div class="discount-tag">Save Up to 25%</div>
                    </div>
                </section>

                <!-- Categories Quick Grid -->
                <section style="margin-bottom: 3rem;">
                    <div class="section-header">
                        <h2 class="section-title"><i class="fa-solid fa-shapes"></i> Shop By Category</h2>
                        <button class="btn btn-outline btn-sm" onclick="app.switchView('catalog')">View All</button>
                    </div>
                    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 1rem;">
                        ${CATEGORIES.slice(0, 8).map(cat => `
                            <div onclick="app.filterByCategory('${cat}')" style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.25rem; text-align: center; cursor: pointer; transition: var(--transition);">
                                <div style="font-size: 1.75rem; color: var(--primary); margin-bottom: 0.5rem;"><i class="fa-solid fa-tag"></i></div>
                                <div style="font-weight: 600; font-size: 0.9rem;">${cat}</div>
                            </div>
                        `).join('')}
                    </div>
                </section>

                <!-- Featured Products -->
                <section style="margin-bottom: 3rem;">
                    <div class="section-header">
                        <h2 class="section-title"><i class="fa-solid fa-star"></i> Featured Products</h2>
                        <button class="btn btn-outline btn-sm" onclick="app.switchView('catalog')">View All (${PRODUCTS.length})</button>
                    </div>
                    <div class="product-grid">
                        ${featured.map(p => this.renderProductCard(p)).join('')}
                    </div>
                </section>

                <!-- Hot Deals -->
                <section style="margin-bottom: 3rem;">
                    <div class="section-header">
                        <h2 class="section-title"><i class="fa-solid fa-fire" style="color: var(--danger);"></i> Special Discount Deals</h2>
                    </div>
                    <div class="product-grid">
                        ${deals.map(p => this.renderProductCard(p)).join('')}
                    </div>
                </section>
            </div>
        `;
    }

    renderProductCard(product) {
        const isWishlisted = this.wishlist.some(id => id === product.id);
        const discountPct = product.oldPrice > product.price ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;

        return `
            <div class="product-card">
                <div class="product-thumb" onclick="app.switchView('details', ${product.id})">
                    <img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.onerror=null;this.src=app.getFallbackImage(this.alt);">
                    <div class="product-badges">
                        ${discountPct > 0 ? `<span class="badge-discount">-${discountPct}%</span>` : ''}
                        <span class="badge-stock ${product.stock ? '' : 'out'}">${product.stock ? 'In Stock' : 'Out of Stock'}</span>
                    </div>
                    <button class="wishlist-btn ${isWishlisted ? 'active' : ''}" onclick="event.stopPropagation(); app.toggleWishlist(${product.id})" title="Wishlist">
                        <i class="fa-solid fa-heart"></i>
                    </button>
                </div>
                <div class="product-info">
                    <div class="product-category">${product.category}</div>
                    <h3 class="product-name" onclick="app.switchView('details', ${product.id})">${product.name}</h3>
                    <div class="product-rating">
                        <i class="fa-solid fa-star"></i> ${product.rating} <span>(${product.reviews})</span>
                    </div>
                    <div class="product-price-row">
                        <span class="current-price">$${product.price.toFixed(2)}</span>
                        ${product.oldPrice > product.price ? `<span class="old-price">$${product.oldPrice.toFixed(2)}</span>` : ''}
                    </div>
                    <div class="product-card-actions">
                        <button class="btn btn-outline btn-sm" onclick="comparison.openComparisonModal(${product.id})">
                            <i class="fa-solid fa-scale-balanced"></i> Compare
                        </button>
                        <button class="btn btn-primary btn-sm" onclick="cart.addItem(${product.id})">
                            <i class="fa-solid fa-cart-plus"></i> Add
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // --- CATALOG VIEW ---
    renderCatalogView() {
        return `
            <div class="container">
                <div class="catalog-header-bar">
                    <h1 style="font-size: 1.5rem; font-weight: 700;">Product Catalog</h1>
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <span id="catalog-count-label" style="font-size: 0.9rem; color: var(--text-muted);">Showing products</span>
                        <select id="catalog-sort-select" class="sort-select">
                            <option value="popular">Sort by: Popularity</option>
                            <option value="price-asc">Price: Low to High</option>
                            <option value="price-desc">Price: High to Low</option>
                            <option value="rating">Highest Rated</option>
                            <option value="newest">Newest Additions</option>
                        </select>
                    </div>
                </div>

                <div class="catalog-layout">
                    <!-- Filters Sidebar -->
                    <aside class="filter-sidebar">
                        <div class="filter-group">
                            <h3>Category</h3>
                            <div class="checkbox-list" id="filter-categories-list">
                                <label class="checkbox-label">
                                    <input type="radio" name="cat-filter" value="all" ${this.catalogFilters.category === 'all' ? 'checked' : ''} onchange="app.updateFilter('category', 'all')"> All Categories
                                </label>
                                ${CATEGORIES.map(cat => `
                                    <label class="checkbox-label">
                                        <input type="radio" name="cat-filter" value="${cat}" ${this.catalogFilters.category === cat ? 'checked' : ''} onchange="app.updateFilter('category', '${cat}')"> ${cat}
                                    </label>
                                `).join('')}
                            </div>
                        </div>

                        <div class="filter-group">
                            <h3>Price Range ($)</h3>
                            <div class="price-inputs">
                                <input type="number" id="filter-min-price" placeholder="Min" value="${this.catalogFilters.minPrice}" oninput="app.updateFilter('minPrice', this.value)">
                                <span>-</span>
                                <input type="number" id="filter-max-price" placeholder="Max" value="${this.catalogFilters.maxPrice}" oninput="app.updateFilter('maxPrice', this.value)">
                            </div>
                        </div>

                        <div class="filter-group">
                            <h3>Minimum Rating</h3>
                            <div class="checkbox-list">
                                ${[4.5, 4.0, 3.5, 0].map(rating => `
                                    <label class="checkbox-label">
                                        <input type="radio" name="rating-filter" value="${rating}" ${this.catalogFilters.minRating === rating ? 'checked' : ''} onchange="app.updateFilter('minRating', ${rating})"> 
                                        ${rating === 0 ? 'All Ratings' : `${rating} & above <i class="fa-solid fa-star" style="color: var(--accent);"></i>`}
                                    </label>
                                `).join('')}
                            </div>
                        </div>

                        <button class="btn btn-outline" style="width: 100%; margin-top: 1rem;" onclick="app.resetFilters()">Reset Filters</button>
                    </aside>

                    <!-- Catalog Grid -->
                    <main>
                        <div id="catalog-product-grid" class="product-grid">
                            <!-- Rendered via JS -->
                        </div>
                    </main>
                </div>
            </div>
        `;
    }

    initCatalogEventListeners() {
        const sortSelect = document.getElementById('catalog-sort-select');
        if (sortSelect) {
            sortSelect.value = this.catalogFilters.sort;
            sortSelect.addEventListener('change', (e) => {
                this.catalogFilters.sort = e.target.value;
                this.renderCatalogProducts();
            });
        }
        this.renderCatalogProducts();
    }

    updateFilter(type, value) {
        this.catalogFilters[type] = value;
        this.renderCatalogProducts();
    }

    resetFilters() {
        this.catalogFilters = {
            minPrice: '',
            maxPrice: '',
            minRating: 0,
            category: 'all',
            sort: 'popular'
        };
        this.searchQuery = '';
        this.switchView('catalog');
    }

    renderCatalogProducts() {
        const grid = document.getElementById('catalog-product-grid');
        const countLabel = document.getElementById('catalog-count-label');
        if (!grid) return;

        let filtered = PRODUCTS.filter(p => {
            // Search query filter
            if (this.searchQuery) {
                const query = this.searchQuery.toLowerCase();
                const matchName = p.name.toLowerCase().includes(query);
                const matchBrand = p.brand.toLowerCase().includes(query);
                const matchCat = p.category.toLowerCase().includes(query);
                if (!matchName && !matchBrand && !matchCat) return false;
            }

            // Category filter
            if (this.catalogFilters.category !== 'all' && p.category !== this.catalogFilters.category) {
                return false;
            }

            // Min Price
            if (this.catalogFilters.minPrice !== '' && p.price < Number(this.catalogFilters.minPrice)) {
                return false;
            }

            // Max Price
            if (this.catalogFilters.maxPrice !== '' && p.price > Number(this.catalogFilters.maxPrice)) {
                return false;
            }

            // Min Rating
            if (p.rating < this.catalogFilters.minRating) {
                return false;
            }

            return true;
        });

        // Sorting
        const sort = this.catalogFilters.sort;
        if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
        else if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
        else if (sort === 'rating') filtered.sort((a, b) => b.rating - a.rating);
        else if (sort === 'newest') filtered.sort((a, b) => b.id - a.id);
        else filtered.sort((a, b) => b.reviews - a.reviews); // popular

        if (countLabel) countLabel.innerText = `Showing ${filtered.length} products`;

        if (filtered.length === 0) {
            grid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 2rem; background: var(--bg-card); border-radius: var(--radius-lg); border: 1px solid var(--border-color);">
                    <i class="fa-solid fa-box-open" style="font-size: 3rem; color: var(--text-light); margin-bottom: 1rem;"></i>
                    <h3 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 0.5rem;">No products found</h3>
                    <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Try a different search or adjust your filter criteria.</p>
                    <button class="btn btn-primary" onclick="app.resetFilters()">Reset All Filters</button>
                </div>
            `;
            return;
        }

        grid.innerHTML = filtered.map(p => this.renderProductCard(p)).join('');
    }

    // --- PRODUCT DETAILS VIEW ---
    renderProductDetailsView(productId) {
        const product = PRODUCTS.find(p => p.id === productId) || PRODUCTS[0];
        const similar = PRODUCTS.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);

        return `
            <div class="container">
                <div class="product-details-container">
                    <div class="product-gallery">
                        <div class="main-image-display">
                            <img src="${product.image}" alt="${product.name}" id="main-detail-img" onerror="this.onerror=null;this.src=app.getFallbackImage(this.alt);">
                        </div>
                    </div>

                    <div class="product-info-col">
                        <div class="product-brand-tag">${product.brand} &bull; ${product.category}</div>
                        <h1>${product.name}</h1>
                        <div class="product-rating" style="margin-bottom: 1rem;">
                            <i class="fa-solid fa-star"></i> ${product.rating} <span>(${product.reviews} customer reviews)</span>
                        </div>
                        <div class="product-price-row" style="margin-bottom: 1.5rem;">
                            <span class="current-price" style="font-size: 2rem;">$${product.price.toFixed(2)}</span>
                            ${product.oldPrice > product.price ? `<span class="old-price" style="font-size: 1.25rem;">$${product.oldPrice.toFixed(2)}</span>` : ''}
                        </div>
                        <p style="color: var(--text-muted); margin-bottom: 1.5rem;">${product.description}</p>
                        
                        <div class="product-specs-list">
                            ${Object.entries(product.specifications).map(([key, val]) => `
                                <div class="spec-item">
                                    <strong>${key.toUpperCase()}:</strong> ${val}
                                </div>
                            `).join('')}
                        </div>

                        <div class="quantity-action-row">
                            <div class="quantity-selector">
                                <button class="qty-btn" onclick="app.adjustDetailQty(-1)">-</button>
                                <input type="text" id="detail-qty-input" value="1" readonly>
                                <button class="qty-btn" onclick="app.adjustDetailQty(1)">+</button>
                            </div>
                            <button class="btn btn-primary" style="flex: 1;" onclick="cart.addItem(${product.id}, Number(document.getElementById('detail-qty-input').value))">
                                <i class="fa-solid fa-cart-plus"></i> Add to Cart
                            </button>
                            <button class="btn btn-outline" onclick="app.toggleWishlist(${product.id})" title="Wishlist">
                                <i class="fa-solid fa-heart"></i>
                            </button>
                        </div>

                        <div style="display: flex; gap: 1rem; margin-top: 1rem;">
                            <button class="btn btn-outline" style="flex: 1;" onclick="comparison.openComparisonModal(${product.id})">
                                <i class="fa-solid fa-scale-balanced"></i> Compare Retailer Prices
                            </button>
                            <button class="btn btn-primary" style="flex: 1; background: var(--success);" onclick="cart.addItem(${product.id}, 1); app.proceedToCheckout();">
                                Buy Now
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Similar Products -->
                <section style="margin-top: 4rem;">
                    <h2 class="section-title"><i class="fa-solid fa-layer-group"></i> Similar Products You May Like</h2>
                    <div class="product-grid" style="margin-top: 1.5rem;">
                        ${similar.map(p => this.renderProductCard(p)).join('')}
                    </div>
                </section>
            </div>
        `;
    }

    adjustDetailQty(change) {
        const input = document.getElementById('detail-qty-input');
        if (!input) return;
        let qty = Number(input.value) + change;
        if (qty < 1) qty = 1;
        if (qty > 10) qty = 10;
        input.value = qty;
    }

    addToRecentlyViewed(productId) {
        if (!productId) return;
        this.recentlyViewed = this.recentlyViewed.filter(id => id !== productId);
        this.recentlyViewed.unshift(productId);
        if (this.recentlyViewed.length > 10) this.recentlyViewed.pop();
        localStorage.setItem('nexus_recent', JSON.stringify(this.recentlyViewed));
    }

    // --- WISHLIST VIEW ---
    renderWishlistView() {
        const wishlistedProducts = PRODUCTS.filter(p => this.wishlist.includes(p.id));

        return `
            <div class="container">
                <div class="section-header">
                    <h1 class="section-title"><i class="fa-solid fa-heart" style="color: var(--danger);"></i> Your Saved Wishlist</h1>
                    <span>${wishlistedProducts.length} items</span>
                </div>
                ${wishlistedProducts.length === 0 ? `
                    <div style="text-align: center; padding: 4rem; background: var(--bg-card); border-radius: var(--radius-lg); border: 1px solid var(--border-color);">
                        <i class="fa-solid fa-heart-crack" style="font-size: 3rem; color: var(--text-light); margin-bottom: 1rem;"></i>
                        <h3 style="font-size: 1.25font; font-weight: 700; margin-bottom: 0.5rem;">Your wishlist is empty</h3>
                        <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Save items you love while browsing our catalog.</p>
                        <button class="btn btn-primary" onclick="app.switchView('catalog')">Explore Catalog</button>
                    </div>
                ` : `
                    <div class="product-grid">
                        ${wishlistedProducts.map(p => this.renderProductCard(p)).join('')}
                    </div>
                `}
            </div>
        `;
    }

    toggleWishlist(productId) {
        const index = this.wishlist.indexOf(productId);
        if (index > -1) {
            this.wishlist.splice(index, 1);
            this.showToast('Removed item from wishlist', 'warning');
        } else {
            this.wishlist.push(productId);
            this.showToast('Added item to wishlist', 'success');
        }
        localStorage.setItem('nexus_wishlist', JSON.stringify(this.wishlist));
        this.updateWishlistCount();

        // Re-render current view if wishlist or catalog/home
        if (this.currentView === 'wishlist') {
            document.getElementById('main-content').innerHTML = this.renderWishlistView();
        } else {
            // Update wishlist button state in current view
            const btn = document.querySelector(`[onclick*="app.toggleWishlist(${productId})"]`);
            if (btn) btn.classList.toggle('active', !index > -1);
        }
    }

    updateWishlistCount() {
        const badge = document.getElementById('wishlist-count');
        if (badge) badge.innerText = this.wishlist.length;
    }

    // --- BUDGET PLANNER VIEW ---
    renderBudgetView() {
        const metrics = budgetManager.calculateMetrics();

        return `
            <div class="container">
                <div class="section-header">
                    <h1 class="section-title"><i class="fa-solid fa-wallet"></i> Professional Budget Planner</h1>
                    <button class="btn btn-outline btn-sm" onclick="app.switchView('guide')">View Spending Guide</button>
                </div>

                <div class="budget-grid">
                    <div class="budget-card">
                        <h2 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 1.5rem;">Configure Monthly Financial Plan</h2>
                        <form id="budget-form">
                            <div class="form-group">
                                <label>Monthly Income ($)</label>
                                <input type="number" id="b-income" value="${metrics.income}">
                            </div>
                            <div class="form-group">
                                <label>Housing Budget ($)</label>
                                <input type="number" id="b-housing" value="${metrics.housing}">
                            </div>
                            <div class="form-group">
                                <label>Food & Groceries ($)</label>
                                <input type="number" id="b-food" value="${metrics.food}">
                            </div>
                            <div class="form-group">
                                <label>Transportation Budget ($)</label>
                                <input type="number" id="b-transport" value="${metrics.transport}">
                            </div>
                            <div class="form-group">
                                <label>Entertainment Budget ($)</label>
                                <input type="number" id="b-entertainment" value="${metrics.entertainment}">
                            </div>
                            <div class="form-group">
                                <label>Shopping Budget ($)</label>
                                <input type="number" id="b-shopping" value="${metrics.shopping}">
                            </div>
                            <div class="form-group">
                                <label>Savings Target ($)</label>
                                <input type="number" id="b-savings" value="${metrics.savings}">
                            </div>
                            <div class="form-group">
                                <label>Other Expenses ($)</label>
                                <input type="number" id="b-other" value="${metrics.other}">
                            </div>
                            <button type="button" class="btn btn-primary" style="width: 100%;" onclick="app.saveBudgetFromForm()">Save Budget Plan</button>
                        </form>
                    </div>

                    <div class="budget-card" style="height: fit-content;">
                        <h2 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 1.5rem;">Financial Breakdown & Summary</h2>
                        <div style="display: flex; flex-direction: column; gap: 1rem;">
                            <div class="budget-summary-row">
                                <span>Total Income:</span>
                                <strong>$${metrics.income.toLocaleString()}</strong>
                            </div>
                            <div class="budget-summary-row">
                                <span>Total Planned Expenses:</span>
                                <strong>$${metrics.totalExpenses.toLocaleString()}</strong>
                            </div>
                            <div class="budget-summary-row">
                                <span>Percentage of Income Spent:</span>
                                <strong>${metrics.spentPercentage}%</strong>
                            </div>
                            <div class="budget-summary-row highlight">
                                <span>Remaining Money:</span>
                                <span style="color: ${metrics.remaining >= 0 ? 'var(--success)' : 'var(--danger)'};">$${metrics.remaining.toLocaleString()}</span>
                            </div>
                        </div>

                        <div style="margin-top: 2rem; background: var(--bg-subtle); padding: 1.5rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
                            <h3 style="font-size: 1rem; font-weight: 700; margin-bottom: 0.75rem;"><i class="fa-solid fa-bag-shopping"></i> Shopping Allowance Status</h3>
                            <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 0.5rem;">Allocated Shopping Budget: <strong>$${metrics.shopping}</strong></p>
                            <p style="font-size: 0.9rem; color: var(--text-muted);">Current Cart Total: <strong>$${cart.calculateTotal().toFixed(2)}</strong></p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    initBudgetEventListeners() {
        // Auto live calculation or save trigger
    }

    saveBudgetFromForm() {
        const newValues = {
            income: document.getElementById('b-income').value,
            housing: document.getElementById('b-housing').value,
            food: document.getElementById('b-food').value,
            transport: document.getElementById('b-transport').value,
            entertainment: document.getElementById('b-entertainment').value,
            shopping: document.getElementById('b-shopping').value,
            savings: document.getElementById('b-savings').value,
            other: document.getElementById('b-other').value
        };
        budgetManager.updateBudget(newValues);
        this.showToast('Budget plan updated & saved successfully!', 'success');
        this.updateBudgetBadge();
        this.switchView('budget');
    }

    updateBudgetBadge() {
        const badge = document.getElementById('budget-status-badge');
        if (badge) {
            badge.innerText = `$${budgetManager.budget.shopping} Shop`;
        }
    }

    // --- SPENDING GUIDE VIEW ---
    renderSpendingGuideView() {
        const comparison = budgetManager.compareWithGuide();

        return `
            <div class="container">
                <div class="section-header">
                    <h1 class="section-title"><i class="fa-solid fa-compass"></i> Educational Spending Guide</h1>
                    <button class="btn btn-outline btn-sm" onclick="app.switchView('budget')">Edit Budget Planner</button>
                </div>
                <p style="color: var(--text-muted); margin-bottom: 2rem;">
                    Compare your planned monthly expenses with general educational budgeting guidelines. These ranges are provided for informational and educational purposes, not financial advice.
                </p>

                <div style="display: flex; flex-direction: column; gap: 1.5rem;">
                    ${Object.entries(comparison).map(([key, item]) => `
                        <div class="guide-card" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1.5rem;">
                            <div style="flex: 1; min-width: 240px;">
                                <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 0.25rem;">${item.label}</h3>
                                <p style="font-size: 0.85rem; color: var(--text-muted);">Recommended Range: <strong>${item.min}% - ${item.max}%</strong> of Income</p>
                            </div>
                            <div style="text-align: right; min-width: 180px;">
                                <div style="font-size: 1.1rem; font-weight: 800;">$${item.amount.toLocaleString()} (${item.userPct}%)</div>
                                <span style="font-size: 0.8rem; font-weight: 600; padding: 0.2rem 0.6rem; border-radius: var(--radius-full); background: ${item.status === 'optimal' ? 'var(--primary-light)' : 'var(--bg-subtle)'}; color: ${item.status === 'above' ? 'var(--danger)' : (item.status === 'below' ? 'var(--warning)' : 'var(--primary)')};">
                                    ${item.message}
                                </span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // --- EXTERNAL SEARCH VIEW ---
    renderExternalSearchView() {
        return `
            <div class="container">
                <div class="section-header">
                    <h1 class="section-title"><i class="fa-solid fa-globe"></i> Search Other Shopping Stores</h1>
                </div>
                <p style="color: var(--text-muted); margin-bottom: 2rem;">
                    Looking for a specific item across external retailers? Search below to instantly open direct product searches on major e-commerce platforms.
                </p>

                <div style="max-width: 600px; margin: 0 auto 3rem;">
                    <div class="search-input-wrapper">
                        <input type="text" id="external-search-query-input" placeholder="Enter product name (e.g. Wireless Headphones)...">
                        <button class="btn btn-primary" onclick="app.executeExternalSearch()">
                            Search Stores <i class="fa-solid fa-magnifying-glass"></i>
                        </button>
                    </div>
                </div>

                <h2 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 1.5rem;">Supported Retailers</h2>
                <div class="external-retailer-grid">
                    ${['Amazon', 'eBay', 'Walmart', 'Best Buy', 'AliExpress', 'Etsy'].map(store => `
                        <div class="retailer-card">
                            <div class="retailer-icon"><i class="fa-solid fa-store"></i></div>
                            <h3>${store}</h3>
                            <p>Search products directly on ${store}</p>
                            <button class="btn btn-outline btn-sm" onclick="app.openExternalStore('${store}')">
                                Search ${store} <i class="fa-solid fa-external-link-alt"></i>
                            </button>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    executeExternalSearch() {
        const query = document.getElementById('external-search-query-input').value.trim();
        if (!query) {
            this.showToast('Please enter a product search query', 'warning');
            return;
        }
        this.showToast(`Searching external retailers for "${query}"...`, 'success');
        setTimeout(() => {
            window.open(`https://www.google.com/search?q=buy+${encodeURIComponent(query)}+online`, '_blank');
        }, 1000);
    }

    openExternalStore(storeName) {
        const query = document.getElementById('external-search-query-input') ? document.getElementById('external-search-query-input').value.trim() : 'Laptop';
        const searchVal = query || 'Electronics';
        this.showToast(`Opening ${storeName} search...`, 'success');
        setTimeout(() => {
            window.open(`https://www.google.com/search?q=${encodeURIComponent(searchVal)}+site:${storeName.toLowerCase().replace(/\s+/g, '')}.com`, '_blank');
        }, 800);
    }

    // --- DASHBOARD VIEW ---
    renderDashboardView(tab = 'profile') {
        return `
            <div class="container">
                <div class="dashboard-layout">
                    <aside class="dashboard-sidebar">
                        <h2 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 1.5rem; padding-left: 0.5rem;"><i class="fa-solid fa-user-gear"></i> User Dashboard</h2>
                        <div class="dashboard-nav">
                            <button class="dashboard-nav-btn ${tab === 'profile' ? 'active' : ''}" onclick="app.switchDashboardTab('profile')">
                                <i class="fa-solid fa-user"></i> Profile Info
                            </button>
                            <button class="dashboard-nav-btn ${tab === 'orders' ? 'active' : ''}" onclick="app.switchDashboardTab('orders')">
                                <i class="fa-solid fa-box-archive"></i> Order History (${this.orders.length})
                            </button>
                            <button class="dashboard-nav-btn ${tab === 'analytics' ? 'active' : ''}" onclick="app.switchDashboardTab('analytics')">
                                <i class="fa-solid fa-chart-pie"></i> Shopping Analytics
                            </button>
                            <button class="dashboard-nav-btn ${tab === 'recent' ? 'active' : ''}" onclick="app.switchDashboardTab('recent')">
                                <i class="fa-solid fa-clock-rotate-left"></i> Recently Viewed
                            </button>
                        </div>
                    </aside>

                    <main class="dashboard-content-card" id="dashboard-tab-content">
                        ${this.renderDashboardTabContent(tab)}
                    </main>
                </div>
            </div>
        `;
    }

    switchDashboardTab(tab) {
        const container = document.getElementById('dashboard-tab-content');
        if (!container) return;
        document.querySelectorAll('.dashboard-nav-btn').forEach(btn => btn.classList.remove('active'));
        event.currentTarget.classList.add('active');
        container.innerHTML = this.renderDashboardTabContent(tab);
    }

    renderDashboardTabContent(tab) {
        if (tab === 'profile') {
            return `
                <h2 style="font-size: 1.5rem; font-weight: 700; margin-bottom: 1.5rem;">Customer Profile & Demo Settings</h2>
                <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 500px;">
                    <div class="form-group">
                        <label>Full Name</label>
                        <input type="text" value="Alex Morgan" readonly>
                    </div>
                    <div class="form-group">
                        <label>Email Address</label>
                        <input type="email" value="alex.morgan@example.com" readonly>
                    </div>
                    <div class="form-group">
                        <label>Phone Number</label>
                        <input type="text" value="+1 (555) 234-5678" readonly>
                    </div>
                    <div class="form-group">
                        <label>Default Shipping Address</label>
                        <textarea rows="3" readonly>742 Evergreen Terrace, Suite 4B, Springfield, USA</textarea>
                    </div>
                    <p style="font-size: 0.8rem; color: var(--text-light); font-style: italic;">* Demo account profile information is stored locally for demonstration purposes.</p>
                </div>
            `;
        } else if (tab === 'orders') {
            return `
                <h2 style="font-size: 1.5rem; font-weight: 700; margin-bottom: 1.5rem;">Order History (${this.orders.length})</h2>
                ${this.orders.length === 0 ? `
                    <p style="color: var(--text-muted);">No demo orders placed yet. Complete a checkout to see orders here.</p>
                ` : `
                    <div style="display: flex; flex-direction: column; gap: 1rem;">
                        ${this.orders.map(order => `
                            <div style="background: var(--bg-subtle); padding: 1.5rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
                                <div style="display: flex; justify-content: space-between; margin-bottom: 0.75rem;">
                                    <strong>Order #${order.id}</strong>
                                    <span style="color: var(--success); font-weight: 600;">${order.status}</span>
                                </div>
                                <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 0.5rem;">Date: ${order.date}</p>
                                <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 1rem;">Total Items: ${order.itemsCount} &bull; <strong>Total: $${order.total.toFixed(2)}</strong></p>
                                <button class="btn btn-outline btn-sm" onclick="app.showToast('Viewing order receipt details...', 'success')">View Receipt</button>
                            </div>
                        `).join('')}
                    </div>
                `}
            `;
        } else if (tab === 'analytics') {
            const totalSpent = this.orders.reduce((sum, o) => sum + o.total, 0);
            const avgOrder = this.orders.length > 0 ? totalSpent / this.orders.length : 0;
            const metrics = budgetManager.calculateMetrics();

            return `
                <h2 style="font-size: 1.5rem; font-weight: 700; margin-bottom: 1.5rem;">Personal Shopping Analytics</h2>
                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1.5rem;">
                    <div style="background: var(--bg-subtle); padding: 1.5rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
                        <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.5rem;">Total Expenditure</div>
                        <div style="font-size: 1.5rem; font-weight: 800; color: var(--primary);">$${totalSpent.toFixed(2)}</div>
                    </div>
                    <div style="background: var(--bg-subtle); padding: 1.5rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
                        <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.5rem;">Total Purchases</div>
                        <div style="font-size: 1.5rem; font-weight: 800; color: var(--text-main);">${this.orders.length}</div>
                    </div>
                    <div style="background: var(--bg-subtle); padding: 1.5rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
                        <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.5rem;">Average Order Value</div>
                        <div style="font-size: 1.5rem; font-weight: 800; color: var(--text-main);">$${avgOrder.toFixed(2)}</div>
                    </div>
                    <div style="background: var(--bg-subtle); padding: 1.5rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
                        <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.5rem;">Wishlist Count</div>
                        <div style="font-size: 1.5rem; font-weight: 800; color: var(--danger);">${this.wishlist.length}</div>
                    </div>
                    <div style="background: var(--bg-subtle); padding: 1.5rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
                        <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.5rem;">Budget Spent %</div>
                        <div style="font-size: 1.5rem; font-weight: 800; color: var(--accent);">${metrics.spentPercentage}%</div>
                    </div>
                </div>
            `;
        } else if (tab === 'recent') {
            const recentProducts = PRODUCTS.filter(p => this.recentlyViewed.includes(p.id));
            return `
                <h2 style="font-size: 1.5rem; font-weight: 700; margin-bottom: 1.5rem;">Recently Viewed Products</h2>
                ${recentProducts.length === 0 ? `
                    <p style="color: var(--text-muted);">No products viewed recently.</p>
                ` : `
                    <div class="product-grid">
                        ${recentProducts.map(p => this.renderProductCard(p)).join('')}
                    </div>
                `}
            `;
        }
    }

    // --- CHECKOUT & CONFIRMATION ---
    proceedToCheckout() {
        if (this.cart.length === 0) {
            this.showToast('Your shopping cart is empty', 'warning');
            return;
        }
        this.closeCartDrawer();
        this.switchView('checkout');
    }

    renderCheckoutView() {
        const subtotal = cart.calculateSubtotal();
        const shipping = 15.00;
        const total = subtotal + (subtotal >= 100 ? 0 : shipping);

        return `
            <div class="container">
                <div class="section-header">
                    <h1 class="section-title"><i class="fa-solid fa-credit-card"></i> Secure Demo Checkout</h1>
                </div>

                <div style="display: grid; grid-template-columns: 1.2fr 1fr; gap: 2.5rem;">
                    <div class="budget-card">
                        <h2 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 1.5rem;">Customer & Delivery Information</h2>
                        <form id="checkout-form">
                            <div class="form-group">
                                <label>Full Name</label>
                                <input type="text" id="chk-name" value="Alex Morgan" required>
                            </div>
                            <div class="form-group">
                                <label>Email Address</label>
                                <input type="email" id="chk-email" value="alex.morgan@example.com" required>
                            </div>
                            <div class="form-group">
                                <label>Phone Number</label>
                                <input type="text" id="chk-phone" value="+1 (555) 234-5678" required>
                            </div>
                            <div class="form-group">
                                <label>Street Address</label>
                                <input type="text" id="chk-address" value="742 Evergreen Terrace" required>
                            </div>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                                <div class="form-group">
                                    <label>City</label>
                                    <input type="text" id="chk-city" value="Springfield" required>
                                </div>
                                <div class="form-group">
                                    <label>Country</label>
                                    <input type="text" id="chk-country" value="United States" required>
                                </div>
                            </div>

                            <h3 style="font-size: 1.1rem; font-weight: 700; margin: 1.5rem 0 1rem;">Payment Method (Demo)</h3>
                            <div class="checkbox-list" style="margin-bottom: 1.5rem;">
                                <label class="checkbox-label"><input type="radio" name="pay-method" checked> Credit / Debit Card (Demo)</label>
                                <label class="checkbox-label"><input type="radio" name="pay-method"> Bank Transfer (Demo)</label>
                                <label class="checkbox-label"><input type="radio" name="pay-method"> Mobile Payment (Demo)</label>
                                <label class="checkbox-label"><input type="radio" name="pay-method"> Cash on Delivery</label>
                            </div>

                            <p style="font-size: 0.8rem; color: var(--text-light); font-style: italic; margin-bottom: 1.5rem;">
                                * Note: This is a front-end demo e-commerce application. No real payment processing occurs.
                            </p>
                            <button type="button" class="btn btn-primary" style="width: 100%;" onclick="app.completeCheckout()">Complete Demo Order</button>
                        </form>
                    </div>

                    <div class="budget-card" style="height: fit-content;">
                        <h2 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 1.5rem;">Order Summary</h2>
                        <div style="display: flex; flex-direction: column; gap: 1rem; margin-bottom: 1.5rem; max-height: 300px; overflow-y: auto;">
                            ${this.cart.map(item => {
                                const p = PRODUCTS.find(prod => prod.id === item.id);
                                if (!p) return '';
                                return `
                                    <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.9rem;">
                                        <span>${p.name} (x${item.quantity})</span>
                                        <strong>$${(p.price * item.quantity).toFixed(2)}</strong>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                        <div class="cart-summary-row">
                            <span>Subtotal:</span>
                            <span>$${subtotal.toFixed(2)}</span>
                        </div>
                        <div class="cart-summary-row">
                            <span>Estimated Delivery:</span>
                            <span>${subtotal >= 100 ? 'Free' : '$15.00'}</span>
                        </div>
                        <div class="cart-summary-row total-row">
                            <span>Total:</span>
                            <span>$${total.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    completeCheckout() {
        const subtotal = cart.calculateSubtotal();
        const total = subtotal + (subtotal >= 100 ? 0 : 15.00);

        const newOrder = {
            id: Math.floor(100000 + Math.random() * 900000),
            date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
            itemsCount: this.cart.reduce((sum, i) => sum + i.quantity, 0),
            total: total,
            status: 'Processing'
        };

        this.orders.unshift(newOrder);
        localStorage.setItem('nexus_orders', JSON.stringify(this.orders));
        
        // Clear cart
        cart.clearCartCompletely();

        const main = document.getElementById('main-content');
        main.innerHTML = `
            <div class="container" style="text-align: center; padding: 4rem 2rem;">
                <div style="max-width: 600px; margin: 0 auto; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 3rem; box-shadow: var(--shadow-xl);">
                    <div style="font-size: 4rem; color: var(--success); margin-bottom: 1rem;"><i class="fa-solid fa-circle-check"></i></div>
                    <h1 style="font-size: 2rem; font-weight: 800; margin-bottom: 0.5rem;">Order Successfully Placed!</h1>
                    <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Thank you for your order. Your demo order number is <strong>#${newOrder.id}</strong>.</p>
                    <div style="background: var(--bg-subtle); padding: 1.25rem; border-radius: var(--radius-md); margin-bottom: 2rem; text-align: left; border: 1px solid var(--border-color);">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                            <span>Total Paid:</span>
                            <strong>$${total.toFixed(2)}</strong>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span>Estimated Delivery:</span>
                            <strong>2-3 Business Days</strong>
                        </div>
                    </div>
                    <button class="btn btn-primary" onclick="app.switchView('home')">Continue Shopping</button>
                </div>
            </div>
        `;
        this.showToast('Demo order completed successfully!', 'success');
    }

    openCartDrawer() {
        document.getElementById('cart-drawer').classList.add('open');
        cart.renderCartDrawerItems();
    }

    closeCartDrawer() {
        document.getElementById('cart-drawer').classList.remove('open');
    }

    updateCartCount() {
        const count = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        const badge = document.getElementById('cart-count');
        if (badge) badge.innerText = count;
    }
}

// --- SHOPPING CART MANAGER ---
class CartManager {
    constructor() {
        this.cart = app ? app.cart : [];
    }

    addItem(productId, qty = 1) {
        if (!app) return;
        const existing = app.cart.find(item => item.id === productId);
        if (existing) {
            existing.quantity += qty;
        } else {
            app.cart.push({ id: productId, quantity: qty });
        }
        this.saveCart();
        app.updateCartCount();
        app.showToast('Added product to shopping cart', 'success');
        this.renderCartDrawerItems();
    }

    removeItem(productId) {
        if (!app) return;
        app.cart = app.cart.filter(item => item.id !== productId);
        this.saveCart();
        app.updateCartCount();
        this.renderCartDrawerItems();
        app.showToast('Removed item from cart', 'warning');
    }

    updateQuantity(productId, change) {
        if (!app) return;
        const item = app.cart.find(i => i.id === productId);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                this.removeItem(productId);
                return;
            }
        }
        this.saveCart();
        app.updateCartCount();
        this.renderCartDrawerItems();
    }

    clearCart() {
        if (!app) return;
        app.cart = [];
        this.saveCart();
        app.updateCartCount();
        this.renderCartDrawerItems();
        app.showToast('Shopping cart cleared', 'warning');
    }

    clearCartCompletely() {
        if (!app) return;
        app.cart = [];
        this.saveCart();
        app.updateCartCount();
    }

    saveCart() {
        if (app) {
            localStorage.setItem('nexus_cart', JSON.stringify(app.cart));
        }
    }

    calculateSubtotal() {
        if (!app) return 0;
        return app.cart.reduce((sum, item) => {
            const product = PRODUCTS.find(p => p.id === item.id);
            return sum + (product ? product.price * item.quantity : 0);
        }, 0);
    }

    calculateTotal() {
        const subtotal = this.calculateSubtotal();
        const shipping = subtotal >= 100 || subtotal === 0 ? 0 : 15.00;
        return subtotal + shipping;
    }

    renderCartDrawerItems() {
        const container = document.getElementById('cart-items-container');
        const subtotalEl = document.getElementById('cart-subtotal');
        const shippingEl = document.getElementById('cart-shipping');
        const totalEl = document.getElementById('cart-total');
        if (!container) return;

        if (!app || app.cart.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 3rem 1rem; color: var(--text-muted);">
                    <i class="fa-solid fa-cart-shopping" style="font-size: 2.5rem; color: var(--text-light); margin-bottom: 1rem;"></i>
                    <p style="font-weight: 600;">Your cart is currently empty.</p>
                </div>
            `;
            if (subtotalEl) subtotalEl.innerText = '$0.00';
            if (shippingEl) shippingEl.innerText = 'Free';
            if (totalEl) totalEl.innerText = '$0.00';
            this.updateCartBudgetWidget(0);
            return;
        }

        let html = '';
        app.cart.forEach(item => {
            const p = PRODUCTS.find(prod => prod.id === item.id);
            if (!p) return;
            html += `
                <div class="cart-item">
                    <div class="cart-item-img">
                        <img src="${p.image}" alt="${p.name}" onerror="this.onerror=null;this.src=app.getFallbackImage(this.alt);">
                    </div>
                    <div class="cart-item-details">
                        <div class="cart-item-name">${p.name}</div>
                        <div class="cart-item-price">$${p.price.toFixed(2)}</div>
                        <div class="cart-item-controls">
                            <div class="quantity-selector" style="transform: scale(0.85); transform-origin: left;">
                                <button class="qty-btn" onclick="cart.updateQuantity(${p.id}, -1)">-</button>
                                <input type="text" value="${item.quantity}" readonly>
                                <button class="qty-btn" onclick="cart.updateQuantity(${p.id}, 1)">+</button>
                            </div>
                            <span class="remove-item-btn" onclick="cart.removeItem(${p.id})"><i class="fa-solid fa-trash"></i></span>
                        </div>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
        const subtotal = this.calculateSubtotal();
        const shipping = subtotal >= 100 ? 0 : 15.00;
        const total = subtotal + shipping;

        if (subtotalEl) subtotalEl.innerText = `$${subtotal.toFixed(2)}`;
        if (shippingEl) shippingEl.innerText = shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`;
        if (totalEl) totalEl.innerText = `$${total.toFixed(2)}`;

        this.updateCartBudgetWidget(subtotal);
    }

    updateCartBudgetWidget(cartTotal) {
        const limitEl = document.getElementById('cart-budget-limit');
        const totalEl = document.getElementById('cart-budget-total');
        const progressEl = document.getElementById('cart-budget-progress');
        const alertEl = document.getElementById('cart-budget-alert');

        const shoppingBudget = Number(budgetManager.budget.shopping) || 500;
        if (limitEl) limitEl.innerText = `$${shoppingBudget}`;
        if (totalEl) totalEl.innerText = `$${cartTotal.toFixed(2)}`;

        const pct = shoppingBudget > 0 ? Math.min(Math.round((cartTotal / shoppingBudget) * 100), 100) : 0;
        if (progressEl) {
            progressEl.style.width = `${pct}%`;
            progressEl.classList.toggle('exceeded', cartTotal > shoppingBudget);
        }

        if (alertEl) {
            alertEl.style.display = cartTotal > shoppingBudget ? 'flex' : 'none';
        }
    }
}

let cart, app;
function initNexusMarket() {
    if (typeof PRODUCTS === 'undefined') {
        console.error('PRODUCTS not loaded. Ensure products.js is in the same folder as index.html.');
        return;
    }
    cart = new CartManager();
    app = new App();
}
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNexusMarket);
} else {
    initNexusMarket();
}