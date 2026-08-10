/* ========================================
   BYSABR ADMIN PANEL - JavaScript
   ======================================== */

// ========================================
// ADMIN CONFIGURATION
// ========================================
const ADMIN_DEFAULT_USERNAME = 'admin';
const ADMIN_DEFAULT_PASSWORD = 'by$abr01';

// ========================================
// HELPERS
// ========================================
function fmtNum(n) { return Math.round(n).toLocaleString('ru-RU'); }
function fmtPrice(n) { return '$' + fmtNum(n); }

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
function showAdminNotification(message, type = 'success', duration = 3000) {
    const notification = document.getElementById('admin-notification');
    if (!notification) return;
    notification.innerHTML = message;
    notification.className = `admin-notification ${type} show`;
    clearTimeout(notification._hideTimer);
    notification._hideTimer = setTimeout(() => notification.classList.remove('show'), duration);
}

// ========================================
// NEW ORDER WATCHER (polling)
// ========================================
let _knownOrderCount = -1;

function initNewOrderWatcher() {
    _knownOrderCount = getOrders().length;
    setInterval(() => {
        const current = getOrders();
        if (_knownOrderCount < 0) { _knownOrderCount = current.length; return; }
        if (current.length > _knownOrderCount) {
            const newOrders = current.slice(_knownOrderCount);
            _knownOrderCount = current.length;
            newOrders.forEach(showNewOrderBanner);
        }
    }, 5000);
}

function showNewOrderBanner(order) {
    const el = document.createElement('div');
    el.className = 'new-order-banner';
    el.innerHTML = `
        <div class="new-order-banner__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 001.99 1.61h9.72a2 2 0 001.99-1.61L23 6H6"/></svg>
        </div>
        <div class="new-order-banner__body">
            <div class="new-order-banner__title">Новый заказ #${order.id}</div>
            <div class="new-order-banner__sub">${escapeHtml(order.customer?.name || 'Guest')} — ${fmtPrice(order.total||0)}</div>
        </div>
        <button class="new-order-banner__view" onclick="switchSection('orders');this.closest('.new-order-banner').remove()">Открыть</button>
        <button class="new-order-banner__close" onclick="this.closest('.new-order-banner').remove()">×</button>
    `;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('new-order-banner--in'));
    setTimeout(() => { el.classList.remove('new-order-banner--in'); setTimeout(() => el.remove(), 400); }, 12000);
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
    setTimeout(() => renderDashboardWidgets(), 150);
    initProductForm();
    initSettingsForms();
    initContactEmailForm();
    initMessagesSection();
    renderMessagesList();
    initDataManagement();
    initCRM();
    
    initNewOrderWatcher();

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
            if (section === 'customers') { renderCustomersTable(); renderRegisteredUsers(); }
            if (section === 'messages') renderMessagesList();
            if (section === 'inventory') renderInventory();
            if (section === 'customers') renderCustomersTable();
            if (section === 'dashboard') {
                updateStats();
                renderDashboardWidgets();
            }
        });
    });
}

function switchSection(sectionName) {
    const navItems = document.querySelectorAll('.admin-nav-item[data-section]');
    navItems.forEach(n => {
        if (n.dataset.section === sectionName) n.click();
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
    const users = JSON.parse(localStorage.getItem('bysabr_users')) || [];

    const totalRevenue = orders.reduce((sum, o) => sum + (parseFloat(o.total) || 0), 0);

    // Avg daily revenue
    let dailyRev = 0;
    if (orders.length > 0) {
        const dates = orders.map(o => new Date(o.date || o.createdAt || 0).getTime()).filter(Boolean);
        const minDate = Math.min(...dates);
        const daysDiff = Math.max(1, Math.ceil((Date.now() - minDate) / 86400000));
        dailyRev = totalRevenue / daysDiff;
    }

    // Inventory stats
    const withQty = allProducts.filter(p => p.quantity != null);
    const invCost = withQty.reduce((s,p) => s + (p.costPrice||0)*(p.quantity||0), 0);

    // Profit = revenue - cost of goods sold (estimated from orders)
    let cogs = 0;
    orders.forEach(o => {
        (o.items||[]).forEach(item => {
            const p = allProducts.find(x => x.id === item.id);
            if (p && p.costPrice) cogs += p.costPrice * (item.quantity||1);
        });
    });
    const profit = totalRevenue - cogs;

    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setVal('stat-products', fmtNum(allProducts.length));
    setVal('stat-orders', fmtNum(orders.length));
    setVal('stat-revenue', fmtPrice(totalRevenue));
    setVal('stat-customers', fmtNum(customers.length));
    setVal('stat-daily-revenue', fmtPrice(dailyRev));
    setVal('stat-users', fmtNum(users.length));
    setVal('stat-inv-cost', invCost > 0 ? fmtPrice(invCost) : '—');
    setVal('stat-profit', totalRevenue > 0 ? fmtPrice(profit) : '—');

    const messages = getMessages();
    const unread = messages.filter(m => !m.read).length;
    setVal('stat-messages', unread);
}

// ========================================
// DASHBOARD WIDGETS
// ========================================
function renderDashboardWidgets() {
    const orders = getOrders();
    const allProducts = getAllProducts();

    // Build monthly data (last 6 months)
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push({ label: d.toLocaleString('en-US', {month:'short'}), m: d.getMonth(), y: d.getFullYear(), rev: 0, count: 0, profit: 0 });
    }
    orders.forEach(o => {
        const d = new Date(o.date || o.createdAt || 0);
        const m = months.find(x => x.m === d.getMonth() && x.y === d.getFullYear());
        if (!m) return;
        const rev = parseFloat(o.total) || 0;
        m.rev += rev;
        m.count += 1;
        let cogs = 0;
        (o.items||[]).forEach(item => {
            const p = allProducts.find(x => x.id === item.id);
            if (p && p.costPrice) cogs += p.costPrice * (item.quantity||1);
        });
        m.profit += rev - cogs;
    });

    const drawChart = (elId, data, key, formatter) => {
        const el = document.getElementById(elId);
        if (!el) return;
        const max = Math.max(...data.map(m => m[key]), 1);
        el.innerHTML = data.map(m => `
            <div class="crm-bar-item">
                <span class="crm-bar-item__value">${m[key] > 0 ? formatter(m[key]) : ''}</span>
                <div class="crm-bar-item__bar" style="height:4px" data-h="${Math.max(4, Math.round((m[key]/max)*100))}"></div>
                <span class="crm-bar-item__label">${m.label}</span>
            </div>`).join('');
        // Animate bars after paint
        requestAnimationFrame(() => requestAnimationFrame(() => {
            el.querySelectorAll('.crm-bar-item__bar').forEach(bar => {
                bar.style.height = bar.dataset.h + '%';
            });
        }));
    };
    drawChart('revenue-chart', months, 'rev', fmtPrice);
    drawChart('orders-chart', months, 'count', fmtNum);
    drawChart('profit-chart', months, 'profit', fmtPrice);

    // Top products by revenue
    const pm = {};
    orders.forEach(o => { (o.items||[]).forEach(item => { const k = item.name||'Unknown'; if (!pm[k]) pm[k] = {count:0, rev:0, img: item.image||''}; pm[k].count += item.quantity||1; pm[k].rev += (parseFloat(item.price)||0)*(item.quantity||1); }); });
    const tp = Object.entries(pm).sort((a,b) => b[1].rev - a[1].rev).slice(0, 5);
    const topProductsEl = document.getElementById('dashboard-top-products');
    if (topProductsEl) {
        if (tp.length > 0) {
            topProductsEl.innerHTML = tp.map(([name, d]) => `
                <div class="crm-product-row">
                    <span class="crm-product-row__name">${escapeHtml(name)}</span>
                    <span class="crm-product-row__count">×${d.count}</span>
                    <span class="crm-product-row__revenue">${fmtPrice(d.rev)}</span>
                </div>`).join('');
        } else {
            topProductsEl.innerHTML = allProducts.slice(0, 5).map(p => `
                <div class="crm-product-row">
                    <span class="crm-product-row__name">${escapeHtml(p.name)}</span>
                    <span class="crm-product-row__count">${p.quantity != null ? fmtNum(p.quantity) + ' in stock' : '∞'}</span>
                    <span class="crm-product-row__revenue">${fmtPrice(p.price)}</span>
                </div>`).join('') || '<p class="admin-empty">No products yet</p>';
        }
    }

    // Orders grouped by status
    const recentOrdersEl = document.getElementById('dashboard-recent-orders');
    if (orders.length === 0) {
        recentOrdersEl.innerHTML = '<p class="admin-empty">No orders yet</p>';
    } else {
        const statusOrder = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
        const grouped = {};
        statusOrder.forEach(s => { grouped[s] = []; });
        orders.forEach(o => {
            const s = o.status || 'pending';
            if (!grouped[s]) grouped[s] = [];
            grouped[s].push(o);
        });

        const sections = statusOrder.filter(s => grouped[s].length > 0).map(s => {
            const list = grouped[s].sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
            const rows = list.map(order => {
                const shortages = getOrderShortages(order);
                const hasIssue = shortages.length > 0;
                const shortHint = hasIssue ? shortages.map(s => `−${s.short} ${escapeHtml(s.name)}`).join(', ') : '';
                return `<tr${hasIssue ? ' class="order-stock-warning"' : ''}>
                    <td><strong>#${order.id}</strong>${hasIssue ? ` <span class="order-oos-badge" title="${shortHint}">⚠ нехватка</span>` : ''}</td>
                    <td>${escapeHtml(order.customer?.name || 'Guest')}</td>
                    <td>${(order.items||[]).map(i=>escapeHtml(i.name)).join(', ')}</td>
                    <td>${fmtPrice(order.total||0)}</td>
                    <td>${new Date(order.date).toLocaleDateString()}</td>
                    <td><button class="btn btn--outline btn--sm" onclick="viewOrderDetail(${order.id})" style="padding:2px 8px">View</button></td>
                </tr>`;
            }).join('');
            return `
                <div class="dash-order-group">
                    <div class="dash-order-group__header">
                        <span class="admin-status admin-status--${s}">${s.charAt(0).toUpperCase()+s.slice(1)}</span>
                        <span class="dash-order-group__count">${grouped[s].length} order${grouped[s].length !== 1 ? 's' : ''}</span>
                    </div>
                    <table class="admin-table admin-table--compact">
                        <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Date</th><th></th></tr></thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>`;
        }).join('');
        recentOrdersEl.innerHTML = sections;
    }
}

// ========================================
// PRODUCTS TABLE
// ========================================
function autoExpireNewArrivals() {
    const products = getAllProducts();
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    let changed = false;
    products.forEach(p => {
        if (p.isNew && p.newSince && new Date(p.newSince).getTime() < thirtyDaysAgo) {
            p.isNew = false;
            changed = true;
        }
    });
    if (changed) saveAdminProducts(products);
}

function renderProductsTable(searchQuery = '') {
    autoExpireNewArrivals();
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
        tbody.innerHTML = `<tr><td colspan="7" class="admin-empty-cell">No products found</td></tr>`;
        updateProductsSummary([], allProducts.length);
        return;
    }

    tbody.innerHTML = filtered.map(product => {
        const hasQty = product.quantity != null;
        const qty = hasQty ? product.quantity : null;
        let stockBadge;
        if (!hasQty || qty === null) {
            stockBadge = `<span class="stock-badge stock-badge--unlimited">∞</span>`;
        } else if (qty === 0) {
            stockBadge = `<span class="stock-badge stock-badge--out">0</span>`;
        } else if (qty <= 3) {
            stockBadge = `<span class="stock-badge stock-badge--low">${qty}</span>`;
        } else {
            stockBadge = `<span class="stock-badge stock-badge--ok">${qty}</span>`;
        }
        const priceCell = product.costPrice
            ? `${fmtPrice(product.price)} <small style="color:var(--color-gray);display:block;">cost ${fmtPrice(product.costPrice)}</small>`
            : fmtPrice(product.price);
        return `
        <tr>
            <td>
                <img src="${product.images[0]}" alt="${product.name}" class="admin-table__image"
                     onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 50 60%22><rect fill=%22%231a1a1a%22 width=%2250%22 height=%2260%22/></svg>'">
            </td>
            <td>
                <span class="admin-table__product-name">${product.name}</span>
                ${product.sku ? `<small style="color:var(--color-gray);display:block;">${product.sku}</small>` : ''}
            </td>
            <td>${getFullCategoryPath(product.category)}</td>
            <td>${priceCell}</td>
            <td>${stockBadge}</td>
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
        </tr>`;
    }).join('');

    updateProductsSummary(filtered, allProducts.length);
}

