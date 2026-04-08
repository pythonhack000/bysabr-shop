/* ========================================
   BYSABR ADMIN PANEL - JavaScript
   ======================================== */

// ========================================
// ADMIN CONFIGURATION
// ========================================
const ADMIN_DEFAULT_USERNAME = 'admin';
const ADMIN_DEFAULT_PASSWORD = 'admin123';

// ========================================
// ADMIN STATE
// ========================================
function getAdminProducts() {
    const stored = localStorage.getItem('bysabr_admin_products');
    return stored ? JSON.parse(stored) : null;
}

function saveAdminProducts(productsList) {
    localStorage.setItem('bysabr_admin_products', JSON.stringify(productsList));
}

function getAllProducts() {
    const adminProducts = getAdminProducts();
    if (adminProducts !== null) {
        return adminProducts;
    }
    // First time — initialize from default products
    saveAdminProducts(products);
    return products;
}

function getOrders() {
    return JSON.parse(localStorage.getItem('bysabr_orders')) || [];
}

function saveOrders(orders) {
    localStorage.setItem('bysabr_orders', JSON.stringify(orders));
}

function getCustomers() {
    return JSON.parse(localStorage.getItem('bysabr_customers')) || [];
}

function saveCustomers(customers) {
    localStorage.setItem('bysabr_customers', JSON.stringify(customers));
}

function getPromoCodes() {
    const stored = localStorage.getItem('bysabr_promo_codes');
    if (stored) return JSON.parse(stored);
    // Defaults
    const defaults = [
        { code: 'SAVE10', discount: 10 },
        { code: 'WELCOME20', discount: 20 }
    ];
    savePromoCodes(defaults);
    return defaults;
}

function savePromoCodes(codes) {
    localStorage.setItem('bysabr_promo_codes', JSON.stringify(codes));
}

function getCategories() {
    const stored = localStorage.getItem('bysabr_categories');
    if (stored) {
        const parsed = JSON.parse(stored);
        // Migration: if old flat format (no parentId) or old v1 defaults, reset
        const needsMigration = parsed.length > 0 && (
            !('parentId' in parsed[0]) ||
            parsed.find(c => c.name === 'Electronics') // old naming
        );
        if (needsMigration) {
            localStorage.removeItem('bysabr_categories');
            return getCategories(); // recurse to get defaults
        }
        return parsed;
    }
    // Defaults — hierarchical: parentId = null for parents
    const defaults = [
        { id: 1, name: 'Clothing', parentId: null },
        { id: 2, name: 'Coats', parentId: 1 },
        { id: 3, name: 'Knitwear', parentId: 1 },
        { id: 4, name: 'Trousers', parentId: 1 },
        { id: 5, name: 'Shirts', parentId: 1 },
        { id: 6, name: 'Dresses', parentId: 1 },
        { id: 7, name: 'Jackets', parentId: 1 },
        { id: 8, name: 'T-Shirts', parentId: 1 },
        { id: 9, name: 'Accessories', parentId: null },
        { id: 10, name: 'Watches', parentId: 9 },
        { id: 11, name: 'Bags', parentId: 9 },
        { id: 12, name: 'Jewelry', parentId: 9 },
        { id: 13, name: 'Sunglasses', parentId: 9 },
        { id: 14, name: 'Belts', parentId: 9 },
        { id: 15, name: 'Tech', parentId: null },
        { id: 16, name: 'Phones', parentId: 15 },
        { id: 17, name: 'Laptops', parentId: 15 },
        { id: 18, name: 'Headphones', parentId: 15 },
        { id: 19, name: 'Tablets', parentId: 15 },
        { id: 20, name: 'Smartwatches', parentId: 15 }
    ];
    saveCategories(defaults);
    return defaults;
}

function saveCategories(categories) {
    localStorage.setItem('bysabr_categories', JSON.stringify(categories));
}

function getParentCategories() {
    return getCategories().filter(c => c.parentId === null);
}

function getChildCategories(parentId) {
    return getCategories().filter(c => c.parentId === parentId);
}

function getCategoryById(id) {
    return getCategories().find(c => c.id === id) || null;
}

function getFullCategoryPath(catName) {
    const categories = getCategories();
    const cat = categories.find(c => c.name === catName);
    if (!cat) return catName;
    if (cat.parentId === null) return cat.name;
    const parent = categories.find(c => c.id === cat.parentId);
    return parent ? `${parent.name} / ${cat.name}` : cat.name;
}

function getAdminPassword() {
    return localStorage.getItem('bysabr_admin_password') || ADMIN_DEFAULT_PASSWORD;
}

function setAdminPassword(password) {
    localStorage.setItem('bysabr_admin_password', password);
}

function isAdminLoggedIn() {
    return sessionStorage.getItem('bysabr_admin_logged_in') === 'true';
}

function setAdminLoggedIn(value) {
    sessionStorage.setItem('bysabr_admin_logged_in', value ? 'true' : 'false');
}

