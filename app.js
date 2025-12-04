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
        return data ? JSON.parse(data) : [];
    }

    static set(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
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
        }
    }
}

// ===== Dashboard =====
class Dashboard {
    static render() {
        const products = DataStore.get(STORAGE_KEYS.PRODUCTS);
        const lowStock = products.filter(p => p.stock < 10);

        document.querySelector('.dashboard-stats').innerHTML = `
            <div class="stat-card">
                <div class="stat-label">商品總數</div>
                <div class="stat-value">${products.length}</div>
            </div>
            <div class="stat-card ${lowStock.length > 0 ? 'warning' : ''}">
                <div class="stat-label">低庫存商品</div>
                <div class="stat-value">${lowStock.length}</div>
            </div>
        `;

        document.querySelector('.dashboard-actions').innerHTML = `
            <button class="btn btn-primary" onclick="Router.navigate('products')">📦 商品管理</button>
            <button class="btn btn-primary" onclick="Router.navigate('customers')">👥 客戶管理</button>
            <button class="btn btn-primary" onclick="Router.navigate('inbound')">📥 商品入庫</button>
            <button class="btn btn-primary" onclick="Router.navigate('outbound')">📤 商品出庫</button>
            <button class="btn btn-secondary" onclick="Router.navigate('reports')">📊 報表查詢</button>
            <button class="btn btn-secondary" onclick="Router.navigate('settings')">⚙️ 系統設定</button>
        `;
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

        document.querySelector('#productsPage .data-table').innerHTML = `
            <h3>📦 商品列表</h3>
            ${products.length === 0 ? '<div class="empty-state"><p>尚未新增任何商品</p></div>' : `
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
                                <td data-label="商品編號">${Utils.escapeHtml(p.code)}</td>
                                <td data-label="商品名稱">${Utils.escapeHtml(p.name)}</td>
                                <td data-label="單價">$ ${p.price.toFixed(2)}</td>
                                <td data-label="庫存" class="${p.stock < 10 ? 'low-stock' : ''}">${p.stock}</td>
                                <td data-label="操作">
                                    <button class="btn btn-sm btn-secondary" onclick="ProductsModule.edit('${p.id}')">編輯</button>
                                    <button class="btn btn-sm btn-danger" onclick="ProductsModule.delete('${p.id}')">刪除</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `}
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

        document.querySelector('#customersPage .data-table').innerHTML = `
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
                                <td data-label="客戶名稱">${Utils.escapeHtml(c.name)}</td>
                                <td data-label="電話">${Utils.escapeHtml(c.phone || '')}</td>
                                <td data-label="地址">${Utils.escapeHtml(c.address || '')}</td>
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
                                <td data-label="商品">${Utils.escapeHtml(r.productName)}</td>
                                <td data-label="數量">${r.quantity}</td>
                                <td data-label="單價">$ ${r.price.toFixed(2)}</td>
                                <td data-label="總金額">$ ${r.totalAmount.toFixed(2)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `}
        `;

        document.getElementById('addInboundForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const productId = formData.get('productId');
            const quantity = parseInt(formData.get('quantity'));
            const price = parseFloat(formData.get('price'));

            const product = products.find(p => p.id === productId);
            if (!product) return;

            // Update stock
            DataStore.update(STORAGE_KEYS.PRODUCTS, productId, {
                stock: product.stock + quantity
            });

            // Add inbound record
            DataStore.add(STORAGE_KEYS.INBOUND, {
                id: Date.now().toString(),
                productId,
                productName: product.name,
                quantity,
                price,
                totalAmount: quantity * price,
                supplier: formData.get('supplier') || '',
                date: new Date().toISOString(),
                remarks: formData.get('remarks') || ''
            });

            Utils.showNotification('入庫成功！');
            this.render();
            Dashboard.updateStats();
        });
    }
}

// ===== Outbound Module with Shopping Cart =====
class OutboundModule {
    static cart = [];
    static selectedCustomer = null;