function getOrderShortages(order) {
    if (['delivered', 'cancelled'].includes(order.status)) return [];
    if (order.stockDeducted) return [];
    const allProducts = getAllProducts();
    const result = [];
    (order.items || []).forEach(item => {
        const p = allProducts.find(p => p.id === item.id);
        if (!p || p.quantity == null) return;
        const need = item.quantity || 1;
        const have = p.quantity;
        if (have < need) result.push({ id: p.id, name: item.name, need, have, short: need - have });
    });
    return result;
}

function orderHasStockIssue(order) {
    return getOrderShortages(order).length > 0;
}

function updateProductsSummary(products, totalCount) {
    const summary = document.getElementById('products-summary');
    if (!summary) return;
    const withQty = products.filter(p => p.quantity != null);
    if (products.length === 0 && !totalCount) { summary.style.display = 'none'; return; }
    summary.style.display = 'grid';
    const totalStock = withQty.reduce((s, p) => s + (p.quantity || 0), 0);
    const totalCost = withQty.reduce((s, p) => s + (p.costPrice || 0) * (p.quantity || 0), 0);
    const totalPotential = products.reduce((s, p) => {
        const q = p.quantity != null ? p.quantity : 0;
        return s + p.price * q;
    }, 0);
    const totalProfit = totalPotential - totalCost;
    document.getElementById('ps-count').textContent = totalCount != null ? `${products.length} / ${totalCount}` : products.length;
    document.getElementById('ps-stock').textContent = withQty.length ? fmtNum(totalStock) : '—';
    document.getElementById('ps-cost').textContent = totalCost > 0 ? fmtPrice(totalCost) : '—';
    document.getElementById('ps-profit').textContent = totalPotential > 0 ? fmtPrice(totalPotential) : '—';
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
        document.getElementById('product-form-sku').value = product.sku || '';
        document.getElementById('product-form-category').value = product.category;
        document.getElementById('product-form-price').value = product.price;
        document.getElementById('product-form-cost').value = product.costPrice || '';
        document.getElementById('product-form-quantity').value = product.quantity != null ? product.quantity : '';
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
    // Get existing sizes to avoid duplicates
    const existing = Array.from(container.querySelectorAll('.admin-size-input')).map(i => i.value.trim());
    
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
    
    sizes.forEach(s => { if (!existing.includes(s)) addSizeField(s); });
}

function generateSKU(id) {
    return 'BY-' + String(id).padStart(4, '0');
}

function saveProductForm() {
    const editId = document.getElementById('product-edit-id').value;
    const name = document.getElementById('product-form-name').value.trim();
    const skuInput = document.getElementById('product-form-sku').value.trim();
    const category = document.getElementById('product-form-category').value.trim();
    const price = parseFloat(document.getElementById('product-form-price').value);
    const costVal = document.getElementById('product-form-cost').value;
    const costPrice = costVal !== '' ? parseFloat(costVal) : null;
    const qtyVal = document.getElementById('product-form-quantity').value;
    const quantity = qtyVal !== '' ? parseInt(qtyVal) : null;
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
                sku: skuInput || allProducts[index].sku || generateSKU(allProducts[index].id),
                category,
                price,
                costPrice,
                quantity,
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
        const newId = maxId + 1;
        const newProduct = {
            id: newId,
            sku: skuInput || generateSKU(newId),
            name,
            category,
            price,
            costPrice,
            quantity,
            isNew,
            newSince: isNew ? new Date().toISOString() : null,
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
    renderStockTable();
    updateProductsSummary(getAllProducts(), getAllProducts().length);
    updateStats();
}

function editProduct(productId) {
    openProductForm(productId);
}

function deleteProduct(productId) {
    const allProducts = getAllProducts();
    const p = allProducts.find(x => x.id === productId);
    if (!p) return;
    if (p.quantity != null && p.quantity > 0) {
        showAdminNotification(`Cannot delete — ${p.quantity} units still in stock`, 'error');
        return;
    }
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    saveAdminProducts(allProducts.filter(x => x.id !== productId));
    renderProductsTable();
    renderStockTable();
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
    
    tbody.innerHTML = filtered.map(order => {
        const shortages = getOrderShortages(order);
        const hasIssue = shortages.length > 0;
        const shortageHtml = hasIssue
            ? shortages.map(s => `<div class="order-shortage-line">⚠ <strong>${escapeHtml(s.name)}</strong>: заказ ${s.need}, есть ${s.have} <span class="order-shortage-need">−${s.short} шт</span></div>`).join('')
            : '';
        return `<tr${hasIssue ? ' class="order-stock-warning"' : ''}>
            <td>
                <strong>#${order.id}</strong>
                ${hasIssue ? '<span class="order-oos-badge">⚠</span>' : ''}
                ${shortageHtml}
            </td>
            <td>${escapeHtml(order.customer?.name || 'Guest')}</td>
            <td>${(order.items || []).length} item(s)</td>
            <td>${fmtPrice(order.total || 0)}</td>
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
        </tr>`;
    }).join('');
}

function quickRestock(productId, btn) {
    const qty = parseInt(prompt('How many units to add to stock?', '10'));
    if (isNaN(qty) || qty <= 0) return;
    const allProducts = getAllProducts();
    const p = allProducts.find(x => x.id === productId);
    if (!p) return;
    p.quantity = (p.quantity || 0) + qty;
    saveAdminProducts(allProducts);
    btn.textContent = `✓ +${qty} added`;
    btn.disabled = true;
    showAdminNotification(`Restocked "${p.name}" +${qty} units`);
    renderOrdersTable();
    updateStats();
}

function updateOrderStatus(orderId, newStatus) {
    const orders = getOrders();
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const prevStatus = order.status;

    // Block move to processing/shipped/delivered if stock is insufficient
    if (!['pending', 'cancelled'].includes(newStatus) && !order.stockDeducted) {
        const shortages = getOrderShortages(order);
        if (shortages.length > 0) {
            const msg = shortages.map(s => `<strong>${escapeHtml(s.name)}</strong>: нужно ${s.need}, есть ${s.have} (не хватает ${s.short})`).join('<br>');
            showAdminNotification('Недостаточно товара:<br>' + msg, 'error', 6000);
            renderOrdersTable();
            return;
        }
    }

    order.status = newStatus;

    // Deduct stock when moving to processing (first non-pending status)
    if (!order.stockDeducted && newStatus === 'processing') {
        const allProducts = getAllProducts();
        (order.items || []).forEach(cartItem => {
            const p = allProducts.find(x => x.id === cartItem.id);
            if (p && p.quantity != null) p.quantity = Math.max(0, p.quantity - (cartItem.quantity || 1));
        });
        saveAdminProducts(allProducts);
        order.stockDeducted = true;
    }

    // Restore stock if cancelled (and stock was deducted)
    if (newStatus === 'cancelled' && order.stockDeducted && prevStatus !== 'cancelled') {
        const allProducts = getAllProducts();
        (order.items || []).forEach(cartItem => {
            const p = allProducts.find(x => x.id === cartItem.id);
            if (p && p.quantity != null) p.quantity += (cartItem.quantity || 1);
        });
        saveAdminProducts(allProducts);
        order.stockDeducted = false;
    }

    saveOrders(orders);
    showAdminNotification(`Order #${orderId} → ${newStatus}`);
    renderDashboardWidgets();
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
                        ${(order.items || []).map(item => {
                            const allProds = getAllProducts();
                            const p = allProds.find(x => x.id === item.id);
                            const need = item.quantity || 1;
                            const have = (p && p.quantity != null) ? p.quantity : null;
                            const short = (have != null && !order.stockDeducted) ? Math.max(0, need - have) : 0;
                            return `<tr${short > 0 ? ' style="background:rgba(239,68,68,0.06)"' : ''}>
                                <td>
                                    ${escapeHtml(item.name)}
                                    ${p && p.sku ? `<small style="color:var(--color-gray);display:block;">${p.sku}</small>` : ''}
                                    ${short > 0 ? `<span class="order-oos-badge">не хватает ${short} шт</span>` : ''}
                                </td>
                                <td>${item.color || '—'} / ${item.size || '—'}</td>
                                <td>${need}${have != null && !order.stockDeducted ? ` <small style="color:var(--color-gray)">(склад: ${have})</small>` : ''}</td>
                                <td>${fmtPrice(item.price * need)}</td>
                                <td></td>
                            </tr>`;
                        }).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="admin-order-detail__summary">
                <div class="admin-order-detail__summary-row">
                    <span>Subtotal</span>
                    <span>${fmtPrice(order.subtotal || order.total || 0)}</span>
                </div>
                ${order.discount ? `
                    <div class="admin-order-detail__summary-row">
                        <span>Discount</span>
                        <span style="color: var(--color-success);">-${fmtPrice(order.discount)}</span>
                    </div>
                ` : ''}
                <div class="admin-order-detail__summary-row">
                    <span>Shipping</span>
                    <span>${fmtPrice(order.shippingCost || 0)}</span>
                </div>
                <div class="admin-order-detail__summary-row total">
                    <span>Total</span>
                    <span>${fmtPrice(order.total || 0)}</span>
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
    let customers = buildCRMCustomers();
    const tbody = document.getElementById('customers-table-body');
    if (!tbody) return;

    // Search filter
    const search = (document.getElementById('crm-customer-search') || {}).value || '';
    const segFilter = (document.getElementById('crm-segment-filter') || {}).value || 'all';
    if (search) {
        const q = search.toLowerCase();
        customers = customers.filter(c => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q));
    }
    if (segFilter !== 'all') customers = customers.filter(c => c.segment === segFilter);

    if (customers.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="admin-empty-cell">No customers found</td></tr>`;
        return;
    }

    tbody.innerHTML = customers.map(c => `
        <tr>
            <td>
                <div style="display:flex;align-items:center;gap:0.75rem;">
                    <div class="crm-profile-avatar" style="width:34px;height:34px;font-size:13px;">${crmInitials(c.name)}</div>
                    <div><div style="font-weight:500;">${escapeHtml(c.name)}</div><div style="font-size:11px;color:var(--color-gray)">${escapeHtml(c.email)}</div></div>
                </div>
            </td>
            <td>${crmSegmentBadge(c.segment)}</td>
            <td>${c.orderCount}</td>
            <td style="color:var(--color-accent);font-weight:600">${fmtPrice(c.totalSpent||0)}</td>
            <td style="font-size:var(--font-size-xs);color:var(--color-gray)">${crmFormatDate(c.lastOrderDate)}</td>
            <td><div class="crm-table-tags">${(c.tags||[]).map(t=>`<span class="crm-table-tag">${t}</span>`).join('')}</div></td>
            <td><button class="btn btn--outline" style="padding:0.3rem 0.8rem;font-size:0.75rem;" onclick="openCRMProfile('${c.id}')">View</button></td>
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
    // Close revision search dropdown when clicking outside
    if (!e.target.closest('.revision-search-wrap')) {
        const el = document.getElementById('revision-search-results');
        if (el) el.style.display = 'none';
    }
});

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        document.querySelectorAll('.admin-modal.active').forEach(m => m.classList.remove('active'));
    }
});

