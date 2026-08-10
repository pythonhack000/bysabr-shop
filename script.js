/* ========================================
   BYSABR - E-commerce JavaScript
   ======================================== */

// ========================================
// PRODUCT DATA
// ========================================
const products = [];

// One-time reset: clear any old hardcoded products from previous versions
if (localStorage.getItem('bysabr_products_version') !== '2') {
    localStorage.removeItem('bysabr_admin_products');
    localStorage.setItem('bysabr_products_version', '2');
}

// ========================================
// DYNAMIC PRODUCTS - Load from localStorage if admin has saved products
// ========================================
function getActiveProducts() {
    const stored = localStorage.getItem('bysabr_admin_products');
    if (stored) {
        try { return JSON.parse(stored); } catch(e) {}
    }
    return products;
}

// ========================================
// STATE MANAGEMENT
// ========================================
let cart = JSON.parse(localStorage.getItem('bysabr_cart')) || [];
let recentSearches = JSON.parse(localStorage.getItem('bysabr_recent_searches')) || [];
let recentViews = JSON.parse(localStorage.getItem('bysabr_recent_views')) || [];
let currentProductImages = [];
let currentImageIndex = 0;

// ========================================
// AUTH SYSTEM
// ========================================
function getUsers() {
    return JSON.parse(localStorage.getItem('bysabr_users')) || [];
}

function saveUsers(users) {
    localStorage.setItem('bysabr_users', JSON.stringify(users));
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem('bysabr_current_user')) || null;
}

function setCurrentUser(user) {
    if (user) {
        localStorage.setItem('bysabr_current_user', JSON.stringify(user));
    } else {
        localStorage.removeItem('bysabr_current_user');
    }
    updateAccountUI();
}

function registerUser(name, email, password) {
    const users = getUsers();
    if (users.find(u => u.email === email.toLowerCase())) {
        return { success: false, message: 'Email already registered' };
    }
    const newUser = {
        id: Date.now(),
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: password,
        registeredDate: new Date().toISOString()
    };
    users.push(newUser);
    saveUsers(users);
    setCurrentUser({ id: newUser.id, name: newUser.name, email: newUser.email });
    return { success: true };
}

function loginUser(email, password) {
    const users = getUsers();
    const user = users.find(u => u.email === email.toLowerCase().trim() && u.password === password);
    if (!user) {
        return { success: false, message: 'Invalid email or password' };
    }
    setCurrentUser({ id: user.id, name: user.name, email: user.email });
    return { success: true };
}

function logoutUser() {
    setCurrentUser(null);
    showNotification('Logged out successfully');
}

function updateAccountUI() {
    const user = getCurrentUser();
    document.querySelectorAll('.account-dropdown').forEach(dropdown => {
        if (user) {
            dropdown.innerHTML = `
                <div class="account-dropdown__user">
                    <div class="account-dropdown__avatar">${user.name.charAt(0).toUpperCase()}</div>
                    <div>
                        <div class="account-dropdown__name">${user.name}</div>
                        <div class="account-dropdown__email">${user.email}</div>
                    </div>
                </div>
                <div class="account-dropdown__divider"></div>
                <a href="#" class="account-dropdown__item" onclick="viewOrders(); return false;">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/></svg>
                    ${typeof t === 'function' ? t('nav.orders') : 'My Orders'}
                </a>
                <a href="admin.html" class="account-dropdown__item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M12 15a3 3 0 100-6 3 3 0 000 6z"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>
                    ${typeof t === 'function' ? t('nav.admin') : 'Admin Panel'}
                </a>
                <div class="account-dropdown__divider"></div>
                <a href="#" class="account-dropdown__item account-dropdown__item--logout" onclick="logoutUser(); return false;">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                    ${typeof t === 'function' ? t('nav.signout') : 'Sign Out'}
                </a>
            `;
        } else {
            dropdown.innerHTML = `
                <a href="#" class="account-dropdown__item" onclick="openAuthModal('login'); return false;">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
                    ${typeof t === 'function' ? t('nav.signin') : 'Sign In'}
                </a>
                <a href="#" class="account-dropdown__item" onclick="openAuthModal('register'); return false;">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
                    ${typeof t === 'function' ? t('nav.create') : 'Create Account'}
                </a>
            `;
        }
    });
}

function viewOrders() {
    const user = getCurrentUser();
    if (!user) return;
    const orders = JSON.parse(localStorage.getItem('bysabr_orders')) || [];
    const userOrders = orders.filter(o => o.customer && o.customer.email === user.email);
    
    let modal = document.getElementById('orders-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'orders-modal';
        document.body.appendChild(modal);
    }

    const sorted = [...userOrders].sort((a,b) => new Date(b.date) - new Date(a.date));
    modal.className = 'auth-modal active';
    modal.innerHTML = `
        <div class="auth-modal__backdrop" onclick="this.parentElement.classList.remove('active')"></div>
        <div class="auth-modal__content" style="max-width:680px;max-height:80vh;overflow-y:auto;">
            <button class="auth-modal__close" onclick="this.closest('.auth-modal').classList.remove('active')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
            <h2 class="auth-modal__title">${typeof t === 'function' ? t('orders.title') : 'My Orders'}</h2>
            ${sorted.length === 0
                ? `<p style="color:var(--color-gray);text-align:center;padding:2rem 0;">${typeof t === 'function' ? t('orders.empty') : 'No orders yet'}</p>`
                : sorted.map(o => `
                <div class="my-order-card">
                    <div class="my-order-card__header">
                        <div>
                            <span class="my-order-card__id">Order #${o.id}</span>
                            <span class="my-order-card__date">${new Date(o.date).toLocaleDateString('en-US',{day:'numeric',month:'long',year:'numeric'})}</span>
                        </div>
                        <span class="my-order-card__status my-order-card__status--${o.status||'pending'}">${o.status||'pending'}</span>
                    </div>
                    <div class="my-order-card__items">
                        ${(o.items||[]).map(item => `
                        <div class="my-order-item">
                            ${item.image ? `<img src="${item.image}" alt="${item.name}" class="my-order-item__img" onerror="this.style.display='none'">` : ''}
                            <div class="my-order-item__info">
                                <span class="my-order-item__name">${item.name}</span>
                                <span class="my-order-item__meta">${[item.color, item.size].filter(Boolean).join(' · ')} &nbsp;×${item.quantity}</span>
                            </div>
                            <span class="my-order-item__price">$${(item.price * item.quantity).toFixed(0)}</span>
                        </div>`).join('')}
                    </div>
                    <div class="my-order-card__footer">
                        ${o.shipping ? `<span class="my-order-card__ship">${o.shipping.city || ''} ${o.shipping.country || ''}</span>` : '<span></span>'}
                        <span class="my-order-card__total">${typeof t === 'function' ? t('orders.total') : 'Total'}: $${(o.total||0).toFixed(0)}</span>
                    </div>
                </div>`).join('')}
        </div>
    `;
}

