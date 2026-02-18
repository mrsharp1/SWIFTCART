import Store from './store.js';

const Router = {
    routes: {
        '/': 'home',
        '/shop': 'shop',
        '/product': 'product',
        '/cart': 'cart',
        '/checkout': 'checkout'
    },

    init() {
        window.addEventListener('popstate', () => {
            this.handleRoute();
        });

        // Intercept all links
        document.body.addEventListener('click', e => {
            const link = e.target.closest('a');
            if (link && link.getAttribute('href') && link.getAttribute('href').startsWith('/')) {
                const href = link.getAttribute('href');
                if (href.startsWith('/admin')) return; // Allow normal navigation for admin

                e.preventDefault();
                this.navigate(href);
            }
        });

        this.handleRoute();
    },

    navigate(path) {
        window.history.pushState({}, '', path);
        this.handleRoute();
    },

    async handleRoute() {
        const path = window.location.pathname;
        const page = this.routes[path] || 'home';

        const app = document.getElementById('app');
        app.innerHTML = '<div class="loader-container"><div class="loader"></div></div>';

        // In a real modular app, we would dynamically import fragments
        // For this high-end vanilla version, we'll use a template system
        this.renderPage(page);
    },

    async renderPage(page) {
        const app = document.getElementById('app');

        switch (page) {
            case 'home':
                app.innerHTML = this.templates.home();
                this.renderProductGrid('featured-grid', Store.getProducts().slice(0, 4));
                break;
            case 'shop':
                const params = new URLSearchParams(window.location.search);
                const category = params.get('category');
                const search = params.get('search');
                app.innerHTML = this.templates.shop(category, search);

                let filtered = Store.getProducts();
                if (category) filtered = filtered.filter(p => p.category === category);
                if (search) filtered = filtered.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

                this.renderProductGrid('shop-grid', filtered);
                break;
            case 'product':
                const urlParams = new URLSearchParams(window.location.search);
                const id = urlParams.get('id');
                const product = Store.getProductById(id);
                if (product) {
                    app.innerHTML = this.templates.product(product);
                    this.renderProductGrid('related-grid', Store.getProducts().filter(p => p.category === product.category && p.id !== product.id).slice(0, 4));
                    this.attachProductEvents(product);
                } else {
                    app.innerHTML = '<div class="container section"><h2>Product not found</h2><a href="/shop" class="btn btn-primary">Back to Shop</a></div>';
                }
                break;
            case 'cart':
                app.innerHTML = this.templates.cart();
                this.attachCartEvents();
                break;
            case 'checkout':
                app.innerHTML = this.templates.checkout();
                this.attachCheckoutEvents();
                break;
            default:
                app.innerHTML = '<h1>404 Not Found</h1>';
        }

        if (window.lucide) window.lucide.createIcons();
        window.scrollTo(0, 0);
    },

    renderProductGrid(containerId, products) {
        const grid = document.getElementById(containerId);
        if (!grid) return;

        if (products.length === 0) {
            grid.innerHTML = '<p class="text-muted text-center" style="grid-column: 1/-1">No products found matching your criteria.</p>';
            return;
        }

        grid.innerHTML = products.map(p => this.renderProductCard(p)).join('');

        // Add to cart event listeners
        grid.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const id = parseInt(btn.dataset.id);
                const product = Store.getProductById(id);
                Store.addToCart(product);

                // Visual Feedback
                const originalContent = btn.innerHTML;
                btn.innerHTML = 'Added! <i data-lucide="check"></i>';
                btn.classList.add('btn-success');
                if (window.lucide) window.lucide.createIcons();

                setTimeout(() => {
                    btn.innerHTML = originalContent;
                    btn.classList.remove('btn-success');
                    if (window.lucide) window.lucide.createIcons();
                }, 2000);
            });
        });
    },

    renderProductCard(p) {
        const price = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(p.price);
        return `
            <div class="product-card animate-fade-in">
                <a href="/product?id=${p.id}">
                    <img src="${p.image}" alt="${p.name}" class="product-img">
                </a>
                <div class="product-info">
                    <span class="product-cat">${p.category}</span>
                    <a href="/product?id=${p.id}">
                        <h3 class="product-name">${p.name}</h3>
                    </a>
                    <div class="product-footer">
                        <span class="product-price">${price}</span>
                        <button class="btn btn-primary btn-sm add-to-cart-btn" data-id="${p.id}">
                            <i data-lucide="plus"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    attachProductEvents(p) {
        const qtyMinus = document.getElementById('qty-minus');
        const qtyPlus = document.getElementById('qty-plus');
        const qtyInput = document.getElementById('qty-input');
        const addBtn = document.querySelector('.product-essential .add-to-cart-btn');

        qtyMinus?.addEventListener('click', () => {
            if (qtyInput.value > 1) qtyInput.value = parseInt(qtyInput.value) - 1;
        });

        qtyPlus?.addEventListener('click', () => {
            if (qtyInput.value < p.stock) qtyInput.value = parseInt(qtyInput.value) + 1;
        });

        addBtn?.addEventListener('click', () => {
            Store.addToCart(p, parseInt(qtyInput.value));
            addBtn.innerHTML = 'Added to Cart <i data-lucide="check"></i>';
            addBtn.classList.add('btn-success');
            if (window.lucide) window.lucide.createIcons();
            setTimeout(() => {
                addBtn.innerHTML = '<i data-lucide="shopping-cart"></i> Add to Cart';
                addBtn.classList.remove('btn-success');
                if (window.lucide) window.lucide.createIcons();
            }, 2000);
        });
    },

    attachCartEvents() {
        document.querySelectorAll('.qty-btn.plus').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                const item = Store.state.cart.find(i => i.id === id);
                Store.updateCartQuantity(id, item.quantity + 1);
                this.renderPage('cart');
            });
        });
        document.querySelectorAll('.qty-btn.minus').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                const item = Store.state.cart.find(i => i.id === id);
                Store.updateCartQuantity(id, item.quantity - 1);
                this.renderPage('cart');
            });
        });
        document.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                Store.removeFromCart(parseInt(btn.dataset.id));
                this.renderPage('cart');
            });
        });
    },

    attachCheckoutEvents() {
        const form = document.getElementById('checkout-form');
        const totalContainer = document.getElementById('checkout-total');
        const summaryContainer = document.getElementById('checkout-summary-items');

        if (!form) return;

        const total = Store.getCartTotal();
        // Assuming there's a totalContainer in the checkout template, if not, this will fail silently.
        // This part of the code was not in the original template, so it might need adjustment if the template doesn't have these elements.
        // For now, I'll assume they are meant to be there or will be added.
        if (totalContainer) totalContainer.innerText = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(total);

        if (summaryContainer) summaryContainer.innerHTML = Store.state.cart.map(item => `
            <div class="summary-item">
                <span>${item.name} x ${item.quantity}</span>
                <span>${new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(item.price * item.quantity)}</span>
            </div>
        `).join('');

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            const email = formData.get('email');
            const total = Store.getCartTotal();

            this.initiatePaystack(email, total);
        });
    },

    initiatePaystack(email, amount) {
        if (!window.PaystackPop) {
            alert('Payment gateway is still loading, please wait.');
            return;
        }

        const handler = window.PaystackPop.setup({
            key: 'pk_test_xxxxxxxxxxxxxxxxxxxxxxxx', // Placeholder test key
            email: email,
            amount: amount * 100, // kobo
            currency: 'NGN',
            callback: (response) => {
                alert('Payment successful! Reference: ' + response.reference);
                Store.state.cart = [];
                Store.saveCart();
                this.navigate('/');
            },
            onClose: () => alert('Window closed.')
        });
        handler.openIframe();
    },

    templates: {
        home: () => `
            <section class="hero">
                <div class="container hero-content">
                    <h1 class="animate-fade-in">Shop Smart. Pay Securely. Get It Fast.</h1>
                    <p class="animate-fade-in">Discover quality products with fast and secure online payments.</p>
                    <div class="hero-btns animate-fade-in">
                        <a href="/shop" class="btn btn-primary">Shop Now <i data-lucide="shopping-bag"></i></a>
                        <a href="/shop" class="btn btn-outline">View Deals</a>
                    </div>
                </div>
            </section>
            
            <section class="featured-categories container section">
                <h2 class="section-title">Shop by Category</h2>
                <div class="category-grid">
                    ${['Electronics', 'Wearables', 'Home & Kitchen', 'Furniture'].map(cat => `
                        <div class="category-card">
                            <h3>${cat}</h3>
                            <a href="/shop?category=${cat}" class="btn-text">Explore <i data-lucide="arrow-right"></i></a>
                        </div>
                    `).join('')}
                </div>
            </section>

            <section class="featured-products container section">
                <h2 class="section-title">Featured Products</h2>
                <div class="product-grid" id="featured-grid">
                    <!-- Products will be injected here -->
                </div>
            </section>
        `,
        // placeholders for others
        shop: (category, search) => `
            <div class="container section">
                <div class="shop-header">
                    <h1 class="section-title">${category ? category : 'All Products'}</h1>
                    <div class="filter-bar">
                        <p class="text-muted">${Store.getProducts().length} products found</p>
                        <div class="shop-actions">
                            <select id="sort-select" class="form-select">
                                <option value="newest">Newest First</option>
                                <option value="price-low">Price: Low to High</option>
                                <option value="price-high">Price: High to Low</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div class="product-grid" id="shop-grid"></div>
            </div>
        `,
        product: (p) => {
            const price = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(p.price);
            return `
                <div class="container section">
                    <div class="product-details-grid">
                        <div class="product-gallery animate-fade-in">
                            <img src="${p.image}" alt="${p.name}" class="main-image">
                        </div>
                        <div class="product-essential animate-fade-in">
                            <nav class="breadcrumb">
                                <a href="/shop">Shop</a> / <a href="/shop?category=${p.category}">${p.category}</a>
                            </nav>
                            <h1 class="product-title">${p.name}</h1>
                            <div class="product-price-large">${price}</div>
                            <p class="product-description">${p.description}</p>
                            
                            <div class="product-meta">
                                <span class="badge ${p.stock > 0 ? 'badge-success' : 'badge-error'}">
                                    ${p.stock > 0 ? `In Stock (${p.stock})` : 'Out of Stock'}
                                </span>
                            </div>

                            <div class="purchase-actions">
                                <div class="quantity-selector">
                                    <button class="qty-btn" id="qty-minus">-</button>
                                    <input type="number" id="qty-input" value="1" min="1" max="${p.stock}">
                                    <button class="qty-btn" id="qty-plus">+</button>
                                </div>
                                <button class="btn btn-primary btn-lg flex-1 add-to-cart-btn" data-id="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>
                                    <i data-lucide="shopping-cart"></i> Add to Cart
                                </button>
                            </div>
                            
                            <div class="trust-badges">
                                <div class="trust-item"><i data-lucide="shield-check"></i> Secure Payment</div>
                                <div class="trust-item"><i data-lucide="truck"></i> Fast Delivery</div>
                                <div class="trust-item"><i data-lucide="refresh-cw"></i> 7-Day Returns</div>
                            </div>
                        </div>
                    </div>

                    <div class="related-products-section">
                        <h2 class="section-title">Related Products</h2>
                        <div class="product-grid" id="related-grid"></div>
                    </div>
                </div>
            `;
        },
        cart: () => {
            const items = Store.state.cart;
            const total = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(Store.getCartTotal());

            return `
                <div class="container section">
                    <h1 class="section-title">Your Shopping Cart</h1>
                    ${items.length === 0 ? `
                        <div class="empty-cart text-center">
                            <i data-lucide="shopping-bag" size="64" class="text-muted"></i>
                            <p>Your cart is empty.</p>
                            <a href="/shop" class="btn btn-primary">Start Shopping</a>
                        </div>
                    ` : `
                        <div class="cart-layout">
                            <div class="cart-items">
                                ${items.map(item => `
                                    <div class="cart-item">
                                        <img src="${item.image}" alt="${item.name}">
                                        <div class="cart-item-info">
                                            <h3>${item.name}</h3>
                                            <p class="text-primary font-bold">${new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(item.price)}</p>
                                        </div>
                                        <div class="cart-item-qty">
                                            <div class="qty-display">
                                                <button class="qty-btn minus" data-id="${item.id}">-</button>
                                                <span>${item.quantity}</span>
                                                <button class="qty-btn plus" data-id="${item.id}">+</button>
                                            </div>
                                        </div>
                                        <div class="cart-item-total">
                                            ${new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(item.price * item.quantity)}
                                        </div>
                                        <button class="remove-btn" data-id="${item.id}"><i data-lucide="trash-2"></i></button>
                                    </div>
                                `).join('')}
                            </div>
                            <div class="cart-summary">
                                <h3>Order Summary</h3>
                                <div class="summary-row">
                                    <span>Subtotal</span>
                                    <span>${total}</span>
                                </div>
                                <div class="summary-row">
                                    <span>Shipping</span>
                                    <span class="text-success">Free</span>
                                </div>
                                <div class="summary-row total">
                                    <span>Total</span>
                                    <span>${total}</span>
                                </div>
                                <a href="/checkout" class="btn btn-primary btn-lg w-full">Proceed to Checkout</a>
                                <a href="/shop" class="btn-text w-full text-center">Continue Shopping</a>
                            </div>
                        </div>
                    `}
                </div>
            `;
        },
        checkout: () => `
            <div class="container section">
                <h1 class="section-title">Checkout</h1>
                <div class="checkout-layout">
                    <form id="checkout-form" class="checkout-form">
                        <section class="checkout-section">
                            <h3><i data-lucide="user"></i> Customer Information</h3>
                            <div class="form-row">
                                <div class="form-group">
                                    <label>Full Name</label>
                                    <input type="text" name="name" required placeholder="John Doe">
                                </div>
                                <div class="form-group">
                                    <label>Email Address</label>
                                    <input type="email" name="email" required placeholder="john@example.com">
                                </div>
                            </div>
                        </section>

                        <section class="checkout-section">
                            <h3><i data-lucide="map-pin"></i> Shipping Address</h3>
                            <div class="form-group">
                                <label>Address</label>
                                <input type="text" name="address" required placeholder="123 Swift Lane, Victoria Island, Lagos">
                            </div>
                        </section>

                        <section class="checkout-section">
                            <h3><i data-lucide="credit-card"></i> Payment Method</h3>
                            <div class="payment-options">
                                <label class="payment-option">
                                    <input type="radio" name="payment" value="paystack" checked>
                                    <span>Paystack (Local / NGN)</span>
                                </label>
                                <label class="payment-option">
                                    <input type="radio" name="payment" value="stripe">
                                    <span>Stripe (International / USD)</span>
                                </label>
                            </div>
                        </section>

                        <button type="submit" class="btn btn-primary btn-lg w-full">Pay Now</button>
                    </form>
                    
                    <div class="order-summary-sidebar">
                        <h3>Your Order</h3>
                        <div id="checkout-summary-items"></div>
                        <div class="summary-row total">
                            <span>Total to Pay</span>
                            <span id="checkout-total"></span>
                        </div>
                    </div>
                </div>
            </div>
        `
    }
};

export default Router;