// ========================================
// CRM SYSTEM
// ========================================

// --- CRM Data Helpers ---
function getCRMNotes() { return JSON.parse(localStorage.getItem('bysabr_crm_notes') || '{}'); }
function saveCRMNotes(d) { localStorage.setItem('bysabr_crm_notes', JSON.stringify(d)); }
function getCRMTags() { return JSON.parse(localStorage.getItem('bysabr_crm_tags') || '{}'); }
function saveCRMTags(d) { localStorage.setItem('bysabr_crm_tags', JSON.stringify(d)); }
function getCRMSegments() { return JSON.parse(localStorage.getItem('bysabr_crm_segments') || '{}'); }
function saveCRMSegments(d) { localStorage.setItem('bysabr_crm_segments', JSON.stringify(d)); }
function getLeads() { return JSON.parse(localStorage.getItem('bysabr_crm_leads') || '[]'); }
function saveLeads(l) { localStorage.setItem('bysabr_crm_leads', JSON.stringify(l)); }
function getNewsletterSubs() { return JSON.parse(localStorage.getItem('bysabr_newsletter_subscribers') || '[]'); }
function saveNewsletterSubs(l) { localStorage.setItem('bysabr_newsletter_subscribers', JSON.stringify(l)); }

function crmInitials(name) {
    if (!name) return '?';
    const p = name.trim().split(' ');
    return p.length === 1 ? p[0][0].toUpperCase() : (p[0][0] + p[p.length-1][0]).toUpperCase();
}
function crmFormatDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function crmGenId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

function crmComputeSegment(customerId, customerEmail, orders) {
    const manual = getCRMSegments();
    if (manual[customerId]) return manual[customerId];
    const co = orders.filter(o => o.customerId === customerId || (o.customer && o.customer.email === customerEmail) || o.email === customerEmail);
    const total = co.reduce((s, o) => s + (parseFloat(o.total) || 0), 0);
    if (co.length === 0) return 'new';
    if (total >= 1000 || co.length >= 5) return 'vip';
    if (co.length >= 3) return 'loyal';
    const last = Math.max(...co.map(o => new Date(o.date || o.createdAt || 0).getTime()));
    if (Date.now() - last > 90 * 864e5) return 'inactive';
    return 'regular';
}

function crmSegmentBadge(seg) {
    const l = { vip: '★ VIP', loyal: '♦ Loyal', regular: 'Regular', new: 'New', inactive: 'Inactive' };
    return `<span class="crm-segment-badge crm-segment-badge--${seg}">${l[seg] || seg}</span>`;
}

function buildCRMCustomers() {
    const shopCustomers = [...getCustomers()];
    const orders = getOrders();
    const tags = getCRMTags();

    // Also add customers from orders not in customer list
    orders.forEach(o => {
        const email = (o.customer && o.customer.email) || o.email;
        if (!email) return;
        if (!shopCustomers.find(c => c.email === email)) {
            shopCustomers.push({
                id: email,
                name: (o.customer && o.customer.name) || o.customerName || email.split('@')[0],
                email,
                phone: (o.customer && o.customer.phone) || '',
                country: (o.shipping && o.shipping.country) || '',
                registeredDate: o.date || o.createdAt || new Date().toISOString()
            });
        }
    });

    return shopCustomers.map(c => {
        const id = c.id || c.email;
        const co = orders.filter(o => o.customerId === id || (o.customer && o.customer.email === c.email) || o.email === c.email);
        const totalSpent = co.reduce((s, o) => s + (parseFloat(o.total) || 0), 0);
        const sorted = [...co].sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0));
        return {
            ...c,
            id,
            orders: co,
            orderCount: co.length,
            totalSpent,
            lastOrderDate: sorted.length ? (sorted[0].date || sorted[0].createdAt) : null,
            segment: crmComputeSegment(id, c.email, orders),
            tags: tags[id] || []
        };
    });
}

// --- Customer Profile Panel ---
let crmCurrentProfileId = null;

window.openCRMProfile = function(customerId) {
    crmCurrentProfileId = customerId;
    const customers = buildCRMCustomers();
    const c = customers.find(x => x.id === customerId);
    if (!c) return;
    document.getElementById('profile-panel-name').textContent = c.name;
    renderCRMProfileBody(c);
    document.getElementById('profile-panel').classList.add('active');
    document.getElementById('profile-overlay').classList.add('active');
};