// ========================================
// ADMIN NOTIFICATION
// ========================================
function showAdminNotification(message, type = 'success') {
    const notification = document.getElementById('admin-notification');
    if (!notification) return;
    
    notification.textContent = message;
    notification.className = `admin-notification ${type} show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// ========================================
// LOGIN HANDLING
// ========================================
function initLogin() {
    const loginForm = document.getElementById('login-form');
    const loginScreen = document.getElementById('admin-login');
    const dashboard = document.getElementById('admin-dashboard');
    
    if (isAdminLoggedIn()) {
        loginScreen.style.display = 'none';
        dashboard.style.display = 'flex';
        initDashboard();
        return;
    }
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('admin-username').value;
        const password = document.getElementById('admin-password').value;
        const errorEl = document.getElementById('login-error');
        
        if (username === ADMIN_DEFAULT_USERNAME && password === getAdminPassword()) {
            setAdminLoggedIn(true);
            loginScreen.style.display = 'none';
            dashboard.style.display = 'flex';
            initDashboard();
        } else {
            errorEl.textContent = 'Invalid username or password';
            errorEl.style.display = 'block';
        }
    });
}

// ========================================
// DASHBOARD INITIALIZATION
// ========================================
function initDashboard() {
    initNavigation();
    initSidebarToggle();
    updateStats();
    renderCategoriesList();
    initCategoryForm();
    updateCategorySelects();
    renderProductsTable();
    renderOrdersTable();
    renderCustomersTable();
    renderPromoCodes();
    renderDashboardWidgets();
    initProductForm();
    initSettingsForms();
    initContactEmailForm();
    initMessagesSection();
    renderMessagesList();
    initDataManagement();
    
    // Logout
    document.getElementById('admin-logout').addEventListener('click', function() {
        setAdminLoggedIn(false);
        location.reload();
    });
}

// ========================================
// NAVIGATION
// ========================================
function initNavigation() {
    const navItems = document.querySelectorAll('.admin-nav-item[data-section]');
    const sections = document.querySelectorAll('.admin-section');
    const sectionTitle = document.getElementById('section-title');
    
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const section = this.dataset.section;
            
            // Update active nav
            navItems.forEach(n => n.classList.remove('active'));
            this.classList.add('active');
            
            // Show section
            sections.forEach(s => s.classList.remove('active'));
            document.getElementById(`section-${section}`).classList.add('active');
            
            // Update title
            sectionTitle.textContent = this.textContent.trim();

            // Refresh data
            if (section === 'products') renderProductsTable();
            if (section === 'categories') renderCategoriesList();
            if (section === 'orders') renderOrdersTable();
            if (section === 'customers') renderCustomersTable();
            if (section === 'messages') renderMessagesList();
            if (section === 'dashboard') {
                updateStats();
                renderDashboardWidgets();
            }
        });
    });
}

function initSidebarToggle() {
    const toggle = document.getElementById('sidebar-toggle');
    const sidebar = document.querySelector('.admin-sidebar');
    
    if (toggle && sidebar) {
        toggle.addEventListener('click', function() {
            sidebar.classList.toggle('collapsed');
        });
    }
}

// ========================================
// STATS
// ========================================
function updateStats() {
    const allProducts = getAllProducts();
    const orders = getOrders();
    const customers = getCustomers();
    
    const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
    
    document.getElementById('stat-products').textContent = allProducts.length;
    document.getElementById('stat-orders').textContent = orders.length;
    document.getElementById('stat-revenue').textContent = `$${totalRevenue.toFixed(0)}`;
    document.getElementById('stat-customers').textContent = customers.length;
    
    const messages = getMessages();
    const unread = messages.filter(m => !m.read).length;
    const statMessages = document.getElementById('stat-messages');
    if (statMessages) statMessages.textContent = unread;
}

// ========================================
// DASHBOARD WIDGETS
// ========================================
function renderDashboardWidgets() {
    const orders = getOrders();
    const allProducts = getAllProducts();
    
    // Recent Orders
    const recentOrdersEl = document.getElementById('dashboard-recent-orders');
    if (orders.length === 0) {
        recentOrdersEl.innerHTML = '<p class="admin-empty">No orders yet</p>';
    } else {
        const recent = orders.slice(-5).reverse();
        recentOrdersEl.innerHTML = `
            <table class="admin-table admin-table--compact">
                <thead>
                    <tr>
                        <th>Order</th>
                        <th>Customer</th>
                        <th>Total</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${recent.map(order => `
                        <tr>
                            <td>#${order.id}</td>
                            <td>${order.customer?.name || 'Guest'}</td>
                            <td>$${(order.total || 0).toFixed(0)}</td>
                            <td><span class="admin-status admin-status--${order.status || 'pending'}">${order.status || 'pending'}</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }
    
    // Top Products
    const topProductsEl = document.getElementById('dashboard-top-products');
    const productSales = {};
    orders.forEach(order => {
        (order.items || []).forEach(item => {
            productSales[item.name] = (productSales[item.name] || 0) + (item.quantity || 1);
        });
    });
    
    const topProducts = Object.entries(productSales)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
    
    if (topProducts.length === 0) {
        topProductsEl.innerHTML = `
            <div class="admin-top-products">
                ${allProducts.slice(0, 5).map(p => `
                    <div class="admin-top-product">
                        <img src="${p.images[0]}" alt="${p.name}" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 40 40%22><rect fill=%22%231a1a1a%22 width=%2240%22 height=%2240%22/></svg>'">
                        <div>
                            <span class="admin-top-product__name">${p.name}</span>
                            <span class="admin-top-product__price">$${p.price}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    } else {
        topProductsEl.innerHTML = `
            <div class="admin-top-products">
                ${topProducts.map(([name, qty]) => `
                    <div class="admin-top-product">
                        <div>
                            <span class="admin-top-product__name">${name}</span>
                            <span class="admin-top-product__price">${qty} sold</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }
}

// ========================================
// PRODUCTS TABLE
// ========================================
function renderProductsTable(searchQuery = '') {
    const allProducts = getAllProducts();
    const tbody = document.getElementById('products-table-body');
    const categoryFilter = document.getElementById('admin-category-filter');
    const selectedCategory = categoryFilter ? categoryFilter.value : 'all';
    
    let filtered = allProducts;
    
    if (selectedCategory !== 'all') {
        if (selectedCategory.startsWith('parent:')) {
            // Filter by parent category — show all children
            const parentName = selectedCategory.replace('parent:', '');
            const categories = getCategories();
            const parent = categories.find(c => c.name === parentName && c.parentId === null);
            if (parent) {
                const childNames = categories.filter(c => c.parentId === parent.id).map(c => c.name);
                childNames.push(parent.name);
                filtered = filtered.filter(p => childNames.includes(p.category));
            }
        } else {
            filtered = filtered.filter(p => p.category === selectedCategory);
        }
    }
    
    if (searchQuery) {
        const q = searchQuery.toLowerCase();
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(q) || 
            p.category.toLowerCase().includes(q)
        );
    }
    
    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="admin-empty-cell">No products found</td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = filtered.map(product => `
        <tr>
            <td>
                <img src="${product.images[0]}" alt="${product.name}" class="admin-table__image"
                     onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 50 60%22><rect fill=%22%231a1a1a%22 width=%2250%22 height=%2260%22/></svg>'">
            </td>
            <td>
                <span class="admin-table__product-name">${product.name}</span>
            </td>
            <td>${getFullCategoryPath(product.category)}</td>
            <td>$${product.price}</td>
            <td>
                <span class="admin-status admin-status--${product.isNew ? 'new' : 'regular'}">
                    ${product.isNew ? 'New' : 'Active'}
                </span>
            </td>
            <td>
                <div class="admin-table__actions">
                    <button class="admin-action-btn admin-action-btn--edit" onclick="editProduct(${product.id})" title="Edit">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                    </button>
                    <button class="admin-action-btn admin-action-btn--delete" onclick="deleteProduct(${product.id})" title="Delete">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Search & filter events
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('admin-product-search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => renderProductsTable(e.target.value));
    }
    
    const categoryFilter = document.getElementById('admin-category-filter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', () => renderProductsTable(
            document.getElementById('admin-product-search')?.value || ''
        ));
    }
    
    const orderFilter = document.getElementById('order-status-filter');
    if (orderFilter) {
        orderFilter.addEventListener('change', () => renderOrdersTable());
    }
});

// ========================================
// PRODUCT FORM (ADD/EDIT)
// ========================================
function initProductForm() {
    const addBtn = document.getElementById('add-product-btn');
    const form = document.getElementById('product-form');
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('product-form-file');
    
    addBtn.addEventListener('click', () => openProductForm());
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        saveProductForm();
    });
    
    // Upload area events
    if (uploadArea && fileInput) {
        uploadArea.addEventListener('click', () => fileInput.click());
        
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });
        
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            handleFileUpload(e.dataTransfer.files);
        });
        
        fileInput.addEventListener('change', (e) => {
            handleFileUpload(e.target.files);
        });
    }
    
    // Add default color field
    addColorField('Black', '#0a0a0a');
}