    static render() {
        const products = DataStore.get(STORAGE_KEYS.PRODUCTS);
        const customers = DataStore.get(STORAGE_KEYS.CUSTOMERS);
        const records = DataStore.get(STORAGE_KEYS.OUTBOUND);

        document.getElementById('outboundForm').innerHTML = `
            <h3>📤 建立出貨單</h3>
            <div class="form-group">
                <label class="form-label">選擇客戶 *</label>
                <select class="form-select" id="customerSelect" required>
                    <option value="">請選擇客戶...</option>
                    ${customers.map(c => `<option value="${c.id}">${Utils.escapeHtml(c.name)}</option>`).join('')}
                </select>
            </div>

            <div id="addProductSection" style="display: none; margin-top: 20px; padding: 15px; background: #f8f9fa; border-radius: 8px;">
                <h4 style="margin-top: 0;">添加商品</h4>
                <div class="form-group">
                    <label class="form-label">選擇商品</label>
                    <select class="form-select" id="productSelect">
                        <option value="">請選擇商品...</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">出貨數量</label>
                    <input type="number" class="form-input" id="itemQuantity" min="1" value="1">
                </div>
                <div class="form-group">
                    <label class="form-label">出貨單價</label>
                    <input type="number" class="form-input" id="itemPrice" step="0.01" min="0">
                </div>
                <button type="button" class="btn btn-secondary" onclick="OutboundModule.addToCart()">➕ 加入購物車</button>
            </div>

            <div id="cartSection" style="display: none; margin-top: 20px;">
                <h4>🛒 購物車</h4>
                <div id="cartItems"></div>
                <div style="text-align: right; font-size: 1.2em; font-weight: bold; margin-top: 10px;">
                    總計: <span id="cartTotal">$ 0.00</span>
                </div>
            </div>

            <div class="form-group" id="remarksSection" style="display: none; margin-top: 20px;">
                <label class="form-label">備註</label>
                <textarea class="form-textarea" id="outboundRemarks"></textarea>
            </div>

            <button type="button" class="btn btn-primary" id="submitOutbound" style="display: none; margin-top: 20px; width: 100%;" onclick="OutboundModule.submitOrder()">確認出貨</button>
        `;

        document.getElementById('outboundHistory').innerHTML = `
            <h3>📋 出貨歷史</h3>
            ${records.length === 0 ? '<div class="empty-state"><p>尚無出貨記錄</p></div>' : `
                <table class="table">
                    <thead>
                        <tr>
                            <th>日期</th>
                            <th>客戶</th>
                            <th>商品</th>
                            <th>數量</th>
                            <th>總金額</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${(() => {
                    const orderMap = {};
                    records.forEach(r => {
                        const orderId = r.orderId || r.id;
                        if (!orderMap[orderId]) {
                            orderMap[orderId] = {
                                orderId: orderId,
                                date: r.date,
                                customerName: r.customerName,
                                items: [],
                                totalAmount: 0
                            };
                        }
                        orderMap[orderId].items.push({
                            productName: r.productName,
                            quantity: r.quantity
                        });
                        orderMap[orderId].totalAmount += r.totalAmount;
                    });

                    const orders = Object.values(orderMap).reverse();
                    return orders.map(order => `
                                <tr>
                                    <td data-label="日期">${new Date(order.date).toLocaleString('zh-TW')}</td>
                                    <td data-label="客戶">${Utils.escapeHtml(order.customerName)}</td>
                                    <td data-label="商品">
                                        ${order.items.map(item => Utils.escapeHtml(item.productName)).join('<br>')}
                                    </td>
                                    <td data-label="數量">
                                        ${order.items.map(item => item.quantity).join('<br>')}
                                    </td>
                                    <td data-label="總金額">$ ${order.totalAmount.toFixed(2)}</td>
                                </tr>
                            `).join('');
                })()}
                    </tbody>
                </table>
            `}
        `;

        // Event listeners
        document.getElementById('customerSelect').addEventListener('change', (e) => {
            this.selectedCustomer = e.target.value;
            if (this.selectedCustomer) {
                document.getElementById('addProductSection').style.display = 'block';
                document.getElementById('remarksSection').style.display = 'block';
            } else {
                document.getElementById('addProductSection').style.display = 'none';
                document.getElementById('cartSection').style.display = 'none';
                document.getElementById('remarksSection').style.display = 'none';
                document.getElementById('submitOutbound').style.display = 'none';
                this.cart = [];
            }
        });

        document.getElementById('productSelect').addEventListener('change', (e) => {
            const option = e.target.selectedOptions[0];
            if (option && option.dataset.price) {
                document.getElementById('itemPrice').value = option.dataset.price;
            }
        });

        this.updateProductList();
    }

