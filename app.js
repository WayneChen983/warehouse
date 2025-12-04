// ===== Authentication =====
class Auth {
    static CREDENTIALS = {
        username: 'abc',
        password: '123'
    };

    static check() {
        return sessionStorage.getItem('loggedIn') === 'true';
    }

    static login(username, password) {
        if (username === this.CREDENTIALS.username && password === this.CREDENTIALS.password) {
            sessionStorage.setItem('loggedIn', 'true');
            return true;
        }
        return false;
    }

    static logout() {
        sessionStorage.removeItem('loggedIn');
        location.reload();
    }

    static showLoginPage() {
        document.body.innerHTML = `
            <div style="display: flex; justify-content: center; align-items: center; min-height: 100vh; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                <div style="background: white; padding: 40px; border-radius: 10px; box-shadow: 0 10px 25px rgba(0,0,0,0.2); width: 90%; max-width: 400px;">
                    <h1 style="text-align: center; color: #333; margin-bottom: 30px;">進銷存系統</h1>
                    <form id="loginForm">
                        <div style="margin-bottom: 20px;">
                            <label style="display: block; margin-bottom: 5px; color: #666;">帳號</label>
                            <input type="text" id="username" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px; font-size: 16px;" required>
                        </div>
                        <div style="margin-bottom: 20px;">
                            <label style="display: block; margin-bottom: 5px; color: #666;">密碼</label>
                            <input type="password" id="password" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px; font-size: 16px;" required>
                        </div>
                        <div id="loginError" style="color: red; margin-bottom: 10px; display: none;"></div>
                        <button type="submit" style="width: 100%; padding: 12px; background: #667eea; color: white; border: none; border-radius: 5px; font-size: 16px; cursor: pointer;">登入</button>
                    </form>
                    <div style="margin-top: 20px; text-align: center; color: #999; font-size: 14px;">
                        測試帳號: abc / 密碼: 123
                    </div>
                </div>
            </div>
        `;

        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            if (Auth.login(username, password)) {
                location.reload();
            } else {
                const errorDiv = document.getElementById('loginError');
                errorDiv.textContent = '帳號或密碼錯誤';
                errorDiv.style.display = 'block';
            }
        });
    }
}

// ===== Storage Keys =====
const STORAGE_KEYS = {
    PRODUCTS: 'inventory_products',
    CUSTOMERS: 'inventory_customers',
    INBOUND: 'inventory_inbound',
    OUTBOUND: 'inventory_outbound',
    SETTINGS: 'inventory_settings'
};

// ===== Data Store =====
class DataStore {
    static get(key) {
        const data = localStorage.getItem(key);
        if (!data) return [];
        try {
            return JSON.parse(data);
        } catch (e) {
            console.error(`Error parsing data for key ${key}:`, e);
            return [];
        }
    }

    static set(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {
            console.error(`Error saving data for key ${key}:`, e);
            alert('儲存失敗，可能是儲存空間已滿');
        }
    }

    static add(key, item) {
        const data = this.get(key);
        data.push(item);
        this.set(key, data);
        return item;
    }

    static update(key, id, updates) {
        const data = this.get(key);
        const index = data.findIndex(item => item.id === id);
        if (index !== -1) {
            data[index] = { ...data[index], ...updates };
            this.set(key, data);
            return data[index];
        }
        return null;
    }

    static delete(key, id) {
        let data = this.get(key);
        data = data.filter(item => item.id !== id);
        this.set(key, data);
    }
}

// ===== Utilities =====
class Utils {
    static escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    static showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => notification.classList.add('show'), 10);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// ===== Modal =====
class Modal {
    static show(title, content) {
        document.getElementById('modalTitle').textContent = title;
        document.getElementById('modalBody').innerHTML = content;
        document.getElementById('modal').style.display = 'flex';
    }

    static hide() {
        document.getElementById('modal').style.display = 'none';
    }
}

// ===== Router =====
class Router {
    static currentPage = 'dashboard';

    static navigate(pageName) {
        try {
            // Hide all pages
            document.querySelectorAll('.page').forEach(page => {
                page.style.display = 'none';
            });

            // Show target page
            const targetPage = document.getElementById(`${pageName}Page`);
            if (targetPage) {
                targetPage.style.display = 'block';
                this.currentPage = pageName;

                // Update header title
                const titles = {
                    'dashboard': '進銷存系統',
                    'products': '商品管理',
                    'customers': '客戶管理',
                    'inbound': '商品入庫',
                    'outbound': '商品出庫',
                    'reports': '報表查詢',
                    'settings': '系統設定'
                };
                document.getElementById('pageTitle').textContent = titles[pageName] || '進銷存系統';

                // Show/Hide back button
                const backBtn = document.getElementById('backBtn');
                if (pageName === 'dashboard') {
                    backBtn.style.display = 'none';
                } else {
                    backBtn.style.display = 'inline-block';
                }

                // Render page content
                switch (pageName) {
                    case 'dashboard':
                        Dashboard.render();
                        break;
                    case 'products':
                        ProductsModule.render();
                        break;
                    case 'customers':
                        CustomersModule.render();
                        break;
                    case 'inbound':
                        InboundModule.render();
                        break;
                    case 'outbound':
                        OutboundModule.render();
                        break;
                    case 'reports':
                        ReportsModule.render();
                        break;
                    case 'settings':
                        SettingsModule.render();
                        break;
                }
            } else {
                console.error(`Page not found: ${pageName}`);
                Utils.showNotification('頁面載入失敗', 'error');
            }
        } catch (error) {
            console.error('Navigation error:', error);
            Utils.showNotification('系統發生錯誤，請重新整理頁面', 'error');
            // Fallback to dashboard if possible, or just stay safe
        }
    }
}