let uploadedImages = [];

function handleFileUpload(files) {
    Array.from(files).forEach(file => {
        if (!file.type.startsWith('image/')) return;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            uploadedImages.push(e.target.result);
            renderImagePreview();
        };
        reader.readAsDataURL(file);
    });
}

function renderImagePreview() {
    const preview = document.getElementById('image-preview');
    if (!preview) return;
    
    preview.innerHTML = uploadedImages.map((img, i) => `
        <div class="admin-image-preview__item">
            <img src="${img}" alt="Preview">
            <button type="button" onclick="removeUploadedImage(${i})" class="admin-image-preview__remove">&times;</button>
        </div>
    `).join('');
}

function removeUploadedImage(index) {
    uploadedImages.splice(index, 1);
    renderImagePreview();
}

function openProductForm(productId = null) {
    const modal = document.getElementById('product-form-modal');
    const title = document.getElementById('product-form-title');
    const submitBtn = document.getElementById('product-form-submit');
    const form = document.getElementById('product-form');
    
    form.reset();
    uploadedImages = [];
    renderImagePreview();
    
    if (productId) {
        // Edit mode
        const allProducts = getAllProducts();
        const product = allProducts.find(p => p.id === productId);
        if (!product) return;
        
        title.textContent = 'Edit Product';
        submitBtn.textContent = 'Save Changes';
        
        document.getElementById('product-edit-id').value = product.id;
        document.getElementById('product-form-name').value = product.name;
        document.getElementById('product-form-category').value = product.category;
        document.getElementById('product-form-price').value = product.price;
        document.getElementById('product-form-new').value = product.isNew ? 'true' : 'false';
        document.getElementById('product-form-description').value = product.description;
        document.getElementById('product-form-images').value = product.images.join('\n');
        
        // Render colors
        const colorsContainer = document.getElementById('colors-container');
        colorsContainer.innerHTML = '';
        product.colors.forEach(color => addColorField(color.name, color.hex));
        
        // Render sizes
        const sizesContainer = document.getElementById('sizes-container');
        sizesContainer.innerHTML = '';
        product.sizes.forEach(size => addSizeField(size));
    } else {
        // Add mode
        title.textContent = 'Add New Product';
        submitBtn.textContent = 'Add Product';
        document.getElementById('product-edit-id').value = '';
        
        // Reset colors/sizes
        document.getElementById('colors-container').innerHTML = '';
        document.getElementById('sizes-container').innerHTML = '';
        addColorField('Black', '#0a0a0a');
        addSizeField('One Size');
    }
    
    modal.classList.add('active');
}

function closeProductForm() {
    document.getElementById('product-form-modal').classList.remove('active');
}

function addColorField(name = '', hex = '#000000') {
    const container = document.getElementById('colors-container');
    const div = document.createElement('div');
    div.className = 'admin-color-field';
    div.innerHTML = `
        <input type="color" value="${hex}" class="admin-color-picker">
        <input type="text" value="${name}" placeholder="Color name" class="admin-color-name">
        <button type="button" class="admin-color-remove" onclick="this.parentElement.remove()">&times;</button>
    `;
    container.appendChild(div);
}

function addSizeField(size = '') {
    const container = document.getElementById('sizes-container');
    const div = document.createElement('div');
    div.className = 'admin-size-field';
    div.innerHTML = `
        <input type="text" value="${size}" placeholder="Size" class="admin-size-input">
        <button type="button" class="admin-size-remove" onclick="this.parentElement.remove()">&times;</button>
    `;
    container.appendChild(div);
}

function setSizePreset(type) {
    const container = document.getElementById('sizes-container');
    container.innerHTML = '';
    
    let sizes = [];
    switch (type) {
        case 'clothing':
            sizes = ['XS', 'S', 'M', 'L', 'XL'];
            break;
        case 'onesize':
            sizes = ['One Size'];
            break;
        case 'shoes':
            sizes = ['38', '39', '40', '41', '42', '43', '44', '45'];
            break;
    }
    
    sizes.forEach(s => addSizeField(s));
}