function renderCRMProfileBody(c) {
    const notes = getCRMNotes()[c.id] || [];
    const manualSeg = getCRMSegments()[c.id];
    const body = document.getElementById('profile-body');
    if (!body) return;

    body.innerHTML = `
        <div class="crm-profile-header">
            <div class="crm-profile-avatar">${crmInitials(c.name)}</div>
            <div class="crm-profile-info">
                <h4>${escapeHtml(c.name)}</h4>
                <p>${escapeHtml(c.email)}</p>
                <div style="margin-top:0.5rem;display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
                    ${crmSegmentBadge(c.segment)}
                    <select class="crm-segment-select" onchange="setCRMSegment('${c.id}',this.value)">
                        <option value="">Auto</option>
                        <option value="vip" ${manualSeg==='vip'?'selected':''}>VIP</option>
                        <option value="loyal" ${manualSeg==='loyal'?'selected':''}>Loyal</option>
                        <option value="regular" ${manualSeg==='regular'?'selected':''}>Regular</option>
                        <option value="new" ${manualSeg==='new'?'selected':''}>New</option>
                        <option value="inactive" ${manualSeg==='inactive'?'selected':''}>Inactive</option>
                    </select>
                </div>
            </div>
        </div>

        <div class="crm-profile-section">
            <div class="crm-profile-section__title">Lifetime Value</div>
            <div class="crm-profile-stats">
                <div class="crm-profile-stat"><span class="crm-profile-stat__value" style="color:var(--color-accent)">${fmtPrice(c.totalSpent||0)}</span><span class="crm-profile-stat__label">Total Spent</span></div>
                <div class="crm-profile-stat"><span class="crm-profile-stat__value">${c.orderCount}</span><span class="crm-profile-stat__label">Orders</span></div>
                <div class="crm-profile-stat"><span class="crm-profile-stat__value">${c.orderCount ? fmtPrice(c.totalSpent/c.orderCount) : '$0'}</span><span class="crm-profile-stat__label">Avg. Order</span></div>
            </div>
        </div>

        <div class="crm-profile-section">
            <div class="crm-profile-section__title">Contact</div>
            <div class="crm-contact-row"><span class="crm-contact-row__label">Email</span><span class="crm-contact-row__value">${escapeHtml(c.email)}</span></div>
            <div class="crm-contact-row"><span class="crm-contact-row__label">Phone</span><span class="crm-contact-row__value">${escapeHtml(c.phone||'—')}</span></div>
            <div class="crm-contact-row"><span class="crm-contact-row__label">Country</span><span class="crm-contact-row__value">${escapeHtml(c.country||'—')}</span></div>
            <div class="crm-contact-row"><span class="crm-contact-row__label">Since</span><span class="crm-contact-row__value">${crmFormatDate(c.registeredDate)}</span></div>
            <div class="crm-contact-row"><span class="crm-contact-row__label">Last Order</span><span class="crm-contact-row__value">${crmFormatDate(c.lastOrderDate)}</span></div>
        </div>

        <div class="crm-profile-section">
            <div class="crm-profile-section__title">Tags</div>
            <div class="crm-tags" id="profile-tags-list">
                ${(c.tags||[]).map(t=>`<span class="crm-tag crm-tag--removable" onclick="crmRemoveTag('${c.id}','${t}')">${t}<span>×</span></span>`).join('')}
            </div>
            <div class="crm-tag-input" style="margin-top:0.75rem;">
                <input type="text" id="profile-tag-inp" placeholder="Add tag..." onkeydown="if(event.key==='Enter'){event.preventDefault();crmAddTag('${c.id}')}">
                <button class="btn btn--outline btn--sm" onclick="crmAddTag('${c.id}')">Add</button>
            </div>
        </div>

        <div class="crm-profile-section">
            <div class="crm-profile-section__title">Order History</div>
            ${c.orders.length ? c.orders.slice(0,10).map(o=>`
                <div class="crm-order-row">
                    <div><div class="crm-order-row__id">#${o.id||'—'}</div><div style="font-size:11px;color:var(--color-gray)">${crmFormatDate(o.date||o.createdAt)}</div></div>
                    <span style="font-size:10px;padding:2px 8px;border-radius:999px;background:rgba(59,130,246,0.15);color:#3b82f6">${o.status||'pending'}</span>
                    <span class="crm-order-row__total">${fmtPrice(o.total||0)}</span>
                </div>`).join('') : '<p style="color:var(--color-gray);font-size:var(--font-size-sm)">No orders yet</p>'}
        </div>

        <div class="crm-profile-section">
            <div class="crm-profile-section__title">Notes</div>
            <div class="crm-notes-list" id="profile-notes-list">
                ${notes.length ? notes.map(n=>`
                    <div class="crm-note">
                        <p class="crm-note__text">${escapeHtml(n.text)}</p>
                        <p class="crm-note__meta">${crmFormatDate(n.date)}</p>
                        <button class="crm-note__delete" onclick="crmDeleteNote('${c.id}','${n.id}')">×</button>
                    </div>`).join('') : '<p style="color:var(--color-gray);font-size:var(--font-size-sm)">No notes yet</p>'}
            </div>
            <div class="crm-add-note">
                <textarea id="profile-note-inp" placeholder="Add a note..."></textarea>
                <button class="btn btn--outline btn--sm" onclick="crmAddNote('${c.id}')" style="align-self:flex-end">Save</button>
            </div>
        </div>
    `;
}

window.setCRMSegment = function(id, seg) {
    const segs = getCRMSegments();
    if (seg) segs[id] = seg; else delete segs[id];
    saveCRMSegments(segs);
    showAdminNotification('Segment updated');
    const customers = buildCRMCustomers();
    const c = customers.find(x => x.id === id);
    if (c) renderCRMProfileBody(c);
    renderCustomersTable();
};
window.crmAddTag = function(id) {
    const inp = document.getElementById('profile-tag-inp');
    const tag = (inp.value || '').trim();
    if (!tag) return;
    const tags = getCRMTags();
    if (!tags[id]) tags[id] = [];
    if (!tags[id].includes(tag)) { tags[id].push(tag); saveCRMTags(tags); }
    inp.value = '';
    const c = buildCRMCustomers().find(x => x.id === id);
    if (c) { document.getElementById('profile-tags-list').innerHTML = c.tags.map(t=>`<span class="crm-tag crm-tag--removable" onclick="crmRemoveTag('${id}','${t}')">${t}<span>×</span></span>`).join(''); }
    showAdminNotification('Tag added');
    renderCustomersTable();
};
window.crmRemoveTag = function(id, tag) {
    const tags = getCRMTags();
    if (tags[id]) tags[id] = tags[id].filter(t => t !== tag);
    saveCRMTags(tags);
    const c = buildCRMCustomers().find(x => x.id === id);
    if (c) { document.getElementById('profile-tags-list').innerHTML = c.tags.map(t=>`<span class="crm-tag crm-tag--removable" onclick="crmRemoveTag('${id}','${t}')">${t}<span>×</span></span>`).join(''); }
    renderCustomersTable();
};
window.crmAddNote = function(id) {
    const inp = document.getElementById('profile-note-inp');
    const text = (inp.value || '').trim();
    if (!text) return;
    const notes = getCRMNotes();
    if (!notes[id]) notes[id] = [];
    const n = { id: crmGenId(), text, date: new Date().toISOString() };
    notes[id].unshift(n);
    saveCRMNotes(notes);
    inp.value = '';
    const el = document.getElementById('profile-notes-list');
    if (el) el.innerHTML = notes[id].map(n=>`<div class="crm-note"><p class="crm-note__text">${escapeHtml(n.text)}</p><p class="crm-note__meta">${crmFormatDate(n.date)}</p><button class="crm-note__delete" onclick="crmDeleteNote('${id}','${n.id}')">×</button></div>`).join('');
    showAdminNotification('Note saved');
};
window.crmDeleteNote = function(id, noteId) {
    const notes = getCRMNotes();
    if (notes[id]) notes[id] = notes[id].filter(n => n.id !== noteId);
    saveCRMNotes(notes);
    const el = document.getElementById('profile-notes-list');
    const allNotes = notes[id] || [];
    if (el) el.innerHTML = allNotes.length ? allNotes.map(n=>`<div class="crm-note"><p class="crm-note__text">${escapeHtml(n.text)}</p><p class="crm-note__meta">${crmFormatDate(n.date)}</p><button class="crm-note__delete" onclick="crmDeleteNote('${id}','${n.id}')">×</button></div>`).join('') : '<p style="color:var(--color-gray);font-size:var(--font-size-sm)">No notes yet</p>';
};

// --- Pipeline ---
const CRM_STAGES = [
    { id:'new', label:'New Lead', color:'#6b7280' },
    { id:'contacted', label:'Contacted', color:'#3b82f6' },
    { id:'interested', label:'Interested', color:'#c9a959' },
    { id:'negotiating', label:'Negotiating', color:'#8b5cf6' },
    { id:'converted', label:'Converted', color:'#22c55e' },
    { id:'lost', label:'Lost', color:'#ef4444' }
];

function renderPipeline() {
    const leads = getLeads();
    const board = document.getElementById('pipeline-board');
    if (!board) return;

    board.innerHTML = CRM_STAGES.map(stage => {
        const sl = leads.filter(l => l.stage === stage.id);
        return `<div class="crm-pipeline__col">
            <div class="crm-pipeline__col-header">
                <span class="crm-pipeline__col-title" style="color:${stage.color}">${stage.label}</span>
                <span class="crm-pipeline__col-count">${sl.length}</span>
            </div>
            <div id="pcol-${stage.id}">
                ${sl.length ? sl.map(renderLeadCard).join('') : '<div class="crm-pipeline-empty">No leads</div>'}
            </div>
        </div>`;
    }).join('');
}

function renderLeadCard(lead) {
    return `<div class="crm-lead-card">
        <div class="crm-lead-card__name">${escapeHtml(lead.name)}</div>
        <div class="crm-lead-card__email">${escapeHtml(lead.email)}</div>
        ${lead.notes?`<div class="crm-lead-card__notes">${escapeHtml(lead.notes.slice(0,80))}${lead.notes.length>80?'…':''}</div>`:''}
        <div class="crm-lead-card__meta">
            <span class="crm-lead-card__source">${(lead.source||'').replace('_',' ')}</span>
            <div class="crm-lead-card__actions">
                <button class="crm-lead-card__btn" onclick="editLead('${lead.id}')" title="Edit">✏️</button>
                <button class="crm-lead-card__btn crm-lead-card__btn--danger" onclick="deleteLead('${lead.id}')" title="Delete">🗑️</button>
            </div>
        </div>
        <select class="crm-lead-stage-select" onchange="moveLead('${lead.id}',this.value)">
            ${CRM_STAGES.map(s=>`<option value="${s.id}" ${s.id===lead.stage?'selected':''}>${s.label}</option>`).join('')}
        </select>
    </div>`;
}

window.moveLead = function(id, stage) {
    const leads = getLeads();
    const l = leads.find(x => x.id === id);
    if (l) { l.stage = stage; saveLeads(leads); }
    showAdminNotification('Lead moved to ' + stage);
    renderPipeline();
};
window.editLead = function(id) {
    const l = getLeads().find(x => x.id === id);
    if (!l) return;
    document.getElementById('lead-modal-title').textContent = 'Edit Lead';
    document.getElementById('lead-edit-id').value = l.id;
    document.getElementById('lead-name').value = l.name;
    document.getElementById('lead-email').value = l.email;
    document.getElementById('lead-phone').value = l.phone||'';
    document.getElementById('lead-source').value = l.source||'manual';
    document.getElementById('lead-stage').value = l.stage||'new';
    document.getElementById('lead-notes').value = l.notes||'';
    document.getElementById('add-lead-modal').classList.add('active');
};
window.deleteLead = function(id) {
    saveLeads(getLeads().filter(l => l.id !== id));
    showAdminNotification('Lead deleted');
    renderPipeline();
};
window.closeLeadModal = function() {
    document.getElementById('add-lead-modal').classList.remove('active');
    document.getElementById('add-lead-form').reset();
    document.getElementById('lead-edit-id').value = '';
};

// Auto-import from contact messages
function importLeadsFromMessages() {
    const messages = getMessages();
    const leads = getLeads();
    let added = 0;
    messages.forEach(msg => {
        if (!msg.email) return;
        if (!leads.find(l => l.email === msg.email)) {
            leads.push({ id: crmGenId(), name: msg.name||msg.email.split('@')[0], email: msg.email, phone: msg.phone||'', source:'contact_form', stage:'new', notes: msg.message?msg.message.slice(0,200):'', createdAt: msg.date||new Date().toISOString() });
            added++;
        }
    });
    if (added > 0) { saveLeads(leads); showAdminNotification(`${added} lead(s) imported from messages`); }
}

