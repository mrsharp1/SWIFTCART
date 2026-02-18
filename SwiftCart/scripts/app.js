import Store from './store.js';
import Router from './router.js';

const App = {
    async init() {
        console.log('SwiftCart Initializing...');

        // Initialize Global Store
        await Store.init();

        // Render Shared Components
        this.renderNavbar();
        this.renderFooter();

        // Initialize Router
        Router.init();

        // Listen for store changes
        Store.subscribe('cartUpdated', () => this.renderNavbar());

        console.log('SwiftCart Ready.');
    },

    renderNavbar() {
        const header = document.getElementById('main-header');
        const cartCount = Store.state.cart.reduce((acc, item) => acc + item.quantity, 0);

        header.innerHTML = `
            <nav class="navbar container">
                <a href="/" class="logo">Swift<span>Cart</span></a>
                <ul class="nav-links">
                    <li><a href="/" class="${window.location.pathname === '/' ? 'active' : ''}">Home</a></li>
                    <li><a href="/shop" class="${window.location.pathname === '/shop' ? 'active' : ''}">Shop</a></li>
                    <li><a href="/about">About</a></li>
                </ul>
                <div class="nav-actions">
                    <button id="search-btn"><i data-lucide="search"></i></button>
                    <a href="/cart" class="cart-btn">
                        <i data-lucide="shopping-cart"></i>
                        ${cartCount > 0 ? `<span class="cart-badge">${cartCount}</span>` : ''}
                    </a>
                    <a href="/admin/" class="btn btn-outline btn-sm">Admin</a>
                </div>
            </nav>
        `;

        if (window.lucide) window.lucide.createIcons();
    },

    renderFooter() {
        const footer = document.getElementById('main-footer');
        footer.innerHTML = `
            <div class="footer-content container">
                <div class="footer-section">
                    <a href="/" class="logo white">Swift<span>Cart</span></a>
                    <p>Shop Smart. Pay Securely. Get It Fast. Your trusted destination for quality products.</p>
                </div>
                <div class="footer-section">
                    <h3>Quick Links</h3>
                    <ul>
                        <li><a href="/shop">Shop All</a></li>
                        <li><a href="/track-order">Track Order</a></li>
                        <li><a href="/shipping">Shipping Info</a></li>
                    </ul>
                </div>
                <div class="footer-section">
                    <h3>Newsletter</h3>
                    <div class="newsletter-form">
                        <input type="email" placeholder="Enter your email">
                        <button class="btn btn-primary">Join</button>
                    </div>
                </div>
            </div>
            <div class="footer-bottom container">
                <p>&copy; 2024 SwiftCart E-Commerce. All rights reserved.</p>
                <div class="payment-icons">
                    <i data-lucide="credit-card"></i>
                    <span>Paystack | Stripe</span>
                </div>
            </div>
        `;

        if (window.lucide) window.lucide.createIcons();
    }
};

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