function saveProductForm() {
    const editId = document.getElementById('product-edit-id').value;
    const name = document.getElementById('product-form-name').value.trim();
    const category = document.getElementById('product-form-category').value.trim();
    const price = parseFloat(document.getElementById('product-form-price').value);
    const isNew = document.getElementById('product-form-new').value === 'true';
    const description = document.getElementById('product-form-description').value.trim();
    const imagesText = document.getElementById('product-form-images').value.trim();
    
    // Collect images
    let images = imagesText ? imagesText.split('\n').map(s => s.trim()).filter(Boolean) : [];
    if (uploadedImages.length > 0) {
        images = images.concat(uploadedImages);
    }
    if (images.length === 0) {
        images = ['data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 300 400%22><rect fill=%22%231a1a1a%22 width=%22300%22 height=%22400%22/><text x=%22150%22 y=%22200%22 fill=%22%23666%22 text-anchor=%22middle%22 font-family=%22sans-serif%22>No Image</text></svg>'];
    }
    
    // Collect colors
    const colorFields = document.querySelectorAll('#colors-container .admin-color-field');
    const colors = [];
    colorFields.forEach(field => {
        const hex = field.querySelector('.admin-color-picker').value;
        const colorName = field.querySelector('.admin-color-name').value.trim() || 'Default';
        colors.push({ name: colorName, hex: hex });
    });
    if (colors.length === 0) {
        colors.push({ name: 'Default', hex: '#0a0a0a' });
    }
    
    // Collect sizes
    const sizeFields = document.querySelectorAll('#sizes-container .admin-size-field');
    const sizes = [];
    sizeFields.forEach(field => {
        const size = field.querySelector('.admin-size-input').value.trim();
        if (size) sizes.push(size);
    });
    if (sizes.length === 0) {
        sizes.push('One Size');
    }
    
    const allProducts = getAllProducts();
    
    if (editId) {
        // Edit existing product
        const index = allProducts.findIndex(p => p.id === parseInt(editId));
        if (index !== -1) {
            allProducts[index] = {
                ...allProducts[index],
                name,
                category,
                price,
                isNew,
                description,
                images,
                colors,
                sizes
            };
            saveAdminProducts(allProducts);
            showAdminNotification('Product updated successfully');
        }
    } else {
        // Add new product
        const maxId = allProducts.reduce((max, p) => Math.max(max, p.id), 0);
        const newProduct = {
            id: maxId + 1,
            name,
            category,
            price,
            isNew,
            description,
            images,
            colors,
            sizes
        };
        allProducts.push(newProduct);
        saveAdminProducts(allProducts);
        showAdminNotification('Product added successfully');
    }
    
    closeProductForm();
    renderProductsTable();
    updateStats();
}

function editProduct(productId) {
    openProductForm(productId);
}

function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    let allProducts = getAllProducts();
    allProducts = allProducts.filter(p => p.id !== productId);
    saveAdminProducts(allProducts);
    
    renderProductsTable();
    updateStats();
    showAdminNotification('Product deleted');
}

// ========================================
// ORDERS TABLE
// ========================================
function renderOrdersTable() {
    const orders = getOrders();
    const tbody = document.getElementById('orders-table-body');
    const statusFilter = document.getElementById('order-status-filter');
    const selectedStatus = statusFilter ? statusFilter.value : 'all';
    
    let filtered = orders;
    if (selectedStatus !== 'all') {
        filtered = filtered.filter(o => o.status === selectedStatus);
    }
    
    // Sort by date descending
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="admin-empty-cell">No orders found</td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = filtered.map(order => `
        <tr>
            <td><strong>#${order.id}</strong></td>
            <td>${order.customer?.name || 'Guest'}</td>
            <td>${(order.items || []).length} item(s)</td>
            <td>$${(order.total || 0).toFixed(0)}</td>
            <td>
                <select class="admin-status-select admin-status--${order.status || 'pending'}" 
                        onchange="updateOrderStatus(${order.id}, this.value)">
                    <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                    <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
                    <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Shipped</option>
                    <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                    <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
            </td>
            <td>${new Date(order.date).toLocaleDateString()}</td>
            <td>
                <button class="admin-action-btn" onclick="viewOrderDetail(${order.id})" title="View Details">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                    </svg>
                </button>
            </td>
        </tr>
    `).join('');
}

function updateOrderStatus(orderId, newStatus) {
    const orders = getOrders();
    const order = orders.find(o => o.id === orderId);
    if (order) {
        order.status = newStatus;
        saveOrders(orders);
        showAdminNotification(`Order #${orderId} status updated to ${newStatus}`);
    }
}