// Auth Modal
function openAuthModal(mode = 'login') {
    let modal = document.getElementById('auth-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'auth-modal';
        document.body.appendChild(modal);
    }
    
    modal.className = 'auth-modal active';
    renderAuthModal(modal, mode);
    document.body.style.overflow = 'hidden';
}

function closeAuthModal() {
    const modal = document.getElementById('auth-modal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function renderAuthModal(modal, mode) {
    const isLogin = mode === 'login';
    modal.innerHTML = `
        <div class="auth-modal__backdrop" onclick="closeAuthModal()"></div>
        <div class="auth-modal__content">
            <button class="auth-modal__close" onclick="closeAuthModal()">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
            
            <div class="auth-modal__header">
                <h2 class="auth-modal__title">${isLogin ? (typeof t==='function'?t('auth.welcome'):'Welcome Back') : (typeof t==='function'?t('auth.create'):'Create Account')}</h2>
                <p class="auth-modal__subtitle">${isLogin ? (typeof t==='function'?t('auth.welcome.sub'):'Sign in to your bysabr account') : (typeof t==='function'?t('auth.create.sub'):'Join us for exclusive access')}</p>
            </div>

            <div class="auth-modal__tabs">
                <button class="auth-modal__tab ${isLogin ? 'active' : ''}" onclick="renderAuthModal(this.closest('.auth-modal'), 'login')">${typeof t==='function'?t('auth.signin'):'Sign In'}</button>
                <button class="auth-modal__tab ${!isLogin ? 'active' : ''}" onclick="renderAuthModal(this.closest('.auth-modal'), 'register')">${typeof t==='function'?t('auth.signup'):'Sign Up'}</button>
            </div>

            <form class="auth-modal__form" onsubmit="event.preventDefault(); handleAuth('${mode}')">
                ${!isLogin ? `
                <div class="auth-form-group">
                    <label class="auth-form-group__label">${typeof t==='function'?t('auth.name'):'Full Name'}</label>
                    <input type="text" id="auth-name" class="auth-form-group__input" placeholder="${typeof t==='function'?t('auth.name.ph'):'Your name'}" required>
                </div>
                ` : ''}
                <div class="auth-form-group">
                    <label class="auth-form-group__label">${isLogin ? (typeof t==='function'?t('auth.email'):'Email or Username') : (typeof t==='function'?t('auth.email.register'):'Email')}</label>
                    <input type="${isLogin ? 'text' : 'email'}" id="auth-email" class="auth-form-group__input" placeholder="${isLogin ? (typeof t==='function'?t('auth.email.ph'):'your@email.com or admin') : (typeof t==='function'?t('auth.email.reg.ph'):'your@email.com')}" required>
                </div>
                <div class="auth-form-group">
                    <label class="auth-form-group__label">${typeof t==='function'?t('auth.password'):'Password'}</label>
                    <div class="auth-form-group__password-wrap">
                        <input type="password" id="auth-password" class="auth-form-group__input" placeholder="${isLogin ? (typeof t==='function'?t('auth.password.ph'):'Your password') : (typeof t==='function'?t('auth.password.new.ph'):'Create a password')}" required minlength="6">
                        <button type="button" class="auth-form-group__toggle-pw" onclick="togglePasswordVisibility(this)">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        </button>
                    </div>
                </div>
                
                <p id="auth-error" class="auth-modal__error" style="display: none;"></p>
                
                <button type="submit" class="btn btn--primary btn--full auth-modal__submit">
                    ${isLogin ? (typeof t==='function'?t('auth.signin'):'Sign In') : (typeof t==='function'?t('auth.create'):'Create Account')}
                </button>
            </form>

            <p class="auth-modal__footer">
                ${isLogin ? (typeof t==='function'?t('auth.no-account'):"Don't have an account?") : (typeof t==='function'?t('auth.have-account'):'Already have an account?')}
                <a href="#" onclick="event.preventDefault(); renderAuthModal(this.closest('.auth-modal'), '${isLogin ? 'register' : 'login'}')">
                    ${isLogin ? (typeof t==='function'?t('auth.signup'):'Sign Up') : (typeof t==='function'?t('auth.signin'):'Sign In')}
                </a>
            </p>
        </div>
    `;
}

function handleAuth(mode) {
    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;
    const errorEl = document.getElementById('auth-error');

    let result;
    if (mode === 'login') {
        // Check admin credentials
        const adminPassword = localStorage.getItem('bysabr_admin_password') || 'by$abr01';
        if ((email === 'admin' || email === 'admin@bysabr.com') && password === adminPassword) {
            sessionStorage.setItem('bysabr_admin_logged_in', 'true');
            setCurrentUser({ id: 0, name: 'Admin', email: 'admin@bysabr.com', isAdmin: true });
            closeAuthModal();
            showNotification('Welcome, Admin!');
            return;
        }
        result = loginUser(email, password);
    } else {
        const name = document.getElementById('auth-name').value;
        if (!name.trim()) {
            errorEl.textContent = 'Please enter your name';
            errorEl.style.display = 'block';
            return;
        }
        result = registerUser(name, email, password);
    }
    
    if (result.success) {
        closeAuthModal();
        showNotification(mode === 'login' ? 'Welcome back!' : 'Account created successfully!');
    } else {
        errorEl.textContent = result.message;
        errorEl.style.display = 'block';
    }
}

function togglePasswordVisibility(btn) {
    const input = btn.parentElement.querySelector('input');
    if (input.type === 'password') {
        input.type = 'text';
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
    } else {
        input.type = 'password';
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
    }
}

// ========================================
// DOM ELEMENTS
// ========================================
const cartCountElements = document.querySelectorAll('.cart-count');
const cartSidebar = document.querySelector('.cart-sidebar');
const cartOverlay = document.querySelector('.cart-overlay');
const cartItemsContainer = document.querySelector('.cart-sidebar__items');
const searchModal = document.querySelector('.search-modal');
const productModal = document.querySelector('.product-modal');
const modalBackdrop = document.querySelector('.modal-backdrop');

// ========================================
// UTILITY FUNCTIONS
// ========================================
function formatPrice(price) {
    return `$${price.toFixed(0)}`;
}

function saveCart() {
    localStorage.setItem('bysabr_cart', JSON.stringify(cart));
    updateCartCount();
}

function saveRecentSearches() {
    localStorage.setItem('bysabr_recent_searches', JSON.stringify(recentSearches.slice(0, 5)));
}

function saveRecentViews() {
    localStorage.setItem('bysabr_recent_views', JSON.stringify(recentViews.slice(0, 4)));
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElements.forEach(el => {
        el.textContent = totalItems;
        el.setAttribute('data-count', totalItems);
    });
}

// ========================================
// CART FUNCTIONS
// ========================================
function addToCart(productId, color, size, quantity = 1) {
    const allProducts = getActiveProducts();
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(
        item => item.id === productId && item.color === color && item.size === size
    );

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: productId,
            name: product.name,
            price: product.price,
            image: product.images[0],
            color: color,
            size: size,
            quantity: quantity
        });
    }

    saveCart();
    renderCart();
    openCart();
    
    showNotification('Added to cart');
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    renderCart();
}