    static addToCart() {
        const productSelect = document.getElementById('productSelect');
        const selectedOption = productSelect.selectedOptions[0];

        if (!selectedOption || !selectedOption.value) {
            Utils.showNotification('請選擇商品', 'error');
            return;
        }

        const productId = selectedOption.value;
        const quantity = parseInt(document.getElementById('itemQuantity').value);
        const price = parseFloat(document.getElementById('itemPrice').value);

        if (!quantity || quantity <= 0 || !price || price < 0) {
            Utils.showNotification('請輸入有效的數量和價格', 'error');
            return;
        }

        const stock = parseInt(selectedOption.dataset.stock);
        const cartQuantity = this.cart
            .filter(item => item.productId === productId)
            .reduce((sum, item) => sum + item.quantity, 0);
        const availableStock = stock - cartQuantity;

        if (quantity > availableStock) {
            Utils.showNotification(`庫存不足！可用庫存: ${availableStock}`, 'error');
            return;
        }

        const item = {
            productId: productId,
            productName: selectedOption.dataset.name,
            quantity: quantity,
            price: price,
            totalAmount: quantity * price
        };

        this.cart.push(item);
        this.updateCart();
        this.updateProductList();

        productSelect.value = '';
        document.getElementById('itemQuantity').value = '1';
        document.getElementById('itemPrice').value = '';
    }