function viewOrderDetail(orderId) {
    const orders = getOrders();
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    const modal = document.getElementById('order-detail-modal');
    const title = document.getElementById('order-detail-title');
    const body = document.getElementById('order-detail-body');
    
    title.textContent = `Order #${order.id}`;
    
    body.innerHTML = `
        <div class="admin-order-detail">
            <div class="admin-order-detail__row">
                <div class="admin-order-detail__section">
                    <h4>Customer Information</h4>
                    <p><strong>Name:</strong> ${order.customer?.name || 'Guest'}</p>
                    <p><strong>Email:</strong> ${order.customer?.email || 'N/A'}</p>
                    <p><strong>Phone:</strong> ${order.customer?.phone || 'N/A'}</p>
                </div>
                <div class="admin-order-detail__section">
                    <h4>Shipping Address</h4>
                    <p>${order.shipping?.address || 'N/A'}</p>
                    <p>${order.shipping?.city || ''} ${order.shipping?.zip || ''}</p>
                    <p>${order.shipping?.country || ''}</p>
                </div>
            </div>
            
            <div class="admin-order-detail__section">
                <h4>Order Items</h4>
                <table class="admin-table admin-table--compact">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Color / Size</th>
                            <th>Qty</th>
                            <th>Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${(order.items || []).map(item => `
                            <tr>
                                <td>${item.name}</td>
                                <td>${item.color || '-'} / ${item.size || '-'}</td>
                                <td>${item.quantity}</td>
                                <td>$${(item.price * item.quantity).toFixed(0)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="admin-order-detail__summary">
                <div class="admin-order-detail__summary-row">
                    <span>Subtotal</span>
                    <span>$${(order.subtotal || order.total || 0).toFixed(0)}</span>
                </div>
                ${order.discount ? `
                    <div class="admin-order-detail__summary-row">
                        <span>Discount</span>
                        <span style="color: var(--color-success);">-$${order.discount.toFixed(0)}</span>
                    </div>
                ` : ''}
                <div class="admin-order-detail__summary-row">
                    <span>Shipping</span>
                    <span>$${(order.shippingCost || 0).toFixed(0)}</span>
                </div>
                <div class="admin-order-detail__summary-row total">
                    <span>Total</span>
                    <span>$${(order.total || 0).toFixed(0)}</span>
                </div>
            </div>
            
            <div class="admin-order-detail__footer">
                <span class="admin-status admin-status--${order.status || 'pending'}">${order.status || 'pending'}</span>
                <span>Placed on ${new Date(order.date).toLocaleString()}</span>
            </div>
        </div>
    `;
    
    modal.classList.add('active');
}

function closeOrderDetail() {
    document.getElementById('order-detail-modal').classList.remove('active');
}

// ========================================
// CUSTOMERS TABLE
// ========================================
function renderCustomersTable() {
    const customers = getCustomers();
    const tbody = document.getElementById('customers-table-body');
    
    if (customers.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="admin-empty-cell">No customers yet</td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = customers.map(customer => `
        <tr>
            <td><strong>${customer.name}</strong></td>
            <td>${customer.email}</td>
            <td>${customer.orderCount || 0}</td>
            <td>$${(customer.totalSpent || 0).toFixed(0)}</td>
            <td>${new Date(customer.registeredDate || Date.now()).toLocaleDateString()}</td>
        </tr>
    `).join('');
}

// ========================================
// CATEGORIES MANAGEMENT
// ========================================
function renderCategoriesList() {
    const categories = getCategories();
    const container = document.getElementById('categories-list');
    if (!container) return;

    if (categories.length === 0) {
        container.innerHTML = '<p class="admin-empty">No categories yet</p>';
        return;
    }

    const allProducts = getAllProducts();
    const parents = categories.filter(c => c.parentId === null);

    const editIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`;
    const deleteIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>`;
    const addSubIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`;

    let html = '<div class="admin-cat-tree">';

    parents.forEach(parent => {
        const children = categories.filter(c => c.parentId === parent.id);
        const parentProductCount = children.reduce((sum, child) => {
            return sum + allProducts.filter(p => p.category === child.name).length;
        }, allProducts.filter(p => p.category === parent.name).length);

        html += `
        <div class="admin-cat-parent">
            <div class="admin-cat-parent__row">
                <div class="admin-cat-parent__info">
                    <button class="admin-cat-toggle" onclick="this.closest('.admin-cat-parent').classList.toggle('collapsed')">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
                    </button>
                    <strong>${parent.name}</strong>
                    <span class="admin-cat-count">${parentProductCount} product${parentProductCount !== 1 ? 's' : ''}</span>
                </div>
                <div class="admin-table__actions">
                    <button class="admin-action-btn admin-action-btn--add" onclick="openCategoryForm(null, ${parent.id})" title="Add Subcategory">${addSubIcon}</button>
                    <button class="admin-action-btn admin-action-btn--edit" onclick="editCategory(${parent.id})" title="Edit">${editIcon}</button>
                    <button class="admin-action-btn admin-action-btn--delete" onclick="deleteCategory(${parent.id})" title="Delete">${deleteIcon}</button>
                </div>
            </div>
            <div class="admin-cat-children">
                ${children.length === 0 ? '<div class="admin-cat-child admin-cat-child--empty">No subcategories</div>' : children.map(child => {
                    const count = allProducts.filter(p => p.category === child.name).length;
                    return `
                    <div class="admin-cat-child">
                        <div class="admin-cat-child__info">
                            <span class="admin-cat-child__line"></span>
                            ${child.name}
                            <span class="admin-cat-count">${count}</span>
                        </div>
                        <div class="admin-table__actions">
                            <button class="admin-action-btn admin-action-btn--edit" onclick="editCategory(${child.id})" title="Edit">${editIcon}</button>
                            <button class="admin-action-btn admin-action-btn--delete" onclick="deleteCategory(${child.id})" title="Delete">${deleteIcon}</button>
                        </div>
                    </div>
                    `;
                }).join('')}
            </div>
        </div>
        `;
    });

    html += '</div>';
    container.innerHTML = html;
}

function initCategoryForm() {
    const addBtn = document.getElementById('add-category-btn');
    const form = document.getElementById('category-form');

    if (addBtn) {
        addBtn.addEventListener('click', () => openCategoryForm());
    }

    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            saveCategoryForm();
        });
    }
}

function openCategoryForm(categoryId = null, defaultParentId = null) {
    const modal = document.getElementById('category-form-modal');
    const title = document.getElementById('category-form-title');
    const submitBtn = document.getElementById('category-form-submit');
    const form = document.getElementById('category-form');
    const editIdInput = document.getElementById('category-edit-id');
    const nameInput = document.getElementById('category-name-input');
    const parentSelect = document.getElementById('category-parent-select');
    const parentGroup = parentSelect.closest('.admin-form-group');

    form.reset();

    // Populate parent select
    const parents = getParentCategories();
    parentSelect.innerHTML = '<option value="">— None (Main Category) —</option>';
    parents.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.name;
        parentSelect.appendChild(opt);
    });

    if (categoryId) {
        // Edit mode — show parent select so user can move category
        const categories = getCategories();
        const cat = categories.find(c => c.id === categoryId);
        if (!cat) return;

        title.textContent = 'Edit Category';
        submitBtn.textContent = 'Save Changes';
        editIdInput.value = cat.id;
        nameInput.value = cat.name;
        parentSelect.value = cat.parentId || '';
        parentGroup.style.display = '';

        // If editing a parent — remove it from parent options
        if (cat.parentId === null) {
            const selfOpt = parentSelect.querySelector(`option[value="${cat.id}"]`);
            if (selfOpt) selfOpt.remove();
        }
    } else if (defaultParentId) {
        // Adding subcategory — hide parent select, lock to parent
        title.textContent = 'Add Subcategory';
        submitBtn.textContent = 'Add Subcategory';
        editIdInput.value = '';
        parentSelect.value = defaultParentId;
        parentGroup.style.display = 'none';
    } else {
        // Adding parent category — hide parent select, force no parent
        title.textContent = 'Add Parent Category';
        submitBtn.textContent = 'Add Category';
        editIdInput.value = '';
        parentSelect.value = '';
        parentGroup.style.display = 'none';
    }

    modal.classList.add('active');
}