// ===== Dashboard =====
class Dashboard {
    static render() {
        // Calculate stats
        const products = DataStore.get(STORAGE_KEYS.PRODUCTS);
        const inbound = DataStore.get(STORAGE_KEYS.INBOUND);
        const outbound = DataStore.get(STORAGE_KEYS.OUTBOUND);
        const lowStock = products.filter(p => p.stock < 10);

        const today = new Date().toDateString();

        const todayInboundTotal = inbound
            .filter(r => new Date(r.date).toDateString() === today)
            .reduce((sum, r) => sum + r.totalAmount, 0);

        const todayOutboundTotal = outbound
            .filter(r => new Date(r.date).toDateString() === today)
            .reduce((sum, r) => sum + r.totalAmount, 0);

        // Update UI
        const totalProductsEl = document.getElementById('totalProducts');
        if (totalProductsEl) totalProductsEl.textContent = products.length;

        const lowStockEl = document.getElementById('lowStockCount');
        if (lowStockEl) lowStockEl.textContent = lowStock.length;

        const inboundEl = document.getElementById('todayInbound');
        if (inboundEl) inboundEl.textContent = `$ ${todayInboundTotal.toFixed(2)}`;

        const outboundEl = document.getElementById('todayOutbound');
        if (outboundEl) outboundEl.textContent = `$ ${todayOutboundTotal.toFixed(2)}`;
    }

    static updateStats() {
        if (Router.currentPage === 'dashboard') {
            this.render();
        }
    }
}

// ===== Products Module =====
class ProductsModule {
    static render() {
        const products = DataStore.get(STORAGE_KEYS.PRODUCTS);
        const container = document.getElementById('productsTable');
        if (!container) return;

        container.innerHTML = `
            <h3>📦 商品列表</h3>
            <div style="margin-bottom: 15px; display: flex; gap: 10px;">
                <input type="text" id="productSearch" class="form-input" placeholder="🔍 搜尋商品名稱或條碼..." style="flex: 1;">
            </div>
            <div id="productsTableContainer">
                ${this.renderTable(products)}
            </div>
        `;

        // Attach search listener
        const searchInput = document.getElementById('productSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const term = e.target.value.toLowerCase();
                const filtered = products.filter(p =>
                    p.name.toLowerCase().includes(term) ||
                    (p.code && p.code.toLowerCase().includes(term))
                );
                document.getElementById('productsTableContainer').innerHTML = this.renderTable(filtered);
            });
        }
    }

    static renderTable(products) {
        if (products.length === 0) return '<div class="empty-state"><p>沒有找到商品</p></div>';

        return `
            <table class="table">
                <thead>
                    <tr>
                        <th>商品編號</th>
                        <th>商品名稱</th>
                        <th>單價</th>
                        <th>庫存</th>
                        <th>操作</th>
                    </tr>
                </thead>
                <tbody>
                    ${products.map(p => `
                        <tr>
                            <td data-label="商品編號">${Utils.escapeHtml(p.code || '-')}</td>
                            <td data-label="商品名稱">${Utils.escapeHtml(p.name || '未命名')}</td>
                            <td data-label="單價">$ ${(p.price || 0).toFixed(2)}</td>
                            <td data-label="庫存" class="${(p.stock || 0) < 10 ? 'low-stock' : ''}">${p.stock || 0}</td>
                            <td data-label="操作">
                                <button class="btn btn-sm btn-secondary" onclick="ProductsModule.edit('${p.id}')">編輯</button>
                                <button class="btn btn-sm btn-danger" onclick="ProductsModule.delete('${p.id}')">刪除</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    static showAddForm() {
        Modal.show('新增商品', `
            <form id="productForm">
                <div class="form-group">
                    <label class="form-label">商品名稱 *</label>
                    <input type="text" class="form-input" name="name" required>
                </div>
                <div class="form-group">
                    <label class="form-label">商品編號 *</label>
                    <input type="text" class="form-input" name="code" required>
                </div>
                <div class="form-group">
                    <label class="form-label">單價 *</label>
                    <input type="number" class="form-input" name="price" step="0.01" min="0" required>
                </div>
                <div class="form-group">
                    <label class="form-label">初始庫存</label>
                    <input type="number" class="form-input" name="stock" min="0" value="0">
                </div>
                <button type="submit" class="btn btn-primary">新增</button>
            </form>
        `);

        document.getElementById('productForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            DataStore.add(STORAGE_KEYS.PRODUCTS, {
                id: Date.now().toString(),
                name: formData.get('name'),
                code: formData.get('code'),
                price: parseFloat(formData.get('price')),
                stock: parseInt(formData.get('stock')) || 0,
                createdAt: new Date().toISOString()
            });
            Modal.hide();
            this.render();
            Utils.showNotification('商品新增成功！');
        });
    }

    static edit(id) {
        const product = DataStore.get(STORAGE_KEYS.PRODUCTS).find(p => p.id === id);
        if (!product) return;

        Modal.show('編輯商品', `
            <form id="productForm">
                <div class="form-group">
                    <label class="form-label">商品名稱 *</label>
                    <input type="text" class="form-input" name="name" value="${Utils.escapeHtml(product.name)}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">商品編號 *</label>
                    <input type="text" class="form-input" name="code" value="${Utils.escapeHtml(product.code)}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">單價 *</label>
                    <input type="number" class="form-input" name="price" step="0.01" value="${product.price}" required>
                </div>
                <button type="submit" class="btn btn-primary">更新</button>
            </form>
        `);

        document.getElementById('productForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            DataStore.update(STORAGE_KEYS.PRODUCTS, id, {
                name: formData.get('name'),
                code: formData.get('code'),
                price: parseFloat(formData.get('price'))
            });
            Modal.hide();
            this.render();
            Utils.showNotification('商品更新成功！');
        });
    }

    static delete(id) {
        if (confirm('確定要刪除此商品嗎？')) {
            DataStore.delete(STORAGE_KEYS.PRODUCTS, id);
            this.render();
            Utils.showNotification('商品已刪除');
        }
    }
}