// --- Newsletter ---
function renderNewsletterTable() {
    let subs = getNewsletterSubs();
    const search = ((document.getElementById('crm-subs-search')||{}).value||'').toLowerCase();
    const pref = (document.getElementById('crm-pref-filter')||{}).value||'all';
    const status = (document.getElementById('crm-subs-status-filter')||{}).value||'all';
    if (search) subs = subs.filter(s=>(s.name||'').toLowerCase().includes(search)||(s.email||'').toLowerCase().includes(search));
    if (pref !== 'all') subs = subs.filter(s=>s.preference===pref);
    if (status !== 'all') subs = subs.filter(s=>(s.status||'active')===status);

    // Update badge
    const active = getNewsletterSubs().filter(s=>(s.status||'active')==='active').length;
    const badge = document.getElementById('subs-badge');
    if (badge) { badge.textContent = active; badge.style.display = active > 0 ? 'inline-flex' : 'none'; }

    const tbody = document.getElementById('subs-table-body');
    if (!tbody) return;
    if (!subs.length) { tbody.innerHTML = `<tr><td colspan="6" class="admin-empty-cell">No subscribers found</td></tr>`; return; }
    tbody.innerHTML = subs.map(s=>`
        <tr>
            <td>${escapeHtml(s.name||'—')}</td>
            <td>${escapeHtml(s.email)}</td>
            <td>${s.preference||'—'}</td>
            <td style="font-size:var(--font-size-xs);color:var(--color-gray)">${crmFormatDate(s.date||s.subscribedAt)}</td>
            <td><span class="crm-status--${s.status||'active'}">${s.status||'active'}</span></td>
            <td>${(s.status||'active')==='active'
                ?`<button class="btn btn--outline admin-btn--danger" style="padding:0.3rem 0.7rem;font-size:0.75rem;" onclick="crmUnsub('${s.email}')">Unsub</button>`
                :`<button class="btn btn--outline" style="padding:0.3rem 0.7rem;font-size:0.75rem;" onclick="crmResub('${s.email}')">Re-sub</button>`}</td>
        </tr>`).join('');
}
window.crmUnsub = function(email) {
    const subs = getNewsletterSubs(); const s = subs.find(x=>x.email===email); if(s) s.status='unsubscribed';
    saveNewsletterSubs(subs); showAdminNotification('Unsubscribed'); renderNewsletterTable();
};
window.crmResub = function(email) {
    const subs = getNewsletterSubs(); const s = subs.find(x=>x.email===email); if(s) s.status='active';
    saveNewsletterSubs(subs); showAdminNotification('Re-subscribed'); renderNewsletterTable();
};

// --- Analytics ---
function renderAnalytics() {
    const orders = getOrders();
    const allProducts = getAllProducts();
    const users = JSON.parse(localStorage.getItem('bysabr_users')) || [];

    const totalRev = orders.reduce((s,o)=>s+(parseFloat(o.total)||0),0);
    const avgOrder = orders.length ? totalRev/orders.length : 0;

    // Avg daily revenue
    let dailyRev = 0;
    if (orders.length > 0) {
        const dates = orders.map(o => new Date(o.date||o.createdAt||0).getTime()).filter(Boolean);
        const minDate = Math.min(...dates);
        const daysDiff = Math.max(1, Math.ceil((Date.now() - minDate) / 86400000));
        dailyRev = totalRev / daysDiff;
    }

    // Inventory stats
    const withQty = allProducts.filter(p => p.quantity != null);
    const invCost = withQty.reduce((s,p) => s + (p.costPrice||0)*(p.quantity||0), 0);
    const invPotential = withQty.reduce((s,p) => s + p.price*(p.quantity||0), 0);

    const setVal = (id, v) => { const el=document.getElementById(id); if(el) el.textContent=v; };
    setVal('an-total-revenue', fmtPrice(totalRev));
    setVal('an-daily-revenue', fmtPrice(dailyRev));
    setVal('an-users', users.length);
    setVal('an-products', allProducts.length);
    setVal('an-inv-cost', invCost > 0 ? fmtPrice(invCost) : '—');
    setVal('an-inv-potential', invPotential > 0 ? fmtPrice(invPotential) : '—');
    setVal('an-avg-order', fmtPrice(avgOrder));

    // Revenue by month (last 6)
    const months = [];
    const now = new Date();
    for (let i=5; i>=0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth()-i, 1);
        months.push({ label: d.toLocaleString('en-US',{month:'short'}), m: d.getMonth(), y: d.getFullYear(), rev: 0 });
    }
    orders.forEach(o => {
        const d = new Date(o.date||o.createdAt||0);
        const m = months.find(x=>x.m===d.getMonth()&&x.y===d.getFullYear());
        if (m) m.rev += parseFloat(o.total)||0;
    });
    const maxRev = Math.max(...months.map(m=>m.rev),1);
    const revEl = document.getElementById('revenue-chart');
    if (revEl) revEl.innerHTML = months.map(m=>`<div class="crm-bar-item"><div class="crm-bar-item__bar" style="height:${Math.round((m.rev/maxRev)*100)}%" data-value="${fmtPrice(m.rev)}"></div><span class="crm-bar-item__label">${m.label}</span></div>`).join('');

    // Top products
    const pm = {};
    orders.forEach(o => { (o.items||[]).forEach(item => { const k=item.name||'Unknown'; if(!pm[k]) pm[k]={count:0,rev:0}; pm[k].count+=item.quantity||1; pm[k].rev+=(parseFloat(item.price)||0)*(item.quantity||1); }); });
    const tp = Object.entries(pm).sort((a,b)=>b[1].rev-a[1].rev).slice(0,8);
    const prodEl = document.getElementById('an-top-products');
    if (prodEl) prodEl.innerHTML = tp.length ? tp.map(([n,d])=>`<div class="crm-product-row"><span class="crm-product-row__name">${escapeHtml(n)}</span><span class="crm-product-row__count">×${d.count}</span><span class="crm-product-row__revenue">${fmtPrice(d.rev)}</span></div>`).join('') : '<p class="admin-empty">No order data yet</p>';
}

// --- CRM Init ---
function initCRM() {
    importLeadsFromMessages();

    // Profile panel close
    const overlay = document.getElementById('profile-overlay');
    const closeBtn = document.getElementById('close-profile');
    if (overlay) overlay.addEventListener('click', closeCRMProfile);
    if (closeBtn) closeBtn.addEventListener('click', closeCRMProfile);

    // Customer search/filter
    const custSearch = document.getElementById('crm-customer-search');
    if (custSearch) custSearch.addEventListener('input', () => renderCustomersTable());
    const segFilter = document.getElementById('crm-segment-filter');
    if (segFilter) segFilter.addEventListener('change', () => renderCustomersTable());

    // Add customer
    const addCustBtn = document.getElementById('add-customer-btn');
    if (addCustBtn) addCustBtn.addEventListener('click', () => document.getElementById('add-customer-modal')?.classList.add('active'));
    const addCustForm = document.getElementById('add-customer-form');
    if (addCustForm) addCustForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('ac-name').value.trim();
        const email = document.getElementById('ac-email').value.trim();
        const phone = document.getElementById('ac-phone').value.trim();
        const country = document.getElementById('ac-country').value.trim();
        const list = getCustomers();
        if (list.find(c => c.email === email)) { showAdminNotification('Customer already exists', 'error'); return; }
        list.push({ id: email, name, email, phone, country, registeredDate: new Date().toISOString() });
        saveCustomers(list);
        closeAddCustomerModal();
        showAdminNotification('Customer added');
        renderCustomersTable();
        updateStats();
    });

    // Pipeline
    const addLeadBtn = document.getElementById('add-lead-btn');
    if (addLeadBtn) addLeadBtn.addEventListener('click', () => {
        document.getElementById('lead-modal-title').textContent = 'Add Lead';
        document.getElementById('lead-edit-id').value = '';
        document.getElementById('add-lead-form')?.reset();
        document.getElementById('add-lead-modal')?.classList.add('active');
    });
    const addLeadForm = document.getElementById('add-lead-form');
    if (addLeadForm) addLeadForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const editId = document.getElementById('lead-edit-id').value;
        const leads = getLeads();
        const lead = {
            id: editId || crmGenId(),
            name: document.getElementById('lead-name').value.trim(),
            email: document.getElementById('lead-email').value.trim(),
            phone: document.getElementById('lead-phone').value.trim(),
            source: document.getElementById('lead-source').value,
            stage: document.getElementById('lead-stage').value,
            notes: document.getElementById('lead-notes').value.trim(),
            createdAt: editId ? (leads.find(l=>l.id===editId)||{}).createdAt || new Date().toISOString() : new Date().toISOString()
        };
        if (editId) { const idx = leads.findIndex(l=>l.id===editId); if(idx!==-1) leads[idx]=lead; }
        else leads.push(lead);
        saveLeads(leads);
        closeLeadModal();
        showAdminNotification(editId ? 'Lead updated' : 'Lead added');
        renderPipeline();
    });

    // Newsletter
    const subsSearch = document.getElementById('crm-subs-search');
    if (subsSearch) subsSearch.addEventListener('input', renderNewsletterTable);
    const prefFilter = document.getElementById('crm-pref-filter');
    if (prefFilter) prefFilter.addEventListener('change', renderNewsletterTable);
    const subsStatusFilter = document.getElementById('crm-subs-status-filter');
    if (subsStatusFilter) subsStatusFilter.addEventListener('change', renderNewsletterTable);
    const exportBtn = document.getElementById('export-subs-btn');
    if (exportBtn) exportBtn.addEventListener('click', function() {
        const subs = getNewsletterSubs();
        const rows = [['Name','Email','Preference','Date','Status'],...subs.map(s=>[s.name||'',s.email,s.preference||'',s.date||'',s.status||'active'])];
        const csv = rows.map(r=>r.map(v=>`"${v}"`).join(',')).join('\n');
        const a = document.createElement('a'); a.href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv); a.download='bysabr_subscribers.csv'; a.click();
    });
    const clearUnsubsBtn = document.getElementById('clear-unsubs-btn');
    if (clearUnsubsBtn) clearUnsubsBtn.addEventListener('click', function() {
        saveNewsletterSubs(getNewsletterSubs().filter(s=>(s.status||'active')==='active'));
        showAdminNotification('Removed unsubscribed');
        renderNewsletterTable();
    });

    // Update newsletter badge
    const active = getNewsletterSubs().filter(s=>(s.status||'active')==='active').length;
    const badge = document.getElementById('subs-badge');
    if (badge) { badge.textContent = active; badge.style.display = active > 0 ? 'inline-flex' : 'none'; }
}