function closeCategoryForm() {
    document.getElementById('category-form-modal').classList.remove('active');
}

function saveCategoryForm() {
    const editId = document.getElementById('category-edit-id').value;
    const name = document.getElementById('category-name-input').value.trim();
    const parentIdVal = document.getElementById('category-parent-select').value;
    const parentId = parentIdVal ? parseInt(parentIdVal) : null;

    if (!name) return;

    const categories = getCategories();

    if (editId) {
        // Edit
        const index = categories.findIndex(c => c.id === parseInt(editId));
        if (index !== -1) {
            const oldName = categories[index].name;
            const oldParentId = categories[index].parentId;
            categories[index].name = name;
            categories[index].parentId = parentId;
            saveCategories(categories);

            // Also update product categories if name changed
            if (oldName !== name) {
                const allProducts = getAllProducts();
                allProducts.forEach(p => {
                    if (p.category === oldName) p.category = name;
                });
                saveAdminProducts(allProducts);
            }

            showAdminNotification('Category updated');
        }
    } else {
        // Check duplicates
        if (categories.find(c => c.name.toLowerCase() === name.toLowerCase())) {
            showAdminNotification('This category already exists', 'error');
            return;
        }

        const maxId = categories.reduce((max, c) => Math.max(max, c.id), 0);
        categories.push({ id: maxId + 1, name, parentId });
        saveCategories(categories);
        showAdminNotification('Category added');
    }

    closeCategoryForm();
    renderCategoriesList();
    updateCategorySelects();
    renderProductsTable();
}

function editCategory(categoryId) {
    openCategoryForm(categoryId);
}

function deleteCategory(categoryId) {
    const categories = getCategories();
    const cat = categories.find(c => c.id === categoryId);
    if (!cat) return;

    const allProducts = getAllProducts();
    const children = categories.filter(c => c.parentId === categoryId);
    const isParent = cat.parentId === null;

    // Count products in this category + children
    let affectedNames = [cat.name];
    if (isParent) {
        children.forEach(ch => affectedNames.push(ch.name));
    }
    const count = allProducts.filter(p => affectedNames.includes(p.category)).length;

    let msg = `Are you sure you want to delete "${cat.name}"?`;
    if (isParent && children.length > 0) {
        msg += `\n\nThis will also delete ${children.length} subcategorie(s): ${children.map(c => c.name).join(', ')}.`;
    }
    if (count > 0) {
        msg += `\n\n${count} product(s) will become "Uncategorized".`;
    }
    if (!confirm(msg)) return;

    // Update products
    if (count > 0) {
        allProducts.forEach(p => {
            if (affectedNames.includes(p.category)) p.category = 'Uncategorized';
        });
        saveAdminProducts(allProducts);
    }

    // Remove category + children if parent
    let idsToRemove = [categoryId];
    if (isParent) {
        children.forEach(ch => idsToRemove.push(ch.id));
    }
    const updated = categories.filter(c => !idsToRemove.includes(c.id));
    saveCategories(updated);

    renderCategoriesList();
    updateCategorySelects();
    renderProductsTable();
    showAdminNotification('Category deleted');
}

// Update all category select/dropdown elements
function updateCategorySelects() {
    const categories = getCategories();
    const parents = categories.filter(c => c.parentId === null);

    // Update admin category filter
    const categoryFilter = document.getElementById('admin-category-filter');
    if (categoryFilter) {
        const selectedVal = categoryFilter.value;
        categoryFilter.innerHTML = '<option value="all">All Categories</option>';
        parents.forEach(parent => {
            const optGroup = document.createElement('optgroup');
            optGroup.label = parent.name;
            // Add parent itself as option
            const parentOpt = document.createElement('option');
            parentOpt.value = `parent:${parent.name}`;
            parentOpt.textContent = `All ${parent.name}`;
            optGroup.appendChild(parentOpt);
            // Add children
            const children = categories.filter(c => c.parentId === parent.id);
            children.forEach(child => {
                const opt = document.createElement('option');
                opt.value = child.name;
                opt.textContent = child.name;
                optGroup.appendChild(opt);
            });
            categoryFilter.appendChild(optGroup);
        });
        categoryFilter.value = selectedVal;
    }

    // Update product form category select
    const productCategorySelect = document.getElementById('product-form-category');
    if (productCategorySelect) {
        const currentVal = productCategorySelect.value;
        productCategorySelect.innerHTML = '<option value="">Select category...</option>';
        parents.forEach(parent => {
            const optGroup = document.createElement('optgroup');
            optGroup.label = parent.name;
            const children = categories.filter(c => c.parentId === parent.id);
            if (children.length === 0) {
                // No children — allow selecting parent directly
                const opt = document.createElement('option');
                opt.value = parent.name;
                opt.textContent = parent.name;
                optGroup.appendChild(opt);
            } else {
                children.forEach(child => {
                    const opt = document.createElement('option');
                    opt.value = child.name;
                    opt.textContent = child.name;
                    optGroup.appendChild(opt);
                });
            }
            productCategorySelect.appendChild(optGroup);
        });
        if (currentVal) productCategorySelect.value = currentVal;
    }
}