function updateCartItemQuantity(index, change) {
    cart[index].quantity += change;
    if (cart[index].quantity <= 0) {
        removeFromCart(index);
    } else {
        saveCart();
        renderCart();
    }
}

function renderCart() {
    if (!cartItemsContainer) return;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="cart-sidebar__empty">
                <p class="cart-sidebar__empty-text">${typeof t === 'function' ? t('cart.empty') : 'Your cart is empty'}</p>
            </div>
        `;
        updateCartSummary(0, 0);
        // Скрываем summary и actions когда корзина пуста
        const summary = document.querySelector('.cart-sidebar__summary');
        const actions = document.querySelector('.cart-sidebar__actions');
        const promo = document.querySelector('.cart-sidebar__promo');
        if (summary) summary.style.display = 'none';
        if (actions) actions.style.display = 'none';
        if (promo) promo.style.display = 'none';
        return;
    }
    
    // Показываем summary и actions когда есть товары
    const summary = document.querySelector('.cart-sidebar__summary');
    const actions = document.querySelector('.cart-sidebar__actions');
    const promo = document.querySelector('.cart-sidebar__promo');
    if (summary) summary.style.display = '';
    if (actions) actions.style.display = '';
    if (promo) promo.style.display = '';

    let html = '';
    cart.forEach((item, index) => {
        html += `
            <div class="cart-sidebar__item">
                <img src="${item.image}" alt="${item.name}" class="cart-sidebar__item-image"
                     onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect fill=%22%23f5f5f5%22 width=%22100%22 height=%22100%22/></svg>'">
                <div class="cart-sidebar__item-details">
                    <h4 class="cart-sidebar__item-name">${item.name}</h4>
                    <p class="cart-sidebar__item-variant">${item.color} / ${item.size}</p>
                    <p class="cart-sidebar__item-price">${formatPrice(item.price)}</p>
                    <div class="cart-sidebar__item-quantity">
                        <button class="cart-sidebar__qty-btn" onclick="updateCartItemQuantity(${index}, -1)">−</button>
                        <span>${item.quantity}</span>
                        <button class="cart-sidebar__qty-btn" onclick="updateCartItemQuantity(${index}, 1)">+</button>
                    </div>
                </div>
                <button class="cart-sidebar__item-remove" onclick="removeFromCart(${index})">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"/>
                        <line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                </button>
            </div>
        `;
    });

    cartItemsContainer.innerHTML = html;

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 200 ? 0 : 15;
    updateCartSummary(subtotal, shipping);
}

function updateCartSummary(subtotal, shipping) {
    const subtotalEl = document.getElementById('cart-subtotal');
    const totalEl = document.getElementById('cart-total');

    if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
    if (totalEl) totalEl.textContent = formatPrice(subtotal + shipping);
}

function openCart() {
    if (cartSidebar) cartSidebar.classList.add('active');
    if (cartOverlay) cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    if (cartSidebar) cartSidebar.classList.remove('active');
    if (cartOverlay) cartOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

// Toggle promo code form
function togglePromoForm() {
    const promoForm = document.querySelector('.promo-form');
    const promoToggle = document.querySelector('.promo-toggle');
    if (promoForm && promoToggle) {
        if (promoForm.style.display === 'none') {
            promoForm.style.display = 'flex';
            promoToggle.style.display = 'none';
        } else {
            promoForm.style.display = 'none';
            promoToggle.style.display = 'block';
        }
    }
}

// Apply promo code
function applyPromoCode() {
    const promoInput = document.getElementById('promo-input');
    const promoMessage = document.getElementById('promo-message');
    if (promoInput && promoMessage) {
        const code = promoInput.value.trim().toUpperCase();
        if (!code) {
            promoMessage.textContent = 'Please enter a promo code';
            promoMessage.className = 'promo-message error';
            return;
        }

        // Check promo codes from admin storage
        const promoCodes = JSON.parse(localStorage.getItem('bysabr_promo_codes')) || [
            { code: 'SAVE10', discount: 10 },
            { code: 'WELCOME20', discount: 20 }
        ];

        const promo = promoCodes.find(p => p.code === code);
        if (promo) {
            promoMessage.textContent = `Code applied! ${promo.discount}% off`;
            promoMessage.className = 'promo-message success';
            promoInput.disabled = true;

            // Recalculate cart totals with discount
            const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const discountAmount = subtotal * (promo.discount / 100);
            const shipping = subtotal > 200 ? 0 : 15;
            const total = subtotal - discountAmount + shipping;

            const discountRow = document.querySelector('.cart-summary__row.discount');
            const discountEl = document.getElementById('cart-discount');
            const totalEl = document.getElementById('cart-total');
            if (discountRow) discountRow.style.display = '';
            if (discountEl) discountEl.textContent = `-$${discountAmount.toFixed(0)}`;
            if (totalEl) totalEl.textContent = `$${total.toFixed(0)}`;
        } else {
            promoMessage.textContent = 'Invalid promo code';
            promoMessage.className = 'promo-message error';
        }
    }
}

// ========================================
// SEARCH FUNCTIONS
// ========================================
function openSearch() {
    if (searchModal) {
        searchModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        const searchInput = searchModal.querySelector('.search-modal__input');
        if (searchInput) {
            setTimeout(() => searchInput.focus(), 100);
        }
        renderRecentSearches();
        renderRecentViews();
    }
}

function closeSearch() {
    if (searchModal) {
        searchModal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function searchProducts(query) {
    if (!query.trim()) return [];
    
    const allProducts = getActiveProducts();
    const lowerQuery = query.toLowerCase();
    return allProducts.filter(product => 
        product.name.toLowerCase().includes(lowerQuery) ||
        product.category.toLowerCase().includes(lowerQuery) ||
        product.description.toLowerCase().includes(lowerQuery)
    );
}

function renderSearchResults(results) {
    const resultsContainer = document.getElementById('search-results');
    if (!resultsContainer) return;

    if (results.length === 0) {
        resultsContainer.innerHTML = `<p class="search-modal__no-results">${typeof t === 'function' ? t('shop.noresults') : 'No products found'}</p>`;
        return;
    }

    let html = '<div class="search-modal__products">';
    results.forEach(product => {
        html += `
            <div class="search-modal__product" onclick="openProductModal(${product.id}); closeSearch();">
                <img src="${product.images[0]}" alt="${product.name}" class="search-modal__product-image"
                     onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect fill=%22%23f5f5f5%22 width=%22100%22 height=%22100%22/></svg>'">
                <div class="search-modal__product-info">
                    <h4 class="search-modal__product-name">${product.name}</h4>
                    <p class="search-modal__product-price">${formatPrice(product.price)}</p>
                </div>
            </div>
        `;
    });
    html += '</div>';
    resultsContainer.innerHTML = html;
}

function addToRecentSearches(query) {
    if (!query.trim()) return;
    recentSearches = recentSearches.filter(s => s !== query);
    recentSearches.unshift(query);
    saveRecentSearches();
}

function renderRecentSearches() {
    const container = document.querySelector('.search-modal__recent-searches');
    if (!container || recentSearches.length === 0) return;

    let html = '<h4 class="search-modal__section-title">Recent Searches</h4><div class="search-modal__tags">';
    recentSearches.forEach(search => {
        html += `<button class="search-modal__tag" onclick="document.querySelector('.search-modal__input').value='${search}'; performSearch('${search}')">${search}</button>`;
    });
    html += '</div>';
    container.innerHTML = html;
}

function renderRecentViews() {
    const container = document.querySelector('.search-modal__recent-views');
    if (!container || recentViews.length === 0) return;

    const allProducts = getActiveProducts();
    let html = '<h4 class="search-modal__section-title">Recently Viewed</h4><div class="search-modal__products">';
    recentViews.forEach(productId => {
        const product = allProducts.find(p => p.id === productId);
        if (product) {
            html += `
                <div class="search-modal__product" onclick="openProductModal(${product.id}); closeSearch();">
                    <img src="${product.images[0]}" alt="${product.name}" class="search-modal__product-image"
                         onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect fill=%22%23f5f5f5%22 width=%22100%22 height=%22100%22/></svg>'">
                    <div class="search-modal__product-info">
                        <h4 class="search-modal__product-name">${product.name}</h4>
                        <p class="search-modal__product-price">${formatPrice(product.price)}</p>
                    </div>
                </div>
            `;
        }
    });
    html += '</div>';
    container.innerHTML = html;
}

function performSearch(query) {
    const results = searchProducts(query);
    renderSearchResults(results);
    if (query.trim()) {
        addToRecentSearches(query);
    }
}

// ========================================
// PRODUCT MODAL
// ========================================
function openProductModal(productId) {
    const allProducts = getActiveProducts();
    const product = allProducts.find(p => p.id === productId);
    if (!product || !productModal) return;

    // Reset quantity for fresh modal
    modalQuantity = 1;

    // Add to recent views
    recentViews = recentViews.filter(id => id !== productId);
    recentViews.unshift(productId);
    saveRecentViews();

    currentProductImages = product.images;
    currentImageIndex = 0;

    const modalContent = productModal.querySelector('.product-modal__content');
    if (modalContent) {
        modalContent.innerHTML = `
            <button class="product-modal__close" onclick="closeProductModal()">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
            </button>
            
            <div class="product-modal__gallery">
                <div class="product-modal__main-image">
                    <img src="${product.images[0]}" alt="${product.name}" id="modal-main-image"
                         onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect fill=%22%23f5f5f5%22 width=%22100%22 height=%22100%22/></svg>'">
                    ${product.images.length > 1 ? `
                        <button class="product-modal__nav product-modal__nav--prev" onclick="changeModalImage(-1)">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="15 18 9 12 15 6"/>
                            </svg>
                        </button>
                        <button class="product-modal__nav product-modal__nav--next" onclick="changeModalImage(1)">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="9 18 15 12 9 6"/>
                            </svg>
                        </button>
                    ` : ''}
                </div>
                ${product.images.length > 1 ? `
                    <div class="product-modal__thumbnails">
                        ${product.images.map((img, i) => `
                            <img src="${img}" alt="" class="product-modal__thumbnail ${i === 0 ? 'active' : ''}" 
                                 onclick="setModalImage(${i})"
                                 onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect fill=%22%23f5f5f5%22 width=%22100%22 height=%22100%22/></svg>'">
                        `).join('')}
                    </div>
                ` : ''}
            </div>
            
            <div class="product-modal__info">
                <h2 class="product-modal__name">${product.name}</h2>
                <p class="product-modal__price">${formatPrice(product.price)}</p>
                <p class="product-modal__description">${product.description}</p>
                
                <div class="product-modal__option">
                    <label class="product-modal__label">${typeof t==='function'?t('product.color'):'Color'}</label>
                    <div class="product-modal__colors" id="modal-colors">
                        ${product.colors.map((color, i) => `
                            <button class="product-modal__color ${i === 0 ? 'active' : ''}" 
                                    style="background-color: ${color.hex}; ${color.hex === '#ffffff' ? 'border: 1px solid #ddd;' : ''}"
                                    data-color="${color.name}"
                                    onclick="selectModalColor(this)"
                                    title="${color.name}">
                            </button>
                        `).join('')}
                    </div>
                </div>
                
                <div class="product-modal__option">
                    <label class="product-modal__label">${typeof t==='function'?t('product.size'):'Size'}</label>
                    <div class="product-modal__sizes" id="modal-sizes">
                        ${product.sizes.map((size, i) => `
                            <button class="product-modal__size ${i === 0 ? 'active' : ''}" 
                                    data-size="${size}"
                                    onclick="selectModalSize(this)">
                                ${size}
                            </button>
                        `).join('')}
                    </div>
                </div>
                
                <div class="product-modal__quantity">
                    <label class="product-modal__label">${typeof t==='function'?t('product.quantity'):'Quantity'}</label>
                    <div class="product-modal__quantity-control">
                        <button class="product-modal__qty-btn" onclick="updateModalQuantity(-1)">−</button>
                        <span id="modal-quantity">1</span>
                        <button class="product-modal__qty-btn" onclick="updateModalQuantity(1)">+</button>
                    </div>
                </div>
                
                <button class="btn btn--primary btn--full product-modal__add" onclick="addProductFromModal(${product.id})">
                    ${typeof t==='function'?t('product.add'):'Add to Cart'}
                </button>
            </div>
        `;
    }

    productModal.classList.add('active');
    if (modalBackdrop) modalBackdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeProductModal() {
    if (productModal) productModal.classList.remove('active');
    if (modalBackdrop) modalBackdrop.classList.remove('active');
    document.body.style.overflow = '';
}

function changeModalImage(direction) {
    currentImageIndex += direction;
    if (currentImageIndex < 0) currentImageIndex = currentProductImages.length - 1;
    if (currentImageIndex >= currentProductImages.length) currentImageIndex = 0;
    setModalImage(currentImageIndex);
}

function setModalImage(index) {
    currentImageIndex = index;
    const mainImage = document.getElementById('modal-main-image');
    const thumbnails = document.querySelectorAll('.product-modal__thumbnail');
    
    if (mainImage) mainImage.src = currentProductImages[index];
    thumbnails.forEach((thumb, i) => {
        thumb.classList.toggle('active', i === index);
    });
}

function selectModalColor(btn) {
    document.querySelectorAll('.product-modal__color').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function selectModalSize(btn) {
    document.querySelectorAll('.product-modal__size').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

let modalQuantity = 1;
function updateModalQuantity(change) {
    modalQuantity = Math.max(1, modalQuantity + change);
    const quantityEl = document.getElementById('modal-quantity');
    if (quantityEl) quantityEl.textContent = modalQuantity;
}

function addProductFromModal(productId) {
    const colorBtn = document.querySelector('.product-modal__color.active');
    const sizeBtn = document.querySelector('.product-modal__size.active');
    
    const color = colorBtn ? colorBtn.dataset.color : 'Default';
    const size = sizeBtn ? sizeBtn.dataset.size : 'One Size';
    
    addToCart(productId, color, size, modalQuantity);
    modalQuantity = 1;
    closeProductModal();
}

// ========================================
// PRODUCT GRID RENDERING
// ========================================
function renderProducts(container, productList = products, limit = null) {
    if (!container) return;

    const displayProducts = limit ? productList.slice(0, limit) : productList;

    container.innerHTML = displayProducts.map(product => `
        <div class="product-card" onclick="navigateToProduct(event, ${product.id})">
            <div class="product-card__image-wrapper">
                <img src="${product.images[0]}" alt="${product.name}" class="product-card__image"
                     onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect fill=%22%231a1a1a%22 width=%22100%22 height=%22100%22/%3E</svg>'">
                ${product.quantity === 0 ? `<span class="product-card__badge product-card__badge--out">${typeof t==='function'?t('product.out'):'Out of Stock'}</span>` : (product.isNew ? `<span class="product-card__badge">${typeof t==='function'?t('product.new'):'New'}</span>` : '')}
                <button class="product-card__quick-add" onclick="event.stopPropagation(); showQuickAddModal(${product.id})">
                    <svg class="quick-add-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                        <line x1="3" y1="6" x2="21" y2="6"/>
                        <path d="M16 10a4 4 0 01-8 0"/>
                    </svg>
                    <span class="quick-add-text">Choose</span>
                </button>
            </div>
            <div class="product-card__info">
                <a href="product.html?id=${product.id}" class="product-card__name" onclick="event.stopPropagation()">${product.name}</a>
                <p class="product-card__price">${formatPrice(product.price)}</p>
                ${product.colors && product.colors.length > 0 ? `
                <div class="product-card__colors">
                    ${product.colors.slice(0,6).map(c => `<span class="product-card__color-dot" style="background:${c.hex}" title="${c.name}"></span>`).join('')}
                    ${product.colors.length > 6 ? `<span class="product-card__color-more">+${product.colors.length - 6}</span>` : ''}
                </div>` : ''}
            </div>
        </div>
    `).join('');
}

// Navigate to product page on card click
function navigateToProduct(event, productId) {
    // Don't navigate if user clicked on quick-add button or product name link
    if (event.target.closest('.product-card__quick-add') || event.target.closest('.product-card__name')) return;
    window.location.href = 'product.html?id=' + productId;
}

// Quick Add Modal функционал
let quickAddProductId = null;

function showQuickAddModal(productId) {
    const allProducts = getActiveProducts();
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;
    
    quickAddProductId = productId;
    
    // Создаем или получаем модальное окно быстрого добавления
    let quickModal = document.getElementById('quick-add-modal');
    if (!quickModal) {
        quickModal = document.createElement('div');
        quickModal.id = 'quick-add-modal';
        quickModal.className = 'quick-add-modal';
        document.body.appendChild(quickModal);
    }
    
    quickModal.innerHTML = `
        <div class="quick-add-modal__backdrop" onclick="closeQuickAddModal()"></div>
        <div class="quick-add-modal__content">
            <button class="quick-add-modal__close" onclick="closeQuickAddModal()">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
            </button>
            
            <div class="quick-add-modal__inner">
                <div class="quick-add-modal__image">
                    <img src="${product.images[0]}" alt="${product.name}">
                </div>
                
                <div class="quick-add-modal__details">
                    <span class="quick-add-modal__category">${product.category}</span>
                    <h3 class="quick-add-modal__name">${product.name}</h3>
                    <p class="quick-add-modal__price">${formatPrice(product.price)}</p>
                    <p class="quick-add-modal__description">${product.description}</p>
                    
                    <div class="quick-add-modal__options">
                        <div class="quick-add-modal__option">
                            <label>Color</label>
                            <div class="quick-add-modal__colors">
                                ${product.colors.map((color, i) => `
                                    <button class="quick-color ${i === 0 ? 'active' : ''}" 
                                            style="background-color: ${color.hex}; ${color.hex === '#ffffff' || color.hex === '#f9fafb' ? 'border: 1px solid #666;' : ''}"
                                            data-color="${color.name}"
                                            onclick="selectQuickColor(this)">
                                    </button>
                                `).join('')}
                            </div>
                        </div>
                        
                        <div class="quick-add-modal__option">
                            <label>Size</label>
                            <div class="quick-add-modal__sizes">
                                ${product.sizes.map((size, i) => `
                                    <button class="quick-size ${i === 0 ? 'active' : ''}" 
                                            data-size="${size}"
                                            onclick="selectQuickSize(this)">
                                        ${size}
                                    </button>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                    
                    <div class="quick-add-modal__actions">
                        <button class="quick-add-modal__btn-add" onclick="addFromQuickModal()">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                                <line x1="3" y1="6" x2="21" y2="6"/>
                                <path d="M16 10a4 4 0 01-8 0"/>
                            </svg>
                            Add to Cart
                        </button>
                        <a href="product.html?id=${product.id}" class="quick-add-modal__btn-view">
                            View Details
                        </a>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    quickModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeQuickAddModal() {
    const quickModal = document.getElementById('quick-add-modal');
    if (quickModal) {
        quickModal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function selectQuickColor(btn) {
    document.querySelectorAll('.quick-color').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function selectQuickSize(btn) {
    document.querySelectorAll('.quick-size').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function addFromQuickModal() {
    const colorBtn = document.querySelector('.quick-color.active');
    const sizeBtn = document.querySelector('.quick-size.active');
    
    const color = colorBtn ? colorBtn.dataset.color : 'Default';
    const size = sizeBtn ? sizeBtn.dataset.size : 'One Size';
    
    addToCart(quickAddProductId, color, size, 1);
    closeQuickAddModal();
}

// ========================================
// SHOP PAGE FILTERING
// ========================================
let currentFilters = {
    category: 'all',
    sort: 'featured',
    priceMin: 0,
    priceMax: 99999
};

// Populate shop category dropdown from localStorage categories
function getShopCategories() {
    const stored = localStorage.getItem('bysabr_categories');
    if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.length > 0 && 'parentId' in parsed[0]) return parsed;
    }
    // Initialize defaults if not set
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
    localStorage.setItem('bysabr_categories', JSON.stringify(defaults));
    return defaults;
}

function populateShopCategories() {
    const dropdown = document.getElementById('category-filter-dropdown');
    if (!dropdown) return;

    const allProducts = getActiveProducts();
    const storedCategories = getShopCategories();

    // Update "All Products" count
    const allItem = dropdown.querySelector('[data-category="all"]');
    if (allItem) {
        const countSpan = allItem.querySelector('.filter-dropdown__count');
        if (countSpan) countSpan.textContent = `(${allProducts.length})`;
    }

    // Remove old dynamic items
    dropdown.querySelectorAll('.filter-dropdown__item:not([data-category="all"]), .filter-dropdown__group').forEach(el => el.remove());

    if (storedCategories.length > 0) {
        const parents = storedCategories.filter(c => c.parentId === null);
        parents.forEach(parent => {
            const children = storedCategories.filter(c => c.parentId === parent.id);
            const childNames = children.map(c => c.name);
            childNames.push(parent.name);
            const parentCount = allProducts.filter(p => childNames.includes(p.category)).length;

            // Parent group — collapsed by default
            const groupDiv = document.createElement('div');
            groupDiv.className = 'filter-dropdown__group collapsed';

            const parentDiv = document.createElement('div');
            parentDiv.className = 'filter-dropdown__item filter-dropdown__item--parent';
            parentDiv.innerHTML = `<span class="filter-dropdown__arrow"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg></span>${parent.name} <span class="filter-dropdown__count">(${parentCount})</span>`;

            // Click parent: toggle children OR filter
            parentDiv.addEventListener('click', function(e) {
                e.stopPropagation();
                groupDiv.classList.toggle('collapsed');
            });
            groupDiv.appendChild(parentDiv);

            // "All" option for this parent
            const allSubDiv = document.createElement('div');
            allSubDiv.className = 'filter-dropdown__item filter-dropdown__item--child';
            allSubDiv.dataset.category = `parent:${parent.name}`;
            allSubDiv.innerHTML = `All ${parent.name} <span class="filter-dropdown__count">(${parentCount})</span>`;
            groupDiv.appendChild(allSubDiv);

            // Children
            children.forEach(child => {
                const count = allProducts.filter(p => p.category === child.name).length;
                const childDiv = document.createElement('div');
                childDiv.className = 'filter-dropdown__item filter-dropdown__item--child';
                childDiv.dataset.category = child.name;
                childDiv.innerHTML = `${child.name} <span class="filter-dropdown__count">(${count})</span>`;
                groupDiv.appendChild(childDiv);
            });

            dropdown.appendChild(groupDiv);
        });
    } else {
        // Fallback: flat list from products
        const categoryNames = [...new Set(allProducts.map(p => p.category))];
        categoryNames.forEach(catName => {
            const count = allProducts.filter(p => p.category === catName).length;
            const div = document.createElement('div');
            div.className = 'filter-dropdown__item';
            div.dataset.category = catName;
            div.innerHTML = `${catName} <span class="filter-dropdown__count">(${count})</span>`;
            dropdown.appendChild(div);
        });
    }

    // Re-bind click events
    dropdown.querySelectorAll('[data-category]').forEach(btn => {
        btn.addEventListener('click', function() {
            dropdown.querySelectorAll('[data-category]').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentFilters.category = this.dataset.category;
            updateShopGrid();
        });
    });
}

function filterProducts() {
    let filtered = [...getActiveProducts()];

    // Category filter
    if (currentFilters.category !== 'all') {
        if (currentFilters.category.startsWith('parent:')) {
            // Parent category — show all children
            const parentName = currentFilters.category.replace('parent:', '');
            const storedCategories = JSON.parse(localStorage.getItem('bysabr_categories') || '[]');
            const parent = storedCategories.find(c => c.name === parentName && c.parentId === null);
            if (parent) {
                const childNames = storedCategories.filter(c => c.parentId === parent.id).map(c => c.name);
                childNames.push(parent.name);
                filtered = filtered.filter(p => childNames.includes(p.category));
            }
        } else {
            filtered = filtered.filter(p => p.category === currentFilters.category);
        }
    }

    // Price filter
    if (currentFilters.priceMin > 0 || currentFilters.priceMax < 99999) {
        const min = currentFilters.priceMin || 0;
        const max = currentFilters.priceMax || 99999;
        filtered = filtered.filter(p => p.price >= min && p.price <= max);
    }

    // Sort
    switch (currentFilters.sort) {
        case 'price-low':
            filtered.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filtered.sort((a, b) => b.price - a.price);
            break;
        case 'newest':
            filtered.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
            break;
    }

    return filtered;
}

function updateShopGrid() {
    const shopGrid = document.getElementById('shop-grid');
    if (shopGrid) {
        const filtered = filterProducts();
        renderProducts(shopGrid, filtered);
        const productCount = document.getElementById('product-count');
        if (productCount) {
            productCount.textContent = filtered.length + ' ' + (typeof t === 'function' ? t('shop.found') : 'products found');
        }
    }
}

// ========================================
// NOTIFICATION
// ========================================
function showNotification(message) {
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();

    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => notification.classList.add('show'), 10);
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// ========================================
// INITIALIZATION
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    // Update cart count and auth UI
    updateCartCount();
    renderCart();
    updateAccountUI();

    // Render products on homepage
    const productsGrid = document.getElementById('products-grid');
    if (productsGrid) {
        renderProducts(productsGrid, getActiveProducts(), 8);
    }

    // Render products on shop page
    const shopGrid = document.getElementById('shop-grid');
    if (shopGrid) {
        populateShopCategories();
        renderProducts(shopGrid, getActiveProducts());
        // Update product count
        const productCount = document.getElementById('product-count');
        if (productCount) {
            productCount.textContent = getActiveProducts().length + ' ' + (typeof t === 'function' ? t('shop.found') : 'products found');
        }
    }

    // Cart toggle
    document.querySelectorAll('[data-cart-toggle]').forEach(btn => {
        btn.addEventListener('click', openCart);
    });

    // Cart overlay close
    if (cartOverlay) {
        cartOverlay.addEventListener('click', closeCart);
    }

    // Cart close button
    document.querySelectorAll('.cart-sidebar__close').forEach(btn => {
        btn.addEventListener('click', closeCart);
    });

    // Search toggle
    document.querySelectorAll('[data-search-toggle]').forEach(btn => {
        btn.addEventListener('click', openSearch);
    });

    // Search modal close
    const searchClose = document.querySelector('.search-modal__close');
    if (searchClose) {
        searchClose.addEventListener('click', closeSearch);
    }

    // Search input
    const searchInput = document.querySelector('.search-modal__input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            performSearch(e.target.value);
        });
    }

    // Modal backdrop close
    if (modalBackdrop) {
        modalBackdrop.addEventListener('click', closeProductModal);
    }

    // Sort select
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            currentFilters.sort = this.value;
            updateShopGrid();
        });
    }

    // Filter group dropdown toggles (Category, Price)
    document.querySelectorAll('.filter-group__toggle').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const group = this.closest('.filter-group');
            // Close other open filter groups
            document.querySelectorAll('.filter-group').forEach(g => {
                if (g !== group) g.classList.remove('active');
            });
            group.classList.toggle('active');
        });
    });
    // Close filter dropdowns when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.filter-group')) {
            document.querySelectorAll('.filter-group').forEach(g => g.classList.remove('active'));
        }
    });

    // Shop page inline search
    const shopSearch = document.getElementById('shop-search');
    if (shopSearch) {
        shopSearch.addEventListener('input', function() {
            const query = this.value.toLowerCase().trim();
            const shopGrid = document.getElementById('shop-grid');
            if (!shopGrid) return;

            let filtered = filterProducts();
            if (query) {
                filtered = filtered.filter(p =>
                    p.name.toLowerCase().includes(query) ||
                    p.category.toLowerCase().includes(query) ||
                    p.description.toLowerCase().includes(query)
                );
            }
            renderProducts(shopGrid, filtered);
            const productCount = document.getElementById('product-count');
            if (productCount) {
                productCount.textContent = filtered.length + ' ' + (typeof t === 'function' ? t('shop.found') : 'products found');
            }
        });
    }

    // Price range filter
    const priceMin = document.getElementById('price-min');
    const priceMax = document.getElementById('price-max');
    if (priceMin && priceMax) {
        const applyPriceFilter = () => {
            const min = parseInt(priceMin.value) || 0;
            const max = parseInt(priceMax.value) || 99999;
            currentFilters.priceMin = min;
            currentFilters.priceMax = max;
            updateShopGrid();
        };
        priceMin.addEventListener('change', applyPriceFilter);
        priceMax.addEventListener('change', applyPriceFilter);
        priceMin.addEventListener('keyup', function(e) { if (e.key === 'Enter') applyPriceFilter(); });
        priceMax.addEventListener('keyup', function(e) { if (e.key === 'Enter') applyPriceFilter(); });
    }

    // Contact form submission
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            let isValid = true;

            // Validate required fields
            const name = document.getElementById('contact-name');
            const email = document.getElementById('contact-email');
            const country = document.getElementById('contact-country');
            const message = document.getElementById('contact-message');

            [name, email, country, message].forEach(field => {
                const errorEl = field.parentElement.querySelector('.form-group__error');
                if (!field.value.trim()) {
                    field.classList.add('error');
                    if (errorEl) errorEl.style.display = 'block';
                    isValid = false;
                } else {
                    field.classList.remove('error');
                    if (errorEl) errorEl.style.display = 'none';
                }
            });

            // Email format check
            if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
                email.classList.add('error');
                const errorEl = email.parentElement.querySelector('.form-group__error');
                if (errorEl) { errorEl.textContent = 'Please enter a valid email'; errorEl.style.display = 'block'; }
                isValid = false;
            }

            if (!isValid) return;

            // Save message to localStorage
            const msgData = {
                id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
                name: name.value.trim(),
                email: email.value.trim(),
                phone: (document.getElementById('contact-phone')?.value || '').trim(),
                country: country.value,
                message: message.value.trim(),
                date: new Date().toISOString(),
                read: false
            };

            const messages = JSON.parse(localStorage.getItem('bysabr_messages')) || [];
            messages.push(msgData);
            localStorage.setItem('bysabr_messages', JSON.stringify(messages));

            // Send to CRM
            fetch('http://localhost:3002/api/shop/message', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    secret: 'bysabr_shop_key_2026',
                    name: msgData.name,
                    email: msgData.email,
                    phone: msgData.phone,
                    country: msgData.country,
                    message: msgData.message
                })
            }).catch(() => {});

            // Open mailto if contact email is configured
            const contactEmail = localStorage.getItem('bysabr_contact_email');
            if (contactEmail) {
                const subject = encodeURIComponent('New Contact Message from ' + msgData.name);
                const body = encodeURIComponent(
                    'Name: ' + msgData.name + '\n' +
                    'Email: ' + msgData.email + '\n' +
                    'Country: ' + msgData.country + '\n' +
                    (msgData.phone ? 'Phone: ' + msgData.phone + '\n' : '') +
                    'Date: ' + new Date().toLocaleString() + '\n\n' +
                    'Message:\n' + msgData.message
                );
                window.open('mailto:' + contactEmail + '?subject=' + subject + '&body=' + body, '_self');
            }

            // Show success
            contactForm.style.display = 'none';
            const formSuccess = document.querySelector('.form-success');
            if (formSuccess) formSuccess.classList.add('active');
        });

        // Remove error state on input
        contactForm.querySelectorAll('input, textarea').forEach(field => {
            field.addEventListener('input', function() {
                this.classList.remove('error');
                const errorEl = this.parentElement.querySelector('.form-group__error');
                if (errorEl) errorEl.style.display = 'none';
            });
        });
    }

    // Mobile slide-in drawer (left) — holds nav, search and language on phones
    initMobileDrawer();

    // Account dropdown toggle
    document.querySelectorAll('[data-account-toggle]').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const dropdown = this.parentElement.querySelector('.account-dropdown');
            if (dropdown) {
                dropdown.classList.toggle('active');
            }
        });
    });

    // Close account dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('[data-account-toggle]') && !e.target.closest('.account-dropdown')) {
            document.querySelectorAll('.account-dropdown').forEach(d => d.classList.remove('active'));
        }
    });

    // Newsletter form
    const newsletterContinue = document.getElementById('newsletter-continue');
    const newsletterExpanded = document.querySelector('.newsletter__expanded');
    if (newsletterContinue && newsletterExpanded) {
        newsletterContinue.addEventListener('click', function() {
            newsletterExpanded.classList.add('show');
            this.style.display = 'none';
        });
    }

    const newsletterForm = document.getElementById('newsletter-form');
    const newsletterSuccess = document.querySelector('.newsletter__success');
    if (newsletterForm && newsletterSuccess) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            // Save subscriber to localStorage for CRM
            const email = (document.getElementById('newsletter-email') || {}).value || '';
            const nameInput = newsletterForm.querySelector('input[type="text"]');
            const prefSelect = newsletterForm.querySelector('select');
            const name = nameInput ? nameInput.value.trim() : '';
            const preference = prefSelect ? prefSelect.value : '';
            if (email) {
                const subs = JSON.parse(localStorage.getItem('bysabr_newsletter_subscribers') || '[]');
                if (!subs.find(s => s.email === email)) {
                    subs.push({ email, name, preference, date: new Date().toISOString(), status: 'active' });
                    localStorage.setItem('bysabr_newsletter_subscribers', JSON.stringify(subs));
                }
            }
            this.style.display = 'none';
            newsletterSuccess.classList.add('show');
        });
    }

    // Escape key to close modals
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeCart();
            closeSearch();
            closeProductModal();
            closeQuickAddModal();
            closeAuthModal();
        }
    });

    // Checkout button in cart sidebar
    const checkoutBtns = document.querySelectorAll('.cart-sidebar__actions .btn--primary');
    checkoutBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            if (cart.length > 0) {
                window.location.href = 'checkout.html';
            } else {
                showNotification('Your cart is empty');
            }
        });
    });

    // Scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

    // Header scroll effect
    let lastScroll = 0;
    window.addEventListener('scroll', function() {
        const header = document.querySelector('.header');
        const currentScroll = window.pageYOffset;

        if (currentScroll > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        lastScroll = currentScroll;
    });

});

// ============================================================
// Мобильное меню-шторка (слева): навигация, поиск и выбор языка.
// Профиль и корзина остаются в шапке. Строится один раз на любой
// странице, работает только на телефонах (шапка прячет пункты).
// ============================================================
function initMobileDrawer() {
    const inner = document.querySelector('.header__inner');
    const toggle = document.querySelector('.header__mobile-toggle');
    if (!inner || !toggle || document.querySelector('.mobile-drawer')) return;

    // Гамбургер — в левую колонку шапки
    inner.insertBefore(toggle, inner.firstChild);

    // Ссылки берём из существующей навигации (с их data-i18n)
    const links = Array.from(document.querySelectorAll('.header__nav .header__nav-link')).map(function (a) {
        const key = a.getAttribute('data-i18n');
        return '<a href="' + a.getAttribute('href') + '" class="mobile-drawer__link"' +
            (key ? ' data-i18n="' + key + '"' : '') + '>' + a.textContent.trim() + '</a>';
    }).join('');

    const backdrop = document.createElement('div');
    backdrop.className = 'mobile-drawer-backdrop';

    const drawer = document.createElement('aside');
    drawer.className = 'mobile-drawer';
    drawer.innerHTML =
        '<div class="mobile-drawer__header">' +
            '<span class="mobile-drawer__logo">bysabr</span>' +
            '<button class="mobile-drawer__close" aria-label="Close">&times;</button>' +
        '</div>' +
        '<nav class="mobile-drawer__nav">' + links + '</nav>' +
        '<button class="mobile-drawer__search" type="button">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>' +
            '<span data-i18n="nav.search">Search</span>' +
        '</button>' +
        '<div class="mobile-drawer__lang">' +
            '<div class="mobile-drawer__lang-label" data-i18n="nav.language">Language</div>' +
            '<select class="mobile-lang-select" aria-label="Language">' +
                '<option value="ru">Русский</option>' +
                '<option value="en">English</option>' +
                '<option value="tg">Тоҷикӣ</option>' +
            '</select>' +
        '</div>';

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    function openDrawer() {
        drawer.classList.add('active');
        backdrop.classList.add('active');
        toggle.classList.add('active');
        document.body.classList.add('no-scroll');
    }
    function closeDrawer() {
        drawer.classList.remove('active');
        backdrop.classList.remove('active');
        toggle.classList.remove('active');
        document.body.classList.remove('no-scroll');
    }

    toggle.addEventListener('click', function () {
        drawer.classList.contains('active') ? closeDrawer() : openDrawer();
    });
    backdrop.addEventListener('click', closeDrawer);
    drawer.querySelector('.mobile-drawer__close').addEventListener('click', closeDrawer);
    drawer.querySelectorAll('.mobile-drawer__link').forEach(function (l) {
        l.addEventListener('click', closeDrawer);
    });
    drawer.querySelector('.mobile-drawer__search').addEventListener('click', function () {
        closeDrawer();
        if (typeof openSearch === 'function') openSearch();
    });

    const sel = drawer.querySelector('.mobile-lang-select');
    sel.value = localStorage.getItem('bysabr_lang') || 'ru';
    sel.addEventListener('change', function () {
        if (typeof setLang === 'function') setLang(sel.value);
    });

    // Перевести только что добавленные подписи (drawer появился после первого applyTranslations)
    if (typeof applyTranslations === 'function') applyTranslations();
}

// ============================================================
// Обновление витрины после синхронизации с Supabase (sync.js).
// Вызывается, когда с сервера пришли свежие товары/данные.
// ============================================================
window.bysabrRefreshUI = function () {
    try {
        if (typeof updateCartCount === 'function') updateCartCount();
        if (typeof updateAccountUI === 'function') updateAccountUI();

        var productsGrid = document.getElementById('products-grid');
        if (productsGrid && typeof renderProducts === 'function') {
            renderProducts(productsGrid, getActiveProducts(), 8);
        }
        var shopGrid = document.getElementById('shop-grid');
        if (shopGrid && typeof renderProducts === 'function') {
            if (typeof populateShopCategories === 'function') populateShopCategories();
            renderProducts(shopGrid, getActiveProducts());
            var productCount = document.getElementById('product-count');
            if (productCount) {
                productCount.textContent = getActiveProducts().length + ' ' +
                    (typeof t === 'function' ? t('shop.found') : 'products found');
            }
        }
    } catch (e) { console.warn('[BYSABR] refresh UI error', e); }
};