    static updateCart() {
        if (this.cart.length === 0) {
            document.getElementById('cartSection').style.display = 'none';
            document.getElementById('submitOutbound').style.display = 'none';
            return;
        }

        document.getElementById('cartSection').style.display = 'block';
        document.getElementById('submitOutbound').style.display = 'block';

        const cartItemsHtml = this.cart.map((item, index) => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; border-bottom: 1px solid #eee;">
                <div>
                    <strong>${Utils.escapeHtml(item.productName)}</strong><br>
                    <small>數量: ${item.quantity} × $ ${item.price.toFixed(2)} = $ ${item.totalAmount.toFixed(2)}</small>
                </div>
                <button type="button" class="btn btn-danger" onclick="OutboundModule.removeFromCart(${index})" style="padding: 5px 10px;">刪除</button>
            </div>
        `).join('');

        document.getElementById('cartItems').innerHTML = cartItemsHtml;

        const total = this.cart.reduce((sum, item) => sum + item.totalAmount, 0);
        document.getElementById('cartTotal').textContent = `$ ${total.toFixed(2)}`;
    }

    static removeFromCart(index) {
        this.cart.splice(index, 1);
        this.updateCart();
        this.updateProductList();
        Utils.showNotification('商品已移除');
    }

    static updateProductList() {
        const products = DataStore.get(STORAGE_KEYS.PRODUCTS);
        const productSelect = document.getElementById('productSelect');

        if (!productSelect) return;

        const cartQuantities = {};
        this.cart.forEach(item => {
            cartQuantities[item.productId] = (cartQuantities[item.productId] || 0) + item.quantity;
        });

        productSelect.innerHTML = `
            <option value="">請選擇商品...</option>
            ${products.map(p => {
            const inCart = cartQuantities[p.id] || 0;
            const available = p.stock - inCart;
            const stockDisplay = available > 0 ? `庫存: ${available}` : '無庫存';
            const disabled = available <= 0 ? 'disabled' : '';
            return `<option value="${p.id}" data-name="${Utils.escapeHtml(p.name)}" data-price="${p.price}" data-stock="${p.stock}" ${disabled}>${Utils.escapeHtml(p.name)} (${stockDisplay})</option>`;
        }).join('')}
        `;
    }

    static submitOrder() {
        if (!this.selectedCustomer) {
            Utils.showNotification('請選擇客戶', 'error');
            return;
        }

        if (this.cart.length === 0) {
            Utils.showNotification('請至少添加一個商品', 'error');
            return;
        }

        const customers = DataStore.get(STORAGE_KEYS.CUSTOMERS);
        const customer = customers.find(c => c.id === this.selectedCustomer);
        const remarks = document.getElementById('outboundRemarks').value;
        const orderId = Date.now().toString();

        for (const item of this.cart) {
            const products = DataStore.get(STORAGE_KEYS.PRODUCTS);
            const product = products.find(p => p.id === item.productId);

            if (!product) continue;

            if (product.stock < item.quantity) {
                Utils.showNotification(`${item.productName} 庫存不足`, 'error');
                return;
            }

            DataStore.update(STORAGE_KEYS.PRODUCTS, item.productId, {
                stock: product.stock - item.quantity
            });

            DataStore.add(STORAGE_KEYS.OUTBOUND, {
                id: orderId + '_' + item.productId,
                orderId: orderId,
                productId: item.productId,
                productName: item.productName,
                customerId: this.selectedCustomer,
                customerName: customer.name,
                quantity: item.quantity,
                price: item.price,
                totalAmount: item.totalAmount,
                date: new Date().toISOString(),
                remarks: remarks
            });
        }

        Utils.showNotification('出貨成功！');

        this.cart = [];
        this.selectedCustomer = null;
        this.render();
        Dashboard.updateStats();
    }
}

// ===== Reports Module =====
class ReportsModule {
    static render() {
        const inbound = DataStore.get(STORAGE_KEYS.INBOUND);
        const outbound = DataStore.get(STORAGE_KEYS.OUTBOUND);
        const products = DataStore.get(STORAGE_KEYS.PRODUCTS);

        const totalInbound = inbound.reduce((sum, r) => sum + r.totalAmount, 0);
        const totalOutbound = outbound.reduce((sum, r) => sum + r.totalAmount, 0);
        const totalStock = products.reduce((sum, p) => sum + (p.price * p.stock), 0);
        const profit = totalOutbound - totalInbound;

        document.querySelector('.reports-container').innerHTML = `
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
                                <td data-label="商品名稱">${Utils.escapeHtml(r.productName)}</td>
                                <td data-label="供應商">${Utils.escapeHtml(r.supplier || '-')}</td>
                                <td data-label="數量">${r.quantity}</td>
                                <td data-label="單價">$ ${r.price.toFixed(2)}</td>
                                <td data-label="總金額">$ ${r.totalAmount.toFixed(2)}</td>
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
                        ${[...outbound].reverse().map(r => `
                            <tr>
                                <td data-label="日期">${new Date(r.date).toLocaleString('zh-TW', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        })}</td>
                                <td data-label="商品名稱">${Utils.escapeHtml(r.productName)}</td>
                                <td data-label="客戶">${Utils.escapeHtml(r.customerName)}</td>
                                <td data-label="數量">${r.quantity}</td>
                                <td data-label="單價">$ ${r.price.toFixed(2)}</td>
                                <td data-label="總金額">$ ${r.totalAmount.toFixed(2)}</td>
                                <td data-label="備註">${Utils.escapeHtml(r.remarks || '-')}</td>
                            </tr>
                        `).join('')}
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

        document.querySelector('.settings-container').innerHTML = `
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
            Router.navigate(e.target.dataset.page);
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