// ========================================
// SETTINGS
// ========================================
function initSettingsForms() {
    // Change password
    const passwordForm = document.getElementById('change-password-form');
    if (passwordForm) {
        passwordForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const current = document.getElementById('current-password').value;
            const newPass = document.getElementById('new-password').value;
            const confirm = document.getElementById('confirm-password').value;
            const msg = document.getElementById('password-message');
            
            if (current !== getAdminPassword()) {
                msg.textContent = 'Current password is incorrect';
                msg.className = 'admin-message error';
                return;
            }
            
            if (newPass !== confirm) {
                msg.textContent = 'New passwords do not match';
                msg.className = 'admin-message error';
                return;
            }
            
            if (newPass.length < 4) {
                msg.textContent = 'Password must be at least 4 characters';
                msg.className = 'admin-message error';
                return;
            }
            
            setAdminPassword(newPass);
            msg.textContent = 'Password updated successfully!';
            msg.className = 'admin-message success';
            passwordForm.reset();
        });
    }
    
    // Promo codes
    const addPromoBtn = document.getElementById('add-promo-btn');
    if (addPromoBtn) {
        addPromoBtn.addEventListener('click', () => {
            document.getElementById('promo-form-modal').classList.add('active');
        });
    }
    
    const promoForm = document.getElementById('promo-code-form');
    if (promoForm) {
        promoForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const code = document.getElementById('promo-code-input').value.trim().toUpperCase();
            const discount = parseInt(document.getElementById('promo-discount-input').value);
            
            const codes = getPromoCodes();
            
            if (codes.find(c => c.code === code)) {
                showAdminNotification('This promo code already exists', 'error');
                return;
            }
            
            codes.push({ code, discount });
            savePromoCodes(codes);
            
            closePromoForm();
            renderPromoCodes();
            showAdminNotification('Promo code added');
            promoForm.reset();
        });
    }
}

function closePromoForm() {
    document.getElementById('promo-form-modal').classList.remove('active');
}

function renderPromoCodes() {
    const codes = getPromoCodes();
    const container = document.getElementById('promo-codes-list');
    if (!container) return;
    
    if (codes.length === 0) {
        container.innerHTML = '<p class="admin-empty">No promo codes</p>';
        return;
    }
    
    container.innerHTML = `
        <table class="admin-table admin-table--compact">
            <thead>
                <tr>
                    <th>Code</th>
                    <th>Discount</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${codes.map((code, index) => `
                    <tr>
                        <td><code>${code.code}</code></td>
                        <td>${code.discount}%</td>
                        <td>
                            <button class="admin-action-btn admin-action-btn--delete" onclick="deletePromoCode(${index})" title="Delete">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <polyline points="3 6 5 6 21 6"/>
                                    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                                </svg>
                            </button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function deletePromoCode(index) {
    const codes = getPromoCodes();
    codes.splice(index, 1);
    savePromoCodes(codes);
    renderPromoCodes();
    showAdminNotification('Promo code deleted');
}

// ========================================
// CONTACT EMAIL SETTINGS
// ========================================
function getContactEmail() {
    return localStorage.getItem('bysabr_contact_email') || '';
}

function saveContactEmail(email) {
    localStorage.setItem('bysabr_contact_email', email);
}

function initContactEmailForm() {
    const form = document.getElementById('contact-email-form');
    const input = document.getElementById('contact-email-setting');
    if (!form || !input) return;

    // Load saved email
    input.value = getContactEmail();

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const email = input.value.trim();
        saveContactEmail(email);
        const msg = document.getElementById('contact-email-message');
        if (msg) {
            msg.textContent = email ? 'Contact email saved!' : 'Contact email cleared';
            msg.className = 'admin-message success';
        }
        showAdminNotification(email ? 'Contact email saved' : 'Contact email cleared');
    });
}

// ========================================
// MESSAGES
// ========================================
function getMessages() {
    return JSON.parse(localStorage.getItem('bysabr_messages')) || [];
}

function saveMessages(messages) {
    localStorage.setItem('bysabr_messages', JSON.stringify(messages));
}

function updateMessagesBadge() {
    const messages = getMessages();
    const unread = messages.filter(m => !m.read).length;
    const badge = document.getElementById('messages-badge');
    if (badge) {
        badge.textContent = unread;
        badge.style.display = unread > 0 ? 'inline-flex' : 'none';
    }
}

function renderMessagesList() {
    const container = document.getElementById('messages-list');
    if (!container) return;

    const messages = getMessages();
    updateMessagesBadge();

    if (messages.length === 0) {
        container.innerHTML = '<p class="admin-empty">No messages yet</p>';
        return;
    }

    // Sort newest first
    const sorted = [...messages].sort((a, b) => new Date(b.date) - new Date(a.date));

    container.innerHTML = sorted.map(msg => `
        <div class="admin-message-item ${msg.read ? '' : 'unread'}" data-id="${msg.id}">
            <div class="admin-message-item__header">
                <div class="admin-message-item__sender">
                    ${!msg.read ? '<span class="admin-message-dot"></span>' : ''}
                    <strong>${escapeHtml(msg.name)}</strong>
                    <span class="admin-message-item__email">${escapeHtml(msg.email)}</span>
                    ${msg.country ? `<span class="admin-message-item__country">${escapeHtml(msg.country)}</span>` : ''}
                </div>
                <span class="admin-message-item__date">${formatMessageDate(msg.date)}</span>
            </div>
            <div class="admin-message-item__preview">${escapeHtml(msg.message).substring(0, 120)}${msg.message.length > 120 ? '...' : ''}</div>
            <div class="admin-message-item__actions">
                <button class="admin-action-btn" onclick="viewMessage('${msg.id}')" title="View">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                    </svg>
                </button>
                <button class="admin-action-btn admin-action-btn--delete" onclick="deleteMessage('${msg.id}')" title="Delete">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                    </svg>
                </button>
            </div>
        </div>
    `).join('');
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
}