function closeCRMProfile() {
    document.getElementById('profile-panel')?.classList.remove('active');
    document.getElementById('profile-overlay')?.classList.remove('active');
    crmCurrentProfileId = null;
}
window.closeAddCustomerModal = function() {
    document.getElementById('add-customer-modal')?.classList.remove('active');
    document.getElementById('add-customer-form')?.reset();
};

// ========================================
// INVENTORY & ARRIVALS
// ========================================
function getArrivals() {
    return JSON.parse(localStorage.getItem('bysabr_arrivals')) || [];
}
function saveArrivals(arr) {
    localStorage.setItem('bysabr_arrivals', JSON.stringify(arr));
}

function switchInventoryTab(tab) {
    document.querySelectorAll('#section-inventory .inv-tab[data-inv-tab]').forEach(t => {
        t.classList.toggle('active', t.dataset.invTab === tab);
    });
    ['inv-stock','inv-arrivals','inv-revision'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });
    const active = document.getElementById('inv-' + tab);
    if (active) active.style.display = '';
    const summaryEl = document.getElementById('products-summary');
    if (summaryEl) summaryEl.style.display = tab === 'stock' ? '' : 'none';
    const actionsEl = document.getElementById('inv-actions');
    if (actionsEl) {
        if (tab === 'stock') actionsEl.innerHTML = `<button class="btn btn--primary" onclick="openProductForm()">+ Add Product</button>`;
        else if (tab === 'arrivals') actionsEl.innerHTML = `<button class="btn btn--primary" onclick="openArrivalModal()">+ New Arrival</button>`;
        else actionsEl.innerHTML = '';
    }
    if (tab === 'stock') renderStockTable();
    else if (tab === 'arrivals') renderArrivals();
    else if (tab === 'revision') renderRevision();
}

