/**
 * SwiftCart Store - Global State Management
 * Handles products, cart, and user session.
 */

const Store = {
    state: {
        products: [],
        cart: JSON.parse(localStorage.getItem('swiftcart_cart')) || [],
        user: JSON.parse(localStorage.getItem('swiftcart_user')) || null,
        currency: 'NGN',
        exchangeRate: 1500, // 1 USD = 1500 NGN (fallback)
    },

    async init() {
        try {
            // Load products from JSON
            // Using a path that works from both root and subfolders
            const basePath = window.location.pathname.includes('/admin/') ? '../' : './';
            const response = await fetch(`${basePath}data/products.json`);
            const data = await response.json();

            // Check if we have products in localStorage (admin overrides)
            const localProducts = JSON.parse(localStorage.getItem('swiftcart_products'));
            this.state.products = localProducts || data;

            // Re-sync icons if any
            if (window.lucide) window.lucide.createIcons();
        } catch (error) {
            console.error('Failed to initialize store:', error);
        }
    },

    // Product Methods
    getProducts() {
        return this.state.products;
    },

    getProductById(id) {
        return this.state.products.find(p => p.id === parseInt(id));
    },

    // Cart Methods
    addToCart(product, quantity = 1) {
        const existingItem = this.state.cart.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.state.cart.push({ ...product, quantity });
        }
        this.saveCart();
        this.notify('cartUpdated');
    },

    removeFromCart(productId) {
        this.state.cart = this.state.cart.filter(item => item.id !== productId);
        this.saveCart();
        this.notify('cartUpdated');
    },

    updateCartQuantity(productId, quantity) {
        const item = this.state.cart.find(item => item.id === productId);
        if (item) {
            item.quantity = quantity;
            if (item.quantity <= 0) {
                this.removeFromCart(productId);
            } else {
                this.saveCart();
                this.notify('cartUpdated');
            }
        }
    },

    getCartTotal() {
        return this.state.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    },

    saveCart() {
        localStorage.setItem('swiftcart_cart', JSON.stringify(this.state.cart));
    },

    // Admin Persistence
    saveProducts(products) {
        this.state.products = products;
        localStorage.setItem('swiftcart_products', JSON.stringify(products));
        this.notify('productsUpdated');
    },

    // Event System
    listeners: {},
    subscribe(event, callback) {
        if (!this.listeners[event]) this.listeners[event] = [];
        this.listeners[event].push(callback);
    },
    notify(event) {
        if (this.listeners[event]) {
            this.listeners[event].forEach(cb => cb(this.state));
        }
    }
};

export default Store;