function formatMessageDate(dateStr) {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now - d;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
    if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
    if (diff < 604800000) return Math.floor(diff / 86400000) + 'd ago';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function viewMessage(id) {
    const messages = getMessages();
    const msg = messages.find(m => m.id === id);
    if (!msg) return;

    // Mark as read
    msg.read = true;
    saveMessages(messages);
    updateMessagesBadge();
    renderMessagesList();

    const body = document.getElementById('message-detail-body');
    body.innerHTML = `
        <div class="admin-message-detail">
            <div class="admin-message-detail__field">
                <label>From</label>
                <p>${escapeHtml(msg.name)}</p>
            </div>
            <div class="admin-message-detail__field">
                <label>Email</label>
                <p><a href="mailto:${escapeHtml(msg.email)}">${escapeHtml(msg.email)}</a></p>
            </div>
            ${msg.phone ? `
            <div class="admin-message-detail__field">
                <label>Phone</label>
                <p><a href="tel:${escapeHtml(msg.phone)}">${escapeHtml(msg.phone)}</a></p>
            </div>` : ''}
            ${msg.country ? `
            <div class="admin-message-detail__field">
                <label>Country</label>
                <p>${escapeHtml(msg.country)}</p>
            </div>` : ''}
            <div class="admin-message-detail__field">
                <label>Date</label>
                <p>${new Date(msg.date).toLocaleString()}</p>
            </div>
            <div class="admin-message-detail__field">
                <label>Message</label>
                <div class="admin-message-detail__body">${escapeHtml(msg.message).replace(/\n/g, '<br>')}</div>
            </div>
            <div style="display:flex;gap:0.5rem;margin-top:1.5rem;">
                <a href="mailto:${escapeHtml(msg.email)}?subject=Re: Message from bysabr&body=%0A%0A--- Original Message ---%0AFrom: ${encodeURIComponent(msg.name)}%0ADate: ${encodeURIComponent(new Date(msg.date).toLocaleString())}%0A%0A${encodeURIComponent(msg.message)}" class="btn btn--primary btn--sm">Reply via Email</a>
                <button class="btn btn--outline btn--sm admin-btn--danger" onclick="deleteMessage('${msg.id}');document.getElementById('message-detail-modal').classList.remove('active');">Delete</button>
            </div>
        </div>
    `;

    document.getElementById('message-detail-modal').classList.add('active');
}

function deleteMessage(id) {
    const messages = getMessages().filter(m => m.id !== id);
    saveMessages(messages);
    renderMessagesList();
    updateMessagesBadge();
    showAdminNotification('Message deleted');
}

function initMessagesSection() {
    updateMessagesBadge();

    const markAllBtn = document.getElementById('mark-all-read-btn');
    if (markAllBtn) {
        markAllBtn.addEventListener('click', function() {
            const messages = getMessages();
            messages.forEach(m => m.read = true);
            saveMessages(messages);
            renderMessagesList();
            updateMessagesBadge();
            showAdminNotification('All messages marked as read');
        });
    }

    const deleteAllBtn = document.getElementById('delete-all-messages-btn');
    if (deleteAllBtn) {
        deleteAllBtn.addEventListener('click', function() {
            if (!confirm('Delete all messages? This cannot be undone.')) return;
            saveMessages([]);
            renderMessagesList();
            updateMessagesBadge();
            showAdminNotification('All messages deleted');
        });
    }
}

// ========================================
// DATA MANAGEMENT
// ========================================
function initDataManagement() {
    const exportBtn = document.getElementById('export-data-btn');
    const importBtn = document.getElementById('import-data-btn');
    const importFile = document.getElementById('import-file');
    const resetBtn = document.getElementById('reset-data-btn');
    
    if (exportBtn) {
        exportBtn.addEventListener('click', function() {
            const data = {
                products: getAllProducts(),
                orders: getOrders(),
                customers: getCustomers(),
                promoCodes: getPromoCodes(),
                categories: getCategories(),
                messages: getMessages(),
                contactEmail: getContactEmail(),
                exportDate: new Date().toISOString()
            };
            
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `bysabr-backup-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
            
            showAdminNotification('Data exported successfully');
        });
    }
    
    if (importBtn && importFile) {
        importBtn.addEventListener('click', () => importFile.click());
        
        importFile.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const data = JSON.parse(e.target.result);
                    
                    if (data.products) saveAdminProducts(data.products);
                    if (data.orders) saveOrders(data.orders);
                    if (data.customers) saveCustomers(data.customers);
                    if (data.promoCodes) savePromoCodes(data.promoCodes);
                    if (data.categories) saveCategories(data.categories);
                    if (data.messages) saveMessages(data.messages);
                    if (data.contactEmail !== undefined) saveContactEmail(data.contactEmail);
                    
                    showAdminNotification('Data imported successfully');
                    
                    // Refresh everything
                    updateStats();
                    renderCategoriesList();
                    updateCategorySelects();
                    renderProductsTable();
                    renderOrdersTable();
                    renderCustomersTable();
                    renderPromoCodes();
                    renderMessagesList();
                    renderDashboardWidgets();
                    const emailInput = document.getElementById('contact-email-setting');
                    if (emailInput) emailInput.value = getContactEmail();
                } catch (err) {
                    showAdminNotification('Invalid file format', 'error');
                }
            };
            reader.readAsText(file);
            importFile.value = '';
        });
    }
    
    if (resetBtn) {
        resetBtn.addEventListener('click', function() {
            if (!confirm('Are you sure? This will delete all products, orders, customers, and reset to defaults.')) return;
            if (!confirm('This action CANNOT be undone. Continue?')) return;
            
            localStorage.removeItem('bysabr_admin_products');
            localStorage.removeItem('bysabr_orders');
            localStorage.removeItem('bysabr_customers');
            localStorage.removeItem('bysabr_promo_codes');
            localStorage.removeItem('bysabr_categories');
            localStorage.removeItem('bysabr_admin_password');
            localStorage.removeItem('bysabr_messages');
            localStorage.removeItem('bysabr_contact_email');
            
            showAdminNotification('All data has been reset');
            
            setTimeout(() => location.reload(), 1000);
        });
    }
}

// ========================================
// MODAL BACKDROP CLOSE
// ========================================
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('admin-modal__backdrop')) {
        const modal = e.target.closest('.admin-modal');
        if (modal) modal.classList.remove('active');
    }
});

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        document.querySelectorAll('.admin-modal.active').forEach(m => m.classList.remove('active'));
    }
});

// ========================================
// INITIALIZE
// ========================================
document.addEventListener('DOMContentLoaded', initLogin);