function switchCustomerTab(tab, btn) {
    document.querySelectorAll('#section-customers .inv-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('cust-ordered').style.display = tab === 'ordered' ? '' : 'none';
    document.getElementById('cust-registered').style.display = tab === 'registered' ? '' : 'none';
    if (tab === 'registered') renderRegisteredUsers();
}

function renderInventory() {
    // Wire tab buttons
    document.querySelectorAll('#section-inventory .inv-tab[data-inv-tab]').forEach(btn => {
        btn.onclick = () => switchInventoryTab(btn.dataset.invTab);
    });
    // Populate category filter
    const catFilter = document.getElementById('admin-category-filter');
    if (catFilter) {
        const cats = getCategories().filter(c => !c.parentId);
        catFilter.innerHTML = '<option value="all">All Categories</option>' +
            cats.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
        catFilter.onchange = renderStockTable;
    }
    const searchInput = document.getElementById('admin-product-search');
    if (searchInput) searchInput.oninput = renderStockTable;
    const stockFilter = document.getElementById('inv-stock-filter');
    if (stockFilter) stockFilter.onchange = renderStockTable;
    switchInventoryTab('stock');
}

function renderStockTable() {
    const container = document.getElementById('inv-category-groups');
    if (!container) return;

    let products = getAllProducts();
    const searchQ = (document.getElementById('admin-product-search')?.value || '').toLowerCase().trim();
    const catFilterVal = document.getElementById('admin-category-filter')?.value || 'all';
    const stockFilterVal = document.getElementById('inv-stock-filter')?.value || 'all';

    if (searchQ) {
        products = products.filter(p =>
            p.name.toLowerCase().includes(searchQ) ||
            (p.sku || generateSKU(p.id)).toLowerCase().includes(searchQ)
        );
    }
    if (catFilterVal !== 'all') {
        const catId = parseInt(catFilterVal);
        const allCats = getCategories();
        const parent = allCats.find(c => c.id === catId);
        const subNames = allCats.filter(c => c.parentId === catId).map(c => c.name);
        if (parent) subNames.push(parent.name);
        products = products.filter(p => subNames.includes(p.category));
    }
    if (stockFilterVal === 'out') products = products.filter(p => p.quantity != null && p.quantity === 0);
    else if (stockFilterVal === 'low') products = products.filter(p => p.quantity != null && p.quantity > 0 && p.quantity <= 3);
    else if (stockFilterVal === 'in') products = products.filter(p => p.quantity == null || p.quantity > 3);

    updateProductsSummary(products, getAllProducts().length);

    if (products.length === 0) {
        container.innerHTML = `<div style="padding:3rem 0;text-align:center;color:var(--color-gray);">
            No products found.
            <button class="btn btn--outline btn--sm" onclick="openProductForm()" style="margin-left:8px;">+ Add Product</button>
        </div>`;
        return;
    }

    // Group by parent category (products store category as name string)
    const allCats = getCategories();
    const groups = {};
    products.forEach(p => {
        const cat = allCats.find(c => c.name === p.category);
        const parent = cat ? (cat.parentId ? allCats.find(c => c.id === cat.parentId) : cat) : null;
        const groupName = parent ? parent.name : (p.category || 'Uncategorized');
        if (!groups[groupName]) groups[groupName] = [];
        groups[groupName].push(p);
    });

    const colHeader = `<div class="inv-product-col-header">
        <div style="width:52px"></div>
        <div>SKU</div><div>Name</div><div>Category</div>
        <div>Cost / Sale</div><div>Stock</div><div></div>
    </div>`;

    container.innerHTML = colHeader + Object.entries(groups).map(([groupName, gProducts]) => `
        <div class="inv-category-group">
            <div class="inv-category-group__header">
                <span class="inv-category-group__name">${escapeHtml(groupName)}</span>
                <span class="inv-category-group__count">${gProducts.length} item${gProducts.length !== 1 ? 's' : ''}</span>
            </div>
            <div class="inv-product-grid">
                ${gProducts.map(p => renderInvProductCard(p)).join('')}
            </div>
        </div>
    `).join('');
}

function renderInvProductCard(p) {
    const qty = p.quantity;
    let stockBadge;
    if (qty == null) stockBadge = `<span class="stock-badge stock-badge--unlimited">∞</span>`;
    else if (qty === 0) stockBadge = `<span class="stock-badge stock-badge--out">0</span>`;
    else if (qty <= 3) stockBadge = `<span class="stock-badge stock-badge--low">${qty}</span>`;
    else stockBadge = `<span class="stock-badge stock-badge--ok">${qty}</span>`;
    const img = p.images?.[0] || '';
    const sku = p.sku || generateSKU(p.id);
    return `<div class="inv-product-card">
        <div class="inv-product-card__img">
            ${img
                ? `<img src="${escapeHtml(img)}" alt="${escapeHtml(p.name)}" loading="lazy">`
                : `<div class="inv-product-card__no-img"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="20" height="20"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></div>`
            }
        </div>
        <div class="inv-product-card__body">
            <code class="inv-product-card__sku">${escapeHtml(sku)}</code>
            <span class="inv-product-card__name">${escapeHtml(p.name)}</span>
            ${p.category ? `<span class="inv-product-card__cat">${escapeHtml(p.category)}</span>` : ''}
            <div class="inv-product-card__prices">
                ${p.costPrice != null ? `<span class="inv-product-card__cost">${fmtPrice(p.costPrice)}</span><span style="color:var(--color-gray);font-size:10px;">→</span>` : ''}
                <span class="inv-product-card__price">${fmtPrice(p.price)}</span>
            </div>
            <div>${stockBadge}</div>
        </div>
        <div class="inv-product-card__actions">
            <button class="admin-action-btn admin-action-btn--edit" onclick="editProduct(${p.id})" title="Edit">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="admin-action-btn admin-action-btn--delete" onclick="deleteProduct(${p.id})" title="Delete">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
            </button>
        </div>
    </div>`;
}

function renderArrivals() {
    const arrivals = getArrivals().slice().reverse();
    const el = document.getElementById('arrivals-list');
    if (!el) return;
    if (arrivals.length === 0) {
        el.innerHTML = '<p style="padding:3rem 0;text-align:center;color:var(--color-gray);">No arrivals recorded yet.</p>';
        return;
    }
    el.innerHTML = `
        <div class="arrival-list-table">
            <div class="arrival-list-header">
                <span>Date</span>
                <span>Note</span>
                <span>Items</span>
                <span>Total Cost</span>
                <span></span>
            </div>
            ${arrivals.map(a => `
                <div class="arrival-list-row" id="arow-${a.id}">
                    <div class="arrival-list-row__main" onclick="toggleArrivalDetail(${a.id})">
                        <span class="arrival-list-row__date">${new Date(a.date).toLocaleDateString('en-US',{day:'numeric',month:'short',year:'numeric'})}</span>
                        <span class="arrival-list-row__note">${a.note ? escapeHtml(a.note) : '<span style="color:var(--color-gray)">—</span>'}</span>
                        <span class="arrival-list-row__count">${a.items.length} item${a.items.length !== 1 ? 's' : ''}</span>
                        <span class="arrival-list-row__total">${a.total > 0 ? fmtPrice(a.total) : '—'}</span>
                        <span class="arrival-list-row__actions" onclick="event.stopPropagation()">
                            <button class="admin-action-btn" onclick="cancelArrival(${a.id})" title="Cancel & reverse stock" style="color:#fbbf24;">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                            </button>
                        </span>
                    </div>
                    <div class="arrival-list-detail" id="adetail-${a.id}" style="display:none;">
                        <div class="arrival-items-rows">
                            ${a.items.map(item => `
                                <div class="arrival-item-row">
                                    <div class="arrival-item-row__img">
                                        ${item.image ? `<img src="${escapeHtml(item.image)}" alt="" loading="lazy">` : ''}
                                    </div>
                                    <code class="arrival-item-row__sku">${escapeHtml(item.sku || '—')}</code>
                                    <span class="arrival-item-row__name">${escapeHtml(item.name)}</span>
                                    <span class="arrival-item-row__qty">+${item.qty} шт</span>
                                    <span class="arrival-item-row__cost">${item.costPrice ? '$' + item.costPrice + '/ea' : '—'}</span>
                                    ${item.salePrice ? `<span class="arrival-item-row__sale">↗ ${fmtPrice(item.salePrice)}</span>` : ''}
                                    <span class="arrival-item-row__subtotal">${item.costPrice ? fmtPrice(item.costPrice * item.qty) : ''}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>`;
}

function toggleArrivalDetail(id) {
    const detail = document.getElementById('adetail-' + id);
    const row = document.getElementById('arow-' + id);
    if (!detail) return;
    const open = detail.style.display !== 'none';
    detail.style.display = open ? 'none' : 'block';
    row?.classList.toggle('arrival-list-row--open', !open);
}

function cancelArrival(id) {
    if (!confirm('Cancel this arrival? Stock quantities will be reversed.')) return;
    const arrivals = getArrivals();
    const arrival = arrivals.find(a => a.id === id);
    if (!arrival) return;
    // Reverse stock
    const allProducts = getAllProducts();
    arrival.items.forEach(item => {
        const p = allProducts.find(x => x.id === item.productId);
        if (p && p.quantity != null) p.quantity = Math.max(0, p.quantity - item.qty);
    });
    saveAdminProducts(allProducts);
    saveArrivals(arrivals.filter(a => a.id !== id));
    showAdminNotification('Arrival cancelled — stock reversed');
    renderArrivals();
    updateStats();
}

// Arrival modal state
let arrivalItems = [];

function openArrivalModal() {
    arrivalItems = [];
    document.getElementById('arrival-date').value = new Date().toISOString().split('T')[0];
    document.getElementById('arrival-note').value = '';
    document.getElementById('arrival-product-search').value = '';
    document.getElementById('arrival-product-results').innerHTML = '';
    renderArrivalItemsList();
    document.getElementById('arrival-modal').classList.add('active');
}

function openArrivalModalForProduct(productId) {
    openArrivalModal();
    const p = getAllProducts().find(x => x.id === productId);
    if (p) addArrivalItem(p);
}

function closeArrivalModal() {
    document.getElementById('arrival-modal').classList.remove('active');
    document.getElementById('arrival-product-results').innerHTML = '';
}

function searchArrivalProducts(query) {
    const resultsEl = document.getElementById('arrival-product-results');
    if (!query.trim()) { resultsEl.innerHTML = ''; return; }
    const q = query.toLowerCase();
    const matches = getAllProducts().filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q)
    ).slice(0, 8);
    if (matches.length === 0) {
        resultsEl.innerHTML = `<div class="arrival-no-results">No products found. <button class="btn btn--outline btn--sm" onclick="openProductForm();closeArrivalModal();">Create New</button></div>`;
        return;
    }
    resultsEl.innerHTML = matches.map(p => {
        const thumb = p.images?.[0] || '';
        return `<div class="arrival-search-item" onclick="addArrivalItemById(${p.id})">
            <div class="arrival-search-item__img">${thumb ? `<img src="${escapeHtml(thumb)}" alt="">` : ''}</div>
            <span class="arrival-search-item__sku">${p.sku || generateSKU(p.id)}</span>
            <span class="arrival-search-item__name">${escapeHtml(p.name)}</span>
            <span class="arrival-search-item__stock">${p.quantity != null ? p.quantity + ' in stock' : '∞'}</span>
        </div>`;
    }).join('');
}

function addArrivalItemById(productId) {
    const p = getAllProducts().find(x => x.id === productId);
    if (p) addArrivalItem(p);
}

function addArrivalItem(p) {
    // Check if already added
    if (arrivalItems.find(i => i.productId === p.id)) {
        showAdminNotification('Product already added', 'error');
        return;
    }
    arrivalItems.push({ productId: p.id, name: p.name, sku: p.sku || generateSKU(p.id), qty: 1, costPrice: p.costPrice || null, salePrice: p.price || null, image: p.images?.[0] || '' });
    document.getElementById('arrival-product-search').value = '';
    document.getElementById('arrival-product-results').innerHTML = '';
    renderArrivalItemsList();
}

function renderArrivalItemsList() {
    const el = document.getElementById('arrival-items-list');
    const totalRow = document.getElementById('arrival-total-row');
    if (arrivalItems.length === 0) {
        el.innerHTML = '<p style="color:var(--color-gray);font-size:13px;text-align:center;padding:1rem 0;">Search and select products above</p>';
        if (totalRow) totalRow.style.display = 'none';
        return;
    }
    let total = 0;
    el.innerHTML = `<table class="admin-table admin-table--compact">
        <thead><tr><th>SKU</th><th>Product</th><th>Qty</th><th>Cost/unit</th><th>Sale price</th><th>Total</th><th></th></tr></thead>
        <tbody>
        ${arrivalItems.map((item, idx) => {
            const itemTotal = item.costPrice ? item.costPrice * item.qty : 0;
            total += itemTotal;
            return `<tr>
                <td><code style="font-size:11px;color:var(--color-accent)">${item.sku}</code></td>
                <td>${escapeHtml(item.name)}</td>
                <td><input type="number" min="1" value="${item.qty}" style="width:60px;padding:4px 6px;background:var(--glass-bg);border:1px solid var(--glass-border);border-radius:4px;color:var(--color-white);" onchange="arrivalItems[${idx}].qty=parseInt(this.value)||1;renderArrivalItemsList()"></td>
                <td><input type="number" min="0" step="0.01" value="${item.costPrice || ''}" placeholder="—" style="width:76px;padding:4px 6px;background:var(--glass-bg);border:1px solid var(--glass-border);border-radius:4px;color:var(--color-white);" onchange="arrivalItems[${idx}].costPrice=parseFloat(this.value)||null;renderArrivalItemsList()"></td>
                <td><input type="number" min="0" step="0.01" value="${item.salePrice || ''}" placeholder="—" style="width:76px;padding:4px 6px;background:var(--glass-bg);border:1px solid var(--glass-border);border-radius:4px;color:var(--color-accent);" onchange="arrivalItems[${idx}].salePrice=parseFloat(this.value)||null"></td>
                <td>${itemTotal > 0 ? fmtPrice(itemTotal) : '—'}</td>
                <td><button type="button" onclick="arrivalItems.splice(${idx},1);renderArrivalItemsList();" style="color:var(--color-error);background:none;border:none;cursor:pointer;font-size:18px;">×</button></td>
            </tr>`;
        }).join('')}
        </tbody>
    </table>`;
    if (totalRow) {
        totalRow.style.display = 'flex';
        document.getElementById('arrival-total-val').textContent = total > 0 ? fmtPrice(total) : '—';
    }
}

function saveArrival() {
    if (arrivalItems.length === 0) { showAdminNotification('Add at least one product', 'error'); return; }
    const date = document.getElementById('arrival-date').value || new Date().toISOString();
    const note = document.getElementById('arrival-note').value.trim();
    const total = arrivalItems.reduce((s, i) => s + (i.costPrice ? i.costPrice * i.qty : 0), 0);

    // Update product quantities, cost prices, and sale prices
    const allProducts = getAllProducts();
    arrivalItems.forEach(item => {
        const p = allProducts.find(x => x.id === item.productId);
        if (!p) return;
        p.quantity = (p.quantity || 0) + item.qty;
        if (item.costPrice) p.costPrice = item.costPrice;
        if (item.salePrice) p.price = item.salePrice;
    });
    saveAdminProducts(allProducts);

    // Save arrival record
    const arrivals = getArrivals();
    arrivals.push({ id: Date.now(), date: new Date(date).toISOString(), note, items: arrivalItems.slice(), total });
    saveArrivals(arrivals);

    closeArrivalModal();
    showAdminNotification(`Arrival saved — ${arrivalItems.length} product(s) restocked`);
    renderStockTable();
    updateStats();
}

// ========================================
// REVISION (РЕВИЗИЯ)
// ========================================
function getRevisions() { return JSON.parse(localStorage.getItem('bysabr_revisions')) || []; }
function saveRevisions(arr) { localStorage.setItem('bysabr_revisions', JSON.stringify(arr)); }

// revision draft: { productId -> actualQty }
// ── Revision state ────────────────────────
let revisionItems = []; // [{productId, name, sku, img, sysQty, actual}]

function renderRevision() {
    const el = document.getElementById('revision-list');
    if (!el) return;
    revisionItems = [];
    el.innerHTML = `
        <div class="revision-panel">
            <div class="revision-panel__header">
                <div class="revision-panel__title">
                    <h4>Stock Count (Revision)</h4>
                    <p style="font-size:12px;color:var(--color-gray);margin:0;">Search products, enter actual counts, save to update stock.</p>
                </div>
                <button class="btn btn--primary" onclick="saveRevision()">Save Revision</button>
            </div>

            <!-- Product search -->
            <div class="revision-search-wrap">
                <input type="text" id="revision-search-input" class="revision-search__input"
                    placeholder="Search product by name or SKU…"
                    oninput="revisionSearchProducts(this.value)"
                    autocomplete="off">
                <div id="revision-search-results" class="revision-search__results" style="display:none;"></div>
            </div>

            <!-- Items table -->
            <div id="revision-items-wrap">
                <p style="color:var(--color-gray);font-size:13px;padding:1.5rem 0;text-align:center;" id="revision-empty-msg">
                    No products added yet. Use the search above.
                </p>
            </div>
        </div>`;

    renderRevisionHistory();
}

function revisionSearchProducts(q) {
    const resultsEl = document.getElementById('revision-search-results');
    if (!resultsEl) return;
    const query = q.trim().toLowerCase();
    if (!query) { resultsEl.style.display = 'none'; return; }

    const all = getAllProducts();
    const matches = all.filter(p =>
        p.name.toLowerCase().includes(query) ||
        (p.sku || '').toLowerCase().includes(query)
    );

    resultsEl.style.display = 'block';
    if (matches.length === 0) {
        resultsEl.innerHTML = `
            <div class="revision-search__noresult">
                No product found.
                <button class="btn btn--outline btn--sm" onclick="openProductForm();closeRevisionSearch()">+ Add New Product</button>
            </div>`;
        return;
    }
    resultsEl.innerHTML = matches.slice(0, 8).map(p => {
        const alreadyAdded = revisionItems.some(r => r.productId === p.id);
        return `<div class="revision-search__item ${alreadyAdded ? 'revision-search__item--added' : ''}"
            onclick="${alreadyAdded ? '' : `addRevisionItem(${p.id})`}">
            ${p.images?.[0] ? `<img src="${escapeHtml(p.images[0])}" class="revision-search__thumb">` : '<div class="revision-search__thumb revision-search__thumb--empty"></div>'}
            <div class="revision-search__item-info">
                <span class="revision-search__item-name">${escapeHtml(p.name)}</span>
                <span class="revision-search__item-sku">${escapeHtml(p.sku || generateSKU(p.id))}</span>
            </div>
            <span class="revision-search__item-qty">${p.quantity != null ? p.quantity + ' in stock' : '∞'}</span>
            ${alreadyAdded ? '<span style="color:var(--color-accent);font-size:11px;">Added</span>' : '<span style="color:var(--color-gray);font-size:11px;">→ Add</span>'}
        </div>`;
    }).join('');
}

function closeRevisionSearch() {
    const el = document.getElementById('revision-search-results');
    if (el) el.style.display = 'none';
    const inp = document.getElementById('revision-search-input');
    if (inp) inp.value = '';
}

function addRevisionItem(productId) {
    const products = getAllProducts();
    const p = products.find(x => x.id === productId);
    if (!p || revisionItems.some(r => r.productId === productId)) return;
    revisionItems.push({
        productId: p.id,
        name: p.name,
        sku: p.sku || generateSKU(p.id),
        img: p.images?.[0] || '',
        sysQty: p.quantity != null ? p.quantity : 0,
        actual: p.quantity != null ? p.quantity : 0
    });
    closeRevisionSearch();
    renderRevisionItemsTable();
}

function removeRevisionItem(productId) {
    revisionItems = revisionItems.filter(r => r.productId !== productId);
    renderRevisionItemsTable();
}

function renderRevisionItemsTable() {
    const wrap = document.getElementById('revision-items-wrap');
    if (!wrap) return;
    if (revisionItems.length === 0) {
        wrap.innerHTML = `<p style="color:var(--color-gray);font-size:13px;padding:1.5rem 0;text-align:center;">No products added yet. Use the search above.</p>`;
        return;
    }
    wrap.innerHTML = `
        <div class="revision-col-header">
            <div style="width:44px"></div>
            <div>Product</div>
            <div>SKU</div>
            <div>In System</div>
            <div>Actual</div>
            <div>Diff</div>
            <div></div>
        </div>
        ${revisionItems.map(item => {
            const diff = item.actual - item.sysQty;
            const diffCls = diff > 0 ? 'revision-row__diff--plus' : diff < 0 ? 'revision-row__diff--minus' : '';
            const diffTxt = diff === 0 ? '—' : (diff > 0 ? '+' + diff : diff);
            return `<div class="revision-row ${diff !== 0 ? 'revision-row--changed' : ''}" id="rrow-${item.productId}">
                <div class="revision-row__img">
                    ${item.img ? `<img src="${escapeHtml(item.img)}" loading="lazy">` : ''}
                </div>
                <span class="revision-row__name">${escapeHtml(item.name)}</span>
                <code class="revision-row__sku">${escapeHtml(item.sku)}</code>
                <span class="revision-row__sys">${item.sysQty}</span>
                <input type="number" min="0" class="revision-row__input" value="${item.actual}"
                    oninput="onRevisionInput(${item.productId}, ${item.sysQty}, this.value)">
                <span class="revision-row__diff ${diffCls}" id="rdiff-${item.productId}">${diffTxt}</span>
                <button onclick="removeRevisionItem(${item.productId})" style="background:none;border:none;cursor:pointer;color:var(--color-gray);font-size:18px;line-height:1;padding:0 4px;" title="Remove">×</button>
            </div>`;
        }).join('')}`;
}

function onRevisionInput(productId, sysQty, rawVal) {
    const actual = parseInt(rawVal);
    const item = revisionItems.find(r => r.productId === productId);
    if (!item) return;
    item.actual = isNaN(actual) ? sysQty : actual;
    const diff = item.actual - sysQty;
    const diffEl = document.getElementById('rdiff-' + productId);
    if (diffEl) {
        diffEl.textContent = diff === 0 ? '—' : (diff > 0 ? '+' + diff : diff);
        diffEl.className = 'revision-row__diff' + (diff > 0 ? ' revision-row__diff--plus' : diff < 0 ? ' revision-row__diff--minus' : '');
        document.getElementById('rrow-' + productId)?.classList.toggle('revision-row--changed', diff !== 0);
    }
}

function saveRevision() {
    if (revisionItems.length === 0) {
        showAdminNotification('No products added to this revision', 'error');
        return;
    }
    const allProducts = getAllProducts();
    const changes = [];
    revisionItems.forEach(item => {
        const diff = item.actual - item.sysQty;
        if (diff !== 0) {
            const p = allProducts.find(x => x.id === item.productId);
            if (p) {
                changes.push({ productId: p.id, name: p.name, sku: item.sku, before: item.sysQty, after: item.actual, diff });
                p.quantity = item.actual;
            }
        }
    });

    if (changes.length === 0) {
        showAdminNotification('No changes — all counts match system quantities', 'error');
        return;
    }

    saveAdminProducts(allProducts);
    const revisions = getRevisions();
    revisions.push({ id: Date.now(), date: new Date().toISOString(), changes });
    saveRevisions(revisions);
    showAdminNotification(`Revision saved — ${changes.length} product(s) updated`);
    renderRevision();
    updateStats();
}

function renderRevisionHistory() {
    const el = document.getElementById('revision-history');
    if (!el) return;
    const revisions = getRevisions().slice().reverse();
    if (revisions.length === 0) {
        el.innerHTML = '';
        return;
    }
    el.innerHTML = `
        <div style="margin-top:2rem;">
            <h4 style="font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:var(--color-gray);margin-bottom:.75rem;">Revision History</h4>
            ${revisions.map(r => `
                <div class="revision-history-card">
                    <div class="revision-history-card__header">
                        <span class="revision-history-card__date">${new Date(r.date).toLocaleString('en-US',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}</span>
                        <span class="revision-history-card__count">${r.changes.length} change${r.changes.length !== 1 ? 's' : ''}</span>
                        <button class="admin-action-btn admin-action-btn--delete" onclick="deleteRevision(${r.id})" title="Удалить запись">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                        </button>
                    </div>
                    <div class="revision-history-card__rows">
                        ${r.changes.map(c => `
                            <div class="revision-history-row">
                                <code style="font-size:10px;color:var(--color-accent)">${escapeHtml(c.sku)}</code>
                                <span style="font-size:12px;">${escapeHtml(c.name)}</span>
                                <span style="font-size:12px;color:var(--color-gray);">${c.before} → ${c.after}</span>
                                <span class="revision-row__diff ${c.diff > 0 ? 'revision-row__diff--plus' : 'revision-row__diff--minus'}">${c.diff > 0 ? '+' : ''}${c.diff}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('')}
        </div>`;
}

function deleteRevision(id) {
    const revisions = getRevisions();
    const revision = revisions.find(r => r.id === id);
    if (!revision) return;
    if (!confirm(`Undo this revision? Stock for ${revision.changes.length} product(s) will be restored to previous values.`)) return;
    const allProducts = getAllProducts();
    revision.changes.forEach(c => {
        const p = allProducts.find(x => x.id === c.productId);
        if (p) p.quantity = c.before;
    });
    saveAdminProducts(allProducts);
    saveRevisions(revisions.filter(r => r.id !== id));
    showAdminNotification(`Revision undone — ${revision.changes.length} product(s) restored`);
    renderRevision();
    updateStats();
}

// ========================================
// REGISTERED USERS
// ========================================
function renderRegisteredUsers() {
    const users = JSON.parse(localStorage.getItem('bysabr_users')) || [];
    const orders = getOrders();
    const tbody = document.getElementById('registered-users-body');
    if (!tbody) return;
    if (users.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="admin-empty-cell">No registered users yet</td></tr>`;
        return;
    }
    tbody.innerHTML = users.map(u => {
        const hasOrders = orders.some(o => o.customer && o.customer.email === u.email);
        return `<tr>
            <td>${escapeHtml(u.name || '—')}</td>
            <td>${escapeHtml(u.email)}</td>
            <td style="color:var(--color-gray);font-size:12px;">${u.registeredDate ? new Date(u.registeredDate).toLocaleDateString() : '—'}</td>
            <td>${hasOrders ? '<span style="color:#4ade80;font-size:12px;">✓ Yes</span>' : '<span style="color:var(--color-gray);font-size:12px;">No</span>'}</td>
        </tr>`;
    }).join('');
}

// ============================================================
// Обновление админки после синхронизации с Supabase (sync.js).
// Перерисовывает все таблицы, чтобы новые заказы/данные с других
// устройств появлялись без перезагрузки страницы.
// ============================================================
window.bysabrRefreshUI = function () {
    try {
        if (typeof renderDashboardWidgets === 'function' && document.getElementById('section-dashboard')) renderDashboardWidgets();
        if (typeof renderProductsTable === 'function' && document.getElementById('products-table-body')) renderProductsTable();
        if (typeof renderOrdersTable === 'function' && document.getElementById('orders-table-body')) renderOrdersTable();
        if (typeof renderCustomersTable === 'function' && document.getElementById('customers-table-body')) renderCustomersTable();
        if (typeof renderCategoriesList === 'function' && document.getElementById('categories-list')) renderCategoriesList();
        if (typeof renderPromoCodes === 'function' && document.getElementById('promo-codes-list')) renderPromoCodes();
        if (typeof renderMessagesList === 'function' && document.getElementById('messages-list')) renderMessagesList();
    } catch (e) { console.warn('[BYSABR] admin refresh error', e); }
};

// ========================================
// INITIALIZE
// ========================================
document.addEventListener('DOMContentLoaded', initLogin);