// ===== Customers Module =====
class CustomersModule {
    static render() {
        const customers = DataStore.get(STORAGE_KEYS.CUSTOMERS);
        const container = document.getElementById('customersTable');
        if (!container) return;

        container.innerHTML = `
            <h3>👥 客戶列表</h3>
            ${customers.length === 0 ? '<div class="empty-state"><p>尚未新增任何客戶</p></div>' : `
                <table class="table">
                    <thead>
                        <tr>
                            <th>客戶名稱</th>
                            <th>電話</th>
                            <th>地址</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${customers.map(c => `
                            <tr>
                                <td data-label="客戶名稱">${Utils.escapeHtml(c.name || '未命名')}</td>
                                <td data-label="電話">${Utils.escapeHtml(c.phone || '-')}</td>
                                <td data-label="地址">${Utils.escapeHtml(c.address || '-')}</td>
                                <td data-label="操作">
                                    <button class="btn btn-sm btn-secondary" onclick="CustomersModule.edit('${c.id}')">編輯</button>
                                    <button class="btn btn-sm btn-danger" onclick="CustomersModule.delete('${c.id}')">刪除</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `}
        `;
    }

    static showAddForm() {
        Modal.show('新增客戶', `
            <form id="customerForm">
                <div class="form-group">
                    <label class="form-label">客戶名稱 *</label>
                    <input type="text" class="form-input" name="name" required>
                </div>
                <div class="form-group">
                    <label class="form-label">電話</label>
                    <input type="tel" class="form-input" name="phone">
                </div>
                <div class="form-group">
                    <label class="form-label">地址</label>
                    <input type="text" class="form-input" name="address">
                </div>
                <button type="submit" class="btn btn-primary">新增</button>
            </form>
        `);

        document.getElementById('customerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            DataStore.add(STORAGE_KEYS.CUSTOMERS, {
                id: Date.now().toString(),
                name: formData.get('name'),
                phone: formData.get('phone') || '',
                address: formData.get('address') || '',
                createdAt: new Date().toISOString()
            });
            Modal.hide();
            this.render();
            Utils.showNotification('客戶新增成功！');
        });
    }

    static edit(id) {
        const customer = DataStore.get(STORAGE_KEYS.CUSTOMERS).find(c => c.id === id);
        if (!customer) return;

        Modal.show('編輯客戶', `
            <form id="customerForm">
                <div class="form-group">
                    <label class="form-label">客戶名稱 *</label>
                    <input type="text" class="form-input" name="name" value="${Utils.escapeHtml(customer.name)}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">電話</label>
                    <input type="tel" class="form-input" name="phone" value="${Utils.escapeHtml(customer.phone)}">
                </div>
                <div class="form-group">
                    <label class="form-label">地址</label>
                    <input type="text" class="form-input" name="address" value="${Utils.escapeHtml(customer.address)}">
                </div>
                <button type="submit" class="btn btn-primary">更新</button>
            </form>
        `);

        document.getElementById('customerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            DataStore.update(STORAGE_KEYS.CUSTOMERS, id, {
                name: formData.get('name'),
                phone: formData.get('phone') || '',
                address: formData.get('address') || ''
            });
            Modal.hide();
            this.render();
            Utils.showNotification('客戶更新成功！');
        });
    }

    static delete(id) {
        if (confirm('確定要刪除此客戶嗎？')) {
            DataStore.delete(STORAGE_KEYS.CUSTOMERS, id);
            this.render();
            Utils.showNotification('客戶已刪除');
        }
    }
}

// ===== Inbound Module =====
class InboundModule {
    static render() {
        const products = DataStore.get(STORAGE_KEYS.PRODUCTS);
        const records = DataStore.get(STORAGE_KEYS.INBOUND);

        document.getElementById('inboundForm').innerHTML = `
            <h3>📥 商品入庫</h3>
            <form id="addInboundForm">
                <div class="form-group">
                    <label class="form-label">選擇商品 *</label>
                    <select class="form-select" name="productId" required>
                        <option value="">請選擇商品</option>
                        ${products.map(p => `<option value="${p.id}">${Utils.escapeHtml(p.name)} (${Utils.escapeHtml(p.code)})</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">入庫數量 *</label>
                    <input type="number" class="form-input" name="quantity" min="1" required>
                </div>
                <div class="form-group">
                    <label class="form-label">入庫單價 *</label>
                    <input type="number" class="form-input" name="price" step="0.01" min="0" required>
                </div>
                <div class="form-group">
                    <label class="form-label">供應商</label>
                    <input type="text" class="form-input" name="supplier">
                </div>
                <div class="form-group">
                    <label class="form-label">備註</label>
                    <textarea class="form-textarea" name="remarks"></textarea>
                </div>
                <button type="submit" class="btn btn-primary">確認入庫</button>
            </form>
        `;

        document.getElementById('inboundHistory').innerHTML = `
            <h3>📋 入庫歷史</h3>
            ${records.length === 0 ? '<div class="empty-state"><p>尚無入庫記錄</p></div>' : `
                <table class="table">
                    <thead>
                        <tr>
                            <th>日期</th>
                            <th>商品</th>
                            <th>數量</th>
                            <th>單價</th>
                            <th>總金額</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${[...records].reverse().map(r => `
                            <tr>
                                <td data-label="日期">${new Date(r.date).toLocaleString('zh-TW')}</td>
                                <td data-label="商品">${Utils.escapeHtml(r.productName || '未知商品')}</td>
                                <td data-label="數量">${r.quantity || 0}</td>
                                <td data-label="單價">$ ${(r.price || 0).toFixed(2)}</td>
                                <td data-label="總金額">$ ${(r.totalAmount || 0).toFixed(2)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `}
        `;

        this.attachEventListeners();
    }

    static attachEventListeners() {
        const form = document.getElementById('addInboundForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = new FormData(e.target);
                const products = DataStore.get(STORAGE_KEYS.PRODUCTS);
                const product = products.find(p => p.id === formData.get('productId'));

                if (product) {
                    const quantity = parseInt(formData.get('quantity'));
                    const price = parseFloat(formData.get('price'));

                    // Update stock
                    DataStore.update(STORAGE_KEYS.PRODUCTS, product.id, {
                        stock: product.stock + quantity,
                        price: price // Optional: update last purchase price
                    });

                    // Add record
                    DataStore.add(STORAGE_KEYS.INBOUND, {
                        id: Date.now().toString(),
                        productId: product.id,
                        productName: product.name,
                        quantity,
                        price,
                        totalAmount: quantity * price,
                        supplier: formData.get('supplier'),
                        remarks: formData.get('remarks'),
                        date: new Date().toISOString()
                    });

                    Utils.showNotification('入庫成功！');
                    this.render();
                    Dashboard.updateStats();
                }
            });
        }
    }
}

// ===== Outbound Module =====
class OutboundModule {
    static cart = [];
    static selectedCustomer = null;

    static render() {
        const products = DataStore.get(STORAGE_KEYS.PRODUCTS);
        const customers = DataStore.get(STORAGE_KEYS.CUSTOMERS);
        const records = DataStore.get(STORAGE_KEYS.OUTBOUND);

        // Render Form Area (Shopping Cart UI)
        document.getElementById('outboundForm').innerHTML = `
            <h3>📤 商品出庫 / 銷售</h3>
            
            <!-- Customer Selection -->
            <div class="form-group">
                <label class="form-label">選擇客戶 *</label>
                <select class="form-select" id="customerSelect">
                    <option value="">請選擇客戶</option>
                    ${customers.map(c => `<option value="${c.id}">${Utils.escapeHtml(c.name)}</option>`).join('')}
                </select>
                <div id="selectedCustomerInfo"></div>
            </div>

            <!-- Add to Cart Section -->
            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                <h4>加入購物車</h4>
                <form id="addToCartForm">
                    <div class="form-group">
                        <label class="form-label">選擇商品</label>
                        <select class="form-select" id="productSelect" required>
                            <option value="">請選擇商品</option>
                            ${products.map(p => `<option value="${p.id}" data-price="${p.price}" data-name="${Utils.escapeHtml(p.name)}">${Utils.escapeHtml(p.name)} (庫存: ${p.stock})</option>`).join('')}
                        </select>
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <div class="form-group" style="flex: 1;">
                            <label class="form-label">數量</label>
                            <input type="number" class="form-input" id="cartQuantity" value="1" min="1" required>
                        </div>
                        <div class="form-group" style="flex: 1;">
                            <label class="form-label">單價</label>
                            <input type="number" class="form-input" id="cartPrice" step="0.01" min="0" required>
                        </div>
                        <div class="form-group" style="flex: 1;">
                            <label class="form-label">小計</label>
                            <input type="number" class="form-input" id="cartSubtotal" readonly>
                        </div>
                    </div>
                    <button type="submit" class="btn btn-secondary" style="width: 100%;">加入購物車</button>
                </form>
            </div>

            <!-- Cart Items -->
            <div id="cartItems"></div>
            
            <!-- Cart Summary -->
            <div style="margin-top: 20px; text-align: right; font-size: 1.2em;">
                <strong>總計 (<span id="cartCount">0</span> 件): $ <span id="cartTotal">0.00</span></strong>
            </div>

            <!-- Actions -->
            <div style="margin-top: 20px; display: flex; gap: 10px;">
                <button class="btn btn-danger" id="clearCartBtn" disabled>清空購物車</button>
                <button class="btn btn-primary" id="checkoutBtn" style="flex: 1;" disabled>確認出貨 / 結帳</button>
            </div>
        `;

        // Render History
        document.getElementById('outboundHistory').innerHTML = `
            <h3>📋 出庫歷史</h3>
            ${records.length === 0 ? '<div class="empty-state"><p>尚無出庫記錄</p></div>' : `
                <table class="table">
                    <thead>
                        <tr>
                            <th>單號</th>
                            <th>日期</th>
                            <th>客戶</th>
                            <th>總金額</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${[...records].reverse().map(r => `
                            <tr>
                                <td data-label="單號">${r.orderNumber || (r.id ? r.id.slice(-8) : '-')}</td>
                                <td data-label="日期">${new Date(r.date).toLocaleString('zh-TW')}</td>
                                <td data-label="客戶">${Utils.escapeHtml(r.customerName || '未知客戶')}</td>
                                <td data-label="總金額">$ ${(r.totalAmount || 0).toFixed(2)}</td>
                                <td data-label="操作">
                                    <button class="btn btn-sm btn-secondary" onclick="OutboundModule.printDocuments('${r.id}')">🖨️ 列印</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `}
        `;

        this.renderCart();
        this.attachEventListeners();
    }

    static attachEventListeners() {
        // 客戶選擇
        const customerSelect = document.getElementById('customerSelect');
        if (customerSelect) {
            customerSelect.addEventListener('change', (e) => {
                const customerId = e.target.value;
                if (customerId) {
                    const customers = DataStore.get(STORAGE_KEYS.CUSTOMERS);
                    this.selectedCustomer = customers.find(c => c.id === customerId);
                    this.updateCustomerInfo();
                } else {
                    this.selectedCustomer = null;
                    document.getElementById('selectedCustomerInfo').innerHTML = '';
                }
                this.updateCheckoutButton();
            });
        }

        // 商品選擇
        const productSelect = document.getElementById('productSelect');
        if (productSelect) {
            productSelect.addEventListener('change', (e) => {
                const option = e.target.selectedOptions[0];
                if (option && option.dataset.price) {
                    document.getElementById('cartPrice').value = option.dataset.price;
                    document.getElementById('cartQuantity').value = 1;
                    this.updateCartSubtotal();
                }
            });
        }

        // 數量和價格變化
        const qtyInput = document.getElementById('cartQuantity');
        const priceInput = document.getElementById('cartPrice');
        if (qtyInput) qtyInput.addEventListener('input', () => this.updateCartSubtotal());
        if (priceInput) priceInput.addEventListener('input', () => this.updateCartSubtotal());

        // 添加到購物車
        const addToCartForm = document.getElementById('addToCartForm');
        if (addToCartForm) {
            addToCartForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addToCart();
            });
        }

        // 結帳
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => this.checkout());
        }

        // 清空購物車
        const clearCartBtn = document.getElementById('clearCartBtn');
        if (clearCartBtn) {
            clearCartBtn.addEventListener('click', () => {
                if (confirm('確定要清空購物車嗎？')) {
                    this.cart = [];
                    this.renderCart();
                }
            });
        }
    }

    static updateCustomerInfo() {
        if (this.selectedCustomer) {
            document.getElementById('selectedCustomerInfo').innerHTML = `
                <div style="margin-top: 10px; padding: 10px; background: #e8f5e9; border-radius: 4px; border-left: 3px solid #28a745;">
                    <strong>✓ 已選擇：</strong> ${Utils.escapeHtml(this.selectedCustomer.name)} <br>
                    <small>電話：${Utils.escapeHtml(this.selectedCustomer.phone || '無')} | 地址：${Utils.escapeHtml(this.selectedCustomer.address || '未設定')}</small>
                </div>
            `;
        }
    }

    static updateCartSubtotal() {
        const quantity = parseFloat(document.getElementById('cartQuantity').value) || 0;
        const price = parseFloat(document.getElementById('cartPrice').value) || 0;
        document.getElementById('cartSubtotal').value = (quantity * price).toFixed(2);
    }

    static addToCart() {
        const productSelect = document.getElementById('productSelect');
        const option = productSelect.selectedOptions[0];
        const productId = productSelect.value;
        const quantity = parseInt(document.getElementById('cartQuantity').value);
        const price = parseFloat(document.getElementById('cartPrice').value);
        const subtotal = parseFloat(document.getElementById('cartSubtotal').value);

        const products = DataStore.get(STORAGE_KEYS.PRODUCTS);
        const product = products.find(p => p.id === productId);

        if (!product) return;

        // 檢查庫存
        const currentCartQty = this.cart.find(item => item.productId === productId)?.quantity || 0;
        if (product.stock < quantity + currentCartQty) {
            alert(`庫存不足！目前庫存：${product.stock}，購物車已有：${currentCartQty}`);
            return;
        }

        // 檢查是否已在購物車
        const existingIndex = this.cart.findIndex(item => item.productId === productId && item.price === price);
        if (existingIndex !== -1) {
            this.cart[existingIndex].quantity += quantity;
            this.cart[existingIndex].subtotal = this.cart[existingIndex].quantity * price;
        } else {
            this.cart.push({
                productId,
                productName: option.dataset.name,
                quantity,
                price,
                subtotal,
                stock: product.stock
            });
        }

        // 重置表單
        document.getElementById('addToCartForm').reset();
        this.renderCart();
    }

    static renderCart() {
        const cartItemsEl = document.getElementById('cartItems');
        const cartCountEl = document.getElementById('cartCount');
        const cartTotalEl = document.getElementById('cartTotal');
        const checkoutBtn = document.getElementById('checkoutBtn');
        const clearCartBtn = document.getElementById('clearCartBtn');

        if (!cartItemsEl) return;

        if (this.cart.length === 0) {
            cartItemsEl.innerHTML = '<div class="empty-state"><p>購物車是空的</p></div>';
            if (cartCountEl) cartCountEl.textContent = '0';
            if (cartTotalEl) cartTotalEl.textContent = '0.00';
            if (checkoutBtn) checkoutBtn.disabled = true;
            if (clearCartBtn) clearCartBtn.disabled = true;
        } else {
            const total = this.cart.reduce((sum, item) => sum + item.subtotal, 0);

            cartItemsEl.innerHTML = `
                <table class="table">
                    <thead>
                        <tr>
                            <th>商品名稱</th>
                            <th>數量</th>
                            <th>單價</th>
                            <th>小計</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${this.cart.map((item, index) => `
                            <tr>
                                <td>${Utils.escapeHtml(item.productName)}</td>
                                <td>${item.quantity}</td>
                                <td>$ ${item.price.toFixed(2)}</td>
                                <td>$ ${item.subtotal.toFixed(2)}</td>
                                <td>
                                    <button class="btn btn-sm btn-danger" onclick="OutboundModule.removeFromCart(${index})">🗑️</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;

            if (cartCountEl) cartCountEl.textContent = this.cart.length;
            if (cartTotalEl) cartTotalEl.textContent = total.toFixed(2);
            if (clearCartBtn) clearCartBtn.disabled = false;
            this.updateCheckoutButton();
        }
    }

    static updateCheckoutButton() {
        const btn = document.getElementById('checkoutBtn');
        if (btn) {
            btn.disabled = !(this.selectedCustomer && this.cart.length > 0);
        }
    }

    static removeFromCart(index) {
        this.cart.splice(index, 1);
        this.renderCart();
    }

    static checkout() {
        if (!this.selectedCustomer || this.cart.length === 0) return;

        const products = DataStore.get(STORAGE_KEYS.PRODUCTS);
        const orderNumber = 'SO' + Date.now();
        const totalAmount = this.cart.reduce((sum, item) => sum + item.subtotal, 0);

        // 更新庫存
        this.cart.forEach(item => {
            const product = products.find(p => p.id === item.productId);
            if (product) {
                DataStore.update(STORAGE_KEYS.PRODUCTS, item.productId, {
                    stock: product.stock - item.quantity
                });
            }
        });

        // 新增出庫記錄
        const outboundRecord = {
            id: Date.now().toString(),
            orderNumber,
            customerId: this.selectedCustomer.id,
            customerName: this.selectedCustomer.name,
            customerPhone: this.selectedCustomer.phone,
            customerAddress: this.selectedCustomer.address || '',
            items: [...this.cart],
            totalAmount,
            date: new Date().toISOString()
        };

        DataStore.add(STORAGE_KEYS.OUTBOUND, outboundRecord);

        // 顯示成功並詢問是否列印
        Utils.showNotification('出貨成功！');

        // 自動列印單據
        if (confirm('出貨成功！是否要列印出貨單和寄件單？')) {
            this.printDocuments(outboundRecord.id);
        }

        // 清空購物車
        this.cart = [];
        this.selectedCustomer = null;
        document.getElementById('customerSelect').value = '';
        document.getElementById('selectedCustomerInfo').innerHTML = '';

        this.render();
        Dashboard.updateStats();
    }

    static printDocuments(recordId) {
        const records = DataStore.get(STORAGE_KEYS.OUTBOUND);
        const record = records.find(r => r.id === recordId);
        if (!record) return;

        const settings = DataStore.get(STORAGE_KEYS.SETTINGS)[0] || SettingsModule.getDefaultSettings();

        this.generateShippingDocument(record, settings);
    }

    static generateShippingDocument(record, settings) {
        const printWindow = window.open('', '_blank');
        const items = record.items || [{
            productName: record.productName,
            quantity: record.quantity,
            price: record.price,
            subtotal: record.totalAmount
        }];

        printWindow.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>出貨單 - ${record.orderNumber}</title><style>@media print{@page{margin:1cm}.no-print{display:none}.page-break{page-break-after:always}}body{font-family:'Microsoft JhengHei',Arial,sans-serif;margin:20px}.document{max-width:800px;margin:0 auto;padding:20px;border:2px solid #333}.header{text-align:center;border-bottom:2px solid #333;padding-bottom:10px;margin-bottom:20px}.header h1{margin:0;font-size:24px}.info-section{margin:15px 0}.info-row{display:flex;margin:5px 0}.info-label{font-weight:bold;width:100px}table{width:100%;border-collapse:collapse;margin:15px 0}th,td{border:1px solid #333;padding:8px;text-align:left}th{background:#f0f0f0}.total-row{font-weight:bold;font-size:18px}.footer{margin-top:30px;padding-top:10px;border-top:1px solid #333}.signature{display:flex;justify-content:space-around;margin-top:40px}.signature div{text-align:center}.print-btn{margin:20px auto;display:block;padding:10px 30px;font-size:16px;cursor:pointer}</style></head><body><div class="document"><div class="header"><h1>📦 出貨單 / 銷貨單</h1><p>DELIVERY NOTE</p></div><div class="info-section"><h3>賣方資訊：</h3><div class="info-row"><span class="info-label">公司名稱：</span>${settings.companyName}</div><div class="info-row"><span class="info-label">統一編號：</span>${settings.taxId || ''}</div><div class="info-row"><span class="info-label">電話：</span>${settings.phone || ''}</div><div class="info-row"><span class="info-label">地址：</span>${settings.address || ''}</div></div><div class="info-section"><h3>買方資訊：</h3><div class="info-row"><span class="info-label">客戶名稱：</span>${record.customerName}</div><div class="info-row"><span class="info-label">聯絡電話：</span>${record.customerPhone || ''}</div><div class="info-row"><span class="info-label">送貨地址：</span>${record.customerAddress || ''}</div></div><div class="info-section"><div class="info-row"><span class="info-label">單號：</span>${record.orderNumber || record.id.slice(-8)}</div><div class="info-row"><span class="info-label">日期：</span> ${new Date(record.date).toLocaleString('zh-TW')}</div></div><table><thead><tr><th style="width:50px">項次</th><th>品名</th><th style="width:80px">數量</th><th style="width:100px">單價</th><th style="width:120px">金額</th></tr></thead><tbody>${items.map((item, index) => `<tr><td style="text-align:center">${index + 1}</td><td>${item.productName}</td><td style="text-align:right">${item.quantity}</td><td style="text-align:right">$ ${item.price.toFixed(2)}</td><td style="text-align:right">$ ${item.subtotal.toFixed(2)}</td></tr>`).join('')}<tr class="total-row"><td colspan="4" style="text-align:right">總計：</td><td style="text-align:right">$ ${record.totalAmount.toFixed(2)}</td></tr></tbody></table><div class="signature"><div><p>出貨人：</p><div style="border-bottom:1px solid #000;width:150px;height:40px;margin:10px auto"></div></div><div><p>收貨人：</p><div style="border-bottom:1px solid #000;width:150px;height:40px;margin:10px auto"></div></div></div><div class="footer"><small>本單據一式兩聯，請收貨時確認無誤後簽收。</small></div></div><div class="page-break"></div><div class="document"><div class="header"><h1>📮 寄件單</h1><p>SHIPPING LABEL</p></div><div class="info-section"><h3>寄件人：</h3><div class="info-row"><span class="info-label">公司/姓名：</span>${settings.companyName}</div><div class="info-row"><span class="info-label">電話：</span>${settings.phone || ''}</div><div class="info-row"><span class="info-label">地址：</span>${settings.address || ''}</div></div><div class="info-section"><h3>收件人：</h3><div class="info-row"><span class="info-label">姓名/公司：</span>${record.customerName}</div><div class="info-row"><span class="info-label">電話：</span>${record.customerPhone || ''}</div><div class="info-row"><span class="info-label">地址：</span>${record.customerAddress || ''}</div></div><div class="info-section"><div class="info-row"><span class="info-label">託運單號：</span>${record.orderNumber || record.id.slice(-8)}</div><div class="info-row"><span class="info-label">日期：</span>${new Date(record.date).toLocaleDateString('zh-TW')}</div><div class="info-row"><span class="info-label">件數：</span>1 件 (${items.length} 品項)</div></div><div style="border:2px dashed #333;padding:20px;margin:20px 0;text-align:center"><div style="font-size:32px;font-weight:bold;font-family:monospace">${record.orderNumber || record.id.slice(-8)}</div><p>請掃描此單號</p></div><div class="footer"><div style="display:flex;justify-content:space-between;margin-top:20px"><div>□ 一般件　□ 快遞　□ 宅配　□ 掛號</div><div>□ 貨到付款　□ 已付款</div></div><p style="margin-top:20px"><small>請小心輕放　謝謝</small></p></div></div><button class="print-btn no-print" onclick="window.print()">🖨️ 列印</button></body></html>`);
    }
}

// ===== Reports Module =====
class ReportsModule {
    static render() {
        const inbound = DataStore.get(STORAGE_KEYS.INBOUND);
        const outbound = DataStore.get(STORAGE_KEYS.OUTBOUND);
        const products = DataStore.get(STORAGE_KEYS.PRODUCTS);

        const totalInbound = inbound.reduce((sum, r) => sum + (r.totalAmount || 0), 0);
        const totalOutbound = outbound.reduce((sum, r) => sum + (r.totalAmount || 0), 0);
        const totalStock = products.reduce((sum, p) => sum + ((p.price || 0) * (p.stock || 0)), 0);
        const profit = totalOutbound - totalInbound;

        const container = document.getElementById('reportsContent');
        if (!container) return;

        container.innerHTML = `
            <h3>📊 財務統計</h3>
            <div class="stats-container">
                <div class="stat-card">
                    <div class="stat-label">總進貨額</div>
                    <div class="stat-value">$ ${totalInbound.toFixed(2)}</div>
                    <div class="stat-sub">${inbound.length} 筆交易</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">總銷售額</div>
                    <div class="stat-value">$ ${totalOutbound.toFixed(2)}</div>
                    <div class="stat-sub">${outbound.length} 筆交易</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">毛利</div>
                    <div class="stat-value" style="color: ${profit >= 0 ? '#10b981' : '#ef4444'}">$ ${profit.toFixed(2)}</div>
                    <div class="stat-sub">${profit >= 0 ? '獲利' : '虧損'}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">當前庫存總值</div>
                    <div class="stat-value">$ ${totalStock.toFixed(2)}</div>
                    <div class="stat-sub">${products.length} 種商品</div>
                </div>
            </div>

            <h3 style="margin-top: 30px;">📥 入庫報表</h3>
            ${inbound.length === 0 ? '<div class="empty-state"><p>尚無入庫記錄</p></div>' : `
                <table class="table">
                    <thead>
                        <tr>
                            <th>日期</th>
                            <th>商品名稱</th>
                            <th>供應商</th>
                            <th>數量</th>
                            <th>單價</th>
                            <th>總金額</th>
                            <th>備註</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${[...inbound].reverse().map(r => `
                            <tr>
                                <td data-label="日期">${new Date(r.date).toLocaleString('zh-TW', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        })}</td>
                                <td data-label="商品名稱">${Utils.escapeHtml(r.productName || '未知商品')}</td>
                                <td data-label="供應商">${Utils.escapeHtml(r.supplier || '-')}</td>
                                <td data-label="數量">${r.quantity || 0}</td>
                                <td data-label="單價">$ ${(r.price || 0).toFixed(2)}</td>
                                <td data-label="總金額">$ ${(r.totalAmount || 0).toFixed(2)}</td>
                                <td data-label="備註">${Utils.escapeHtml(r.remarks || '-')}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                    <tfoot>
                        <tr style="font-weight: bold; background: #f9fafb;">
                            <td colspan="5" style="text-align: right;">總計：</td>
                            <td>$ ${totalInbound.toFixed(2)}</td>
                            <td></td>
                        </tr>
                    </tfoot>
                </table>
            `}

            <h3 style="margin-top: 30px;">📤 出庫報表</h3>
            ${outbound.length === 0 ? '<div class="empty-state"><p>尚無出庫記錄</p></div>' : `
                <table class="table">
                    <thead>
                        <tr>
                            <th>日期</th>
                            <th>商品名稱</th>
                            <th>客戶</th>
                            <th>數量</th>
                            <th>單價</th>
                            <th>總金額</th>
                            <th>備註</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${(() => {
                    const flattenedOutbound = [];
                    outbound.forEach(r => {
                        if (r.items && Array.isArray(r.items)) {
                            r.items.forEach(item => {
                                flattenedOutbound.push({
                                    date: r.date,
                                    productName: item.productName,
                                    customerName: r.customerName,
                                    quantity: item.quantity,
                                    price: item.price,
                                    totalAmount: item.subtotal || item.totalAmount,
                                    remarks: r.remarks
                                });
                            });
                        } else {
                            flattenedOutbound.push(r);
                        }
                    });

                    return flattenedOutbound.reverse().map(r => `
                                <tr>
                                    <td data-label="日期">${new Date(r.date).toLocaleString('zh-TW', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit'
                    })}</td>
                                    <td data-label="商品名稱">${Utils.escapeHtml(r.productName || '未知商品')}</td>
                                    <td data-label="客戶">${Utils.escapeHtml(r.customerName || '未知客戶')}</td>
                                    <td data-label="數量">${r.quantity || 0}</td>
                                    <td data-label="單價">$ ${(r.price || 0).toFixed(2)}</td>
                                    <td data-label="總金額">$ ${(r.totalAmount || 0).toFixed(2)}</td>
                                    <td data-label="備註">${Utils.escapeHtml(r.remarks || '-')}</td>
                                </tr>
                            `).join('');
                })()}
                    </tbody>
                    <tfoot>
                        <tr style="font-weight: bold; background: #f9fafb;">
                            <td colspan="5" style="text-align: right;">總計：</td>
                            <td>$ ${totalOutbound.toFixed(2)}</td>
                            <td></td>
                        </tr>
                    </tfoot>
                </table>
            `}
        `;
    }
}

// ===== Settings Module =====
class SettingsModule {
    static render() {
        const settings = DataStore.get(STORAGE_KEYS.SETTINGS)[0] || this.getDefaultSettings();
        const container = document.getElementById('settingsContent');
        if (!container) return;

        container.innerHTML = `
            <div class="form-container">
                <h3>📋 公司資訊設定</h3>
                <form id="companyInfoForm">
                    <div class="form-group">
                        <label class="form-label">公司名稱 *</label>
                        <input type="text" class="form-input" name="companyName" value="${Utils.escapeHtml(settings.companyName)}" required>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">統一編號</label>
                        <input type="text" class="form-input" name="taxId" value="${Utils.escapeHtml(settings.taxId)}" maxlength="8" pattern="[0-9]{8}">
                        <small style="color: #999;">請輸入8位數字</small>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">負責人</label>
                        <input type="text" class="form-input" name="owner" value="${Utils.escapeHtml(settings.owner)}">
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">聯絡電話</label>
                        <input type="tel" class="form-input" name="phone" value="${Utils.escapeHtml(settings.phone)}">
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">傳真</label>
                        <input type="tel" class="form-input" name="fax" value="${Utils.escapeHtml(settings.fax)}">
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Email</label>
                        <input type="email" class="form-input" name="email" value="${Utils.escapeHtml(settings.email)}">
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">公司地址</label>
                        <input type="text" class="form-input" name="address" value="${Utils.escapeHtml(settings.address)}">
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">網址</label>
                        <input type="url" class="form-input" name="website" value="${Utils.escapeHtml(settings.website)}" placeholder="https://">
                    </div>
                    
                    <button type="submit" class="btn btn-primary">💾 儲存公司資訊</button>
                </form>
            </div>

            <div class="form-container" style="margin-top: 20px;">
                <h3>⚙️ 系統設定</h3>
                <form id="systemSettingsForm">
                    <div class="form-group">
                        <label class="form-label">低庫存預警值</label>
                        <input type="number" class="form-input" name="lowStockAlert" value="${settings.lowStockAlert}" min="0">
                        <small style="color: #999;">當商品庫存低於此數量時顯示警告</small>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">貨幣符號</label>
                        <input type="text" class="form-input" name="currency" value="${Utils.escapeHtml(settings.currency)}" maxlength="5">
                    </div>
                    
                    <button type="submit" class="btn btn-primary">💾 儲存系統設定</button>
                </form>
            </div>

            <div class="form-container" style="margin-top: 20px;">
                <h3>💾 資料管理</h3>
                <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                    <button class="btn btn-primary" onclick="SettingsModule.exportData()">📤 匯出所有資料</button>
                    <button class="btn btn-danger" onclick="SettingsModule.clearAll()">🗑️ 清空所有資料</button>
                </div>
            </div>
        `;

        document.getElementById('companyInfoForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveCompanyInfo(new FormData(e.target));
        });

        document.getElementById('systemSettingsForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveSystemSettings(new FormData(e.target));
        });
    }

    static getDefaultSettings() {
        return {
            companyName: '我的公司',
            taxId: '',
            owner: '',
            phone: '',
            fax: '',
            email: '',
            address: '',
            website: '',
            lowStockAlert: 10,
            currency: '$'
        };
    }

    static saveCompanyInfo(formData) {
        const settings = DataStore.get(STORAGE_KEYS.SETTINGS)[0] || this.getDefaultSettings();

        const updatedSettings = {
            ...settings,
            companyName: formData.get('companyName'),
            taxId: formData.get('taxId') || '',
            owner: formData.get('owner') || '',
            phone: formData.get('phone') || '',
            fax: formData.get('fax') || '',
            email: formData.get('email') || '',
            address: formData.get('address') || '',
            website: formData.get('website') || ''
        };

        DataStore.set(STORAGE_KEYS.SETTINGS, [updatedSettings]);
        Utils.showNotification('公司資訊已儲存！');
        this.render();
    }

    static saveSystemSettings(formData) {
        const settings = DataStore.get(STORAGE_KEYS.SETTINGS)[0] || this.getDefaultSettings();

        const updatedSettings = {
            ...settings,
            lowStockAlert: parseInt(formData.get('lowStockAlert')) || 10,
            currency: formData.get('currency') || '$'
        };

        DataStore.set(STORAGE_KEYS.SETTINGS, [updatedSettings]);
        Utils.showNotification('系統設定已儲存！');
        this.render();
    }

    static exportData() {
        const data = {
            products: DataStore.get(STORAGE_KEYS.PRODUCTS),
            customers: DataStore.get(STORAGE_KEYS.CUSTOMERS),
            inbound: DataStore.get(STORAGE_KEYS.INBOUND),
            outbound: DataStore.get(STORAGE_KEYS.OUTBOUND),
            settings: DataStore.get(STORAGE_KEYS.SETTINGS)
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `inventory_data_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        Utils.showNotification('資料匯出成功！');
    }

    static clearAll() {
        if (confirm('確定要清空所有資料嗎？此操作無法復原！')) {
            Object.values(STORAGE_KEYS).forEach(key => {
                localStorage.removeItem(key);
            });
            Router.navigate('dashboard');
            Utils.showNotification('所有資料已清空');
        }
    }
}

// ===== Initialize App =====
document.addEventListener('DOMContentLoaded', () => {
    // Check authentication
    if (!Auth.check()) {
        Auth.showLoginPage();
        return;
    }

    // Add logout button to header
    const header = document.querySelector('.app-header');
    const logoutBtn = document.createElement('button');
    logoutBtn.className = 'btn btn-secondary';
    logoutBtn.textContent = '登出';
    logoutBtn.style.position = 'absolute';
    logoutBtn.style.right = '20px';
    logoutBtn.style.top = '50%';
    logoutBtn.style.transform = 'translateY(-50%)';
    logoutBtn.addEventListener('click', () => Auth.logout());
    header.appendChild(logoutBtn);

    // Navigation buttons
    document.querySelectorAll('[data-page]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const page = e.currentTarget.dataset.page;
            Router.navigate(page);
        });
    });

    // Back button
    document.getElementById('backBtn').addEventListener('click', () => {
        Router.navigate('dashboard');
    });

    // Modal close
    document.getElementById('modalClose').addEventListener('click', () => {
        Modal.hide();
    });

    // Add buttons
    document.getElementById('addCustomerBtn').addEventListener('click', () => {
        CustomersModule.showAddForm();
    });

    document.getElementById('addProductBtn').addEventListener('click', () => {
        ProductsModule.showAddForm();
    });

    // Initialize dashboard
    Dashboard.render();
});
