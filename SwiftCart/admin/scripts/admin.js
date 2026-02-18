import Store from '../../scripts/store.js';

const Admin = {
    async init() {
        await Store.init();
        this.setupAuth();
        this.setupNavigation();
        this.setupProductForm();

        // Check session
        if (localStorage.getItem('swiftcart_admin_session')) {
            this.showDashboard();
        }
    },

    setupAuth() {
        const loginForm = document.getElementById('login-form');
        loginForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('admin-email').value;
            const password = document.getElementById('admin-password').value;

            // Simple demo auth
            if (email === 'admin@swiftcart.com' && password === 'admin123') {
                localStorage.setItem('swiftcart_admin_session', 'true');
                this.showDashboard();
            } else {
                alert('Invalid credentials. Use admin@swiftcart.com / admin123');
            }
        });

        document.getElementById('logout-btn')?.addEventListener('click', () => {
            localStorage.removeItem('swiftcart_admin_session');
            window.location.reload();
        });
    },

    showDashboard() {
        document.getElementById('admin-login').classList.add('hidden');
        document.getElementById('admin-dashboard').classList.remove('hidden');
        this.renderView('overview');
        if (window.lucide) window.lucide.createIcons();
    },

    setupNavigation() {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', () => {
                if (item.id === 'logout-btn') return;

                document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
                item.classList.add('active');

                const view = item.dataset.view;
                this.renderView(view);
            });
        });
    },

    renderView(view) {
        const title = document.getElementById('view-title');
        const content = document.getElementById('view-content');

        switch (view) {
            case 'overview':
                title.innerText = 'Dashboard Overview';
                content.innerHTML = this.templates.overview();
                break;
            case 'products':
                title.innerText = 'Product Management';
                content.innerHTML = this.templates.products();
                this.attachProductListEvents();
                break;
            case 'orders':
                title.innerText = 'Order History';
                content.innerHTML = this.templates.orders();
                break;
        }

        if (window.lucide) window.lucide.createIcons();
    },

    templates: {
        overview: () => {
            const products = Store.getProducts();
            const totalStock = products.reduce((acc, p) => acc + p.stock, 0);
            const avgPrice = products.length ? products.reduce((acc, p) => acc + p.price, 0) / products.length : 0;
            const formattedAvg = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(avgPrice);

            return `
                <div class="stats-grid animate-fade-in">
                    <div class="stat-card">
                        <div class="stat-info">
                            <h4>Total Products</h4>
                            <p>${products.length}</p>
                        </div>
                        <div class="stat-icon blue"><i data-lucide="package"></i></div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-info">
                            <h4>Total Stock</h4>
                            <p>${totalStock}</p>
                        </div>
                        <div class="stat-icon orange"><i data-lucide="database"></i></div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-info">
                            <h4>Avg. Product Price</h4>
                            <p>${formattedAvg}</p>
                        </div>
                        <div class="stat-icon green"><i data-lucide="trending-up"></i></div>
                    </div>
                </div>

                <div class="admin-table-container animate-fade-in">
                    <div class="table-header">
                        <h3>Recent Products</h3>
                        <a href="#" class="btn-text" onclick="Admin.renderView('products')">View All</a>
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Stock</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${products.slice(0, 5).map(p => `
                                <tr>
                                    <td>
                                        <div class="product-cell">
                                            <img src="${p.image}" alt="">
                                            <span>${p.name}</span>
                                        </div>
                                    </td>
                                    <td>${p.category}</td>
                                    <td>${new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(p.price)}</td>
                                    <td>${p.stock}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        },
        products: () => {
            const products = Store.getProducts();
            return `
                <div class="admin-table-container animate-fade-in">
                    <div class="table-header">
                        <h3>All Products (${products.length})</h3>
                        <button id="add-product-btn" class="btn btn-primary btn-sm"><i data-lucide="plus"></i> Add Product</button>
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Stock</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${products.map(p => `
                                <tr>
                                    <td>
                                        <div class="product-cell">
                                            <img src="${p.image}" alt="">
                                            <span>${p.name}</span>
                                        </div>
                                    </td>
                                    <td>${p.category}</td>
                                    <td>${new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(p.price)}</td>
                                    <td>${p.stock}</td>
                                    <td>
                                        <div class="actions-cell">
                                            <button class="btn-icon edit-btn" data-id="${p.id}"><i data-lucide="edit-3"></i></button>
                                            <button class="btn-icon delete-btn delete" data-id="${p.id}"><i data-lucide="trash-2"></i></button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        },
        orders: () => `
            <div class="admin-table-container animate-fade-in">
                <div class="table-header">
                    <h3>Recent Orders</h3>
                </div>
                <div style="padding: 3rem; text-align: center;">
                    <i data-lucide="shopping-cart" size="48" style="color: var(--text-muted); opacity: 0.5;"></i>
                    <p class="text-muted" style="margin-top: 1rem;">Order tracking will appear here once customers start purchasing.</p>
                </div>
            </div>
        `
    },

    setupProductForm() {
        const form = document.getElementById('product-form');
        const modal = document.getElementById('product-modal');
        const closeModal = document.querySelector('.close-modal');
        const imageInput = document.getElementById('p-image');
        const preview = document.getElementById('image-preview');

        closeModal?.addEventListener('click', () => {
            modal.classList.add('hidden');
            preview.classList.add('hidden');
            preview.innerHTML = '';
        });

        imageInput?.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    preview.innerHTML = `<img src="${e.target.result}" style="width: 100px; height: 100px; object-fit: cover; margin-top: 10px; border-radius: 5px;">`;
                    preview.classList.remove('hidden');
                };
                reader.readAsDataURL(file);
            }
        });

        form?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('product-pk').value;
            const file = imageInput.files[0];

            let imageData = '';

            // If it's an edit and no new file is selected, keep the old image
            if (id && !file) {
                const existingProduct = Store.getProductById(parseInt(id));
                imageData = existingProduct.image;
            } else if (file) {
                imageData = await new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onload = (e) => resolve(e.target.result);
                    reader.readAsDataURL(file);
                });
            }

            const product = {
                id: id ? parseInt(id) : Date.now(),
                name: document.getElementById('p-name').value,
                category: document.getElementById('p-category').value,
                price: parseFloat(document.getElementById('p-price').value),
                stock: parseInt(document.getElementById('p-stock').value),
                image: imageData,
                description: document.getElementById('p-desc').value,
                status: 'active',
                created_at: new Date().toISOString()
            };

            const products = Store.getProducts();
            if (id) {
                const index = products.findIndex(p => p.id === parseInt(id));
                products[index] = product;
            } else {
                products.unshift(product);
            }

            Store.saveProducts(products);
            modal.classList.add('hidden');
            preview.classList.add('hidden');
            preview.innerHTML = '';
            this.renderView('products');
        });
    },

    attachProductListEvents() {
        document.getElementById('add-product-btn')?.addEventListener('click', () => {
            document.getElementById('product-form').reset();
            document.getElementById('product-pk').value = '';
            document.getElementById('p-image').required = true;
            document.getElementById('modal-title').innerText = 'Add New Product';
            document.getElementById('image-preview').classList.add('hidden');
            document.getElementById('image-preview').innerHTML = '';
            document.getElementById('product-modal').classList.remove('hidden');
        });

        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                const p = Store.getProductById(id);

                document.getElementById('product-pk').value = p.id;
                document.getElementById('p-name').value = p.name;
                document.getElementById('p-category').value = p.category;
                document.getElementById('p-price').value = p.price;
                document.getElementById('p-stock').value = p.stock;
                document.getElementById('p-desc').value = p.description;
                document.getElementById('p-image').required = false;

                const preview = document.getElementById('image-preview');
                preview.innerHTML = `<img src="${p.image}" style="width: 100px; height: 100px; object-fit: cover; margin-top: 10px; border-radius: 5px;">`;
                preview.classList.remove('hidden');

                document.getElementById('modal-title').innerText = 'Edit Product';
                document.getElementById('product-modal').classList.remove('hidden');
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                if (confirm('Are you sure you want to delete this product?')) {
                    const products = Store.getProducts().filter(p => p.id !== id);
                    Store.saveProducts(products);
                    this.renderView('products');
                }
            });
        });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    Admin.init();
});
