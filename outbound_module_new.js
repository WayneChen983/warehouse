// ===== 出庫模組 =====
class OutboundModule {
    static cart = [];
    static selectedCustomer = null;

    static render() {
        const products = DataStore.get(STORAGE_KEYS.PRODUCTS);
        const customers = DataStore.get(STORAGE_KEYS.CUSTOMERS);
        const records = DataStore.get(STORAGE_KEYS.OUTBOUND);

        document.getElementById('outboundForm').innerHTML = `
            <h3>🛒 建立出貨單</h3>
            
            <!-- 第一步：選擇客戶 -->
            <div class="form-container" style="background: var(--bg-secondary); padding: var(--spacing-md); border-radius: var(--border-radius); margin-bottom: var(--spacing-md);">
                <h4>📋 步驟 1：選擇客戶</h4>
                <div class="form-group">
                    <select class="form-select" id="customerSelect">
                        <option value="">請選擇客戶</option>
                        ${customers.map(c => `<option value="${c.id}">${c.name} - ${c.phone}</option>`).join('')}
                    </select>
                </div>
                <div id="selectedCustomerInfo"></div>
            </div>

            <!-- 第二步：添加商品 -->
            <div class="form-container" style="background: var(--bg-secondary); padding: var(--spacing-md); border-radius: var(--border-radius); margin-bottom: var(--spacing-md);">
                <h4>📦 步驟 2：添加商品</h4>
                <form id="addToCartForm">
                    <div class="form-group">
                        <label class="form-label">選擇商品</label>
                        <select class="form-select" id="productSelect" required>
                            <option value="">請選擇商品</option>
                            ${products.map(p => `<option value="${p.id}" data-price="${p.price}" data-stock="${p.stock}" data-name="${Utils.escapeHtml(p.name)}">${p.name} (庫存: ${p.stock}) - $${p.price}</option>`).join('')}
                        </select>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: var(--spacing-sm);">
                        <div class="form-group">
                            <label class="form-label">數量</label>
                            <input type="number" class="form-input" id="cartQuantity" min="1" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">單價</label>
                            <input type="number" class="form-input" id="cartPrice" step="0.01" min="0" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">小計</label>
                            <input type="number" class="form-input" id="cartSubtotal" step="0.01" readonly>
                        </div>
                    </div>
                    <button type="submit" class="btn btn-primary">➕ 加入購物車</button>
                </form>
            </div>

            <!-- 購物車 -->
            <div class="form-container" style="background: var(--bg-secondary); padding: var(--spacing-md); border-radius: var(--border-radius); margin-bottom: var(--spacing-md);">
                <h4>🛒 購物車 (<span id="cartCount">0</span> 項商品)</h4>
                <div id="cartItems"></div>
                <div style="margin-top: var(--spacing-md); padding-top: var(--spacing-md); border-top: 2px solid var(--primary-color);">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <h3>總金額：</h3>
                        <h2 style="color: var(--primary-color);">$ <span id="cartTotal">0</span></h2>
                    </div>
                    <div style="margin-top: var(--spacing-md); display: flex; gap: var(--spacing-sm);">
                        <button class="btn btn-primary" id="checkoutBtn" style="flex: 1;" disabled>
                            ✅ 確認出貨
                        </button>
                        <button class="btn btn-danger" id="clearCartBtn" disabled>
                            🗑️ 清空購物車
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('outboundHistory').innerHTML = `
            <h3>出庫歷史</h3>
            ${records.length === 0 ? '<div class="empty-state"><p>尚無出庫記錄</p></div>' : `
                <table class="table">
                    <thead>
                        <tr>
                            <th>日期</th>
                            <th>單號</th>
                            <th>客戶</th>
                            <th>商品數</th>
                            <th>總金額</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${[...records].reverse().map(r => `
                            <tr>
                                <td>${new Date(r.date).toLocaleString('zh-TW')}</td>
                                <td>${r.orderNumber || r.id.slice(-8)}</td>
                                <td>${Utils.escapeHtml(r.customerName)}</td>
                                <td>${r.items ? r.items.length : 1} 項</td>
                                <td>$ ${r.totalAmount.toFixed(2)}</td>
                                <td>
                                    <button class="btn btn-secondary" onclick="OutboundModule.printDocuments('${r.id}')">📄 列印單據</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `}
        `;

        this.attachEventListeners();
        this.renderCart();
    }

    static attachEventListeners() {
        // 客戶選擇
        document.getElementById('customerSelect').addEventListener('change', (e) => {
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

        // 商品選擇
        document.getElementById('productSelect').addEventListener('change', (e) => {
            const option = e.target.selectedOptions[0];
            if (option && option.dataset.price) {
                document.getElementById('cartPrice').value = option.dataset.price;
                document.getElementById('cartQuantity').value = 1;
                this.updateCartSubtotal();
            }
        });

        // 數量和價格變化
        document.getElementById('cartQuantity').addEventListener('input', () => this.updateCartSubtotal());
        document.getElementById('cartPrice').addEventListener('input', () => this.updateCartSubtotal());

        // 添加到購物車
        document.getElementById('addToCartForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addToCart();
        });

        // 結帳
        document.getElementById('checkoutBtn').addEventListener('click', () => this.checkout());

        // 清空購物車
        document.getElementById('clearCartBtn').addEventListener('click', () => {
            if (confirm('確定要清空購物車嗎？')) {
                this.cart = [];
                this.renderCart();
            }
        });
    }

    static updateCustomerInfo() {
        if (this.selectedCustomer) {
            document.getElementById('selectedCustomerInfo').innerHTML = `
                <div style="margin-top: var(--spacing-sm); padding: var(--spacing-sm); background: var(--bg-primary); border-radius: var(--border-radius); border-left: 3px solid var(--success-color);">
                    <strong>✓ 已選擇：</strong> ${this.selectedCustomer.name}<br>
                    <small>電話：${this.selectedCustomer.phone} | 地址：${this.selectedCustomer.address || '未設定'}</small>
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

        if (this.cart.length === 0) {
            cartItemsEl.innerHTML = '<div class="empty-state"><p>購物車是空的</p></div>';
            cartCountEl.textContent = '0';
            cartTotalEl.textContent = '0.00';
            document.getElementById('checkoutBtn').disabled = true;
            document.getElementById('clearCartBtn').disabled = true;
        } else {
            const total = this.cart.reduce((sum, item) => sum + item.subtotal, 0);

            cartItemsEl.innerHTML = `
                < table class="table" >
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
                                    <button class="btn btn-danger" onclick="OutboundModule.removeFromCart(${index})">🗑️</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table >
            `;

            cartCountEl.textContent = this.cart.length;
            cartTotalEl.textContent = total.toFixed(2);
            document.getElementById('clearCartBtn').disabled = false;
            this.updateCheckoutButton();
        }
    }

    static updateCheckoutButton() {
        const btn = document.getElementById('checkoutBtn');
        btn.disabled = !(this.selectedCustomer && this.cart.length > 0);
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

        printWindow.document.write(`< !DOCTYPE html > <html><head><meta charset="utf-8"><title>出貨單 - ${record.orderNumber}</title><style>@media print{@page{margin:1cm}.no-print{display:none}.page-break{page -break-after:always}}body{font - family:'Microsoft JhengHei',Arial,sans-serif;margin:20px}.document{max - width:800px;margin:0 auto;padding:20px;border:2px solid #333}.header{text - align:center;border-bottom:2px solid #333;padding-bottom:10px;margin-bottom:20px}.header h1{margin:0;font-size:24px}.info-section{margin:15px 0}.info-row{display:flex;margin:5px 0}.info-label{font - weight:bold;width:100px}table{width:100%;border-collapse:collapse;margin:15px 0}th,td{border:1px solid #333;padding:8px;text-align:left}th{background:#f0f0f0}.total-row{font - weight:bold;font-size:18px}.footer{margin - top:30px;padding-top:10px;border-top:1px solid #333}.signature{display:flex;justify-content:space-around;margin-top:40px}.signature div{text - align:center}.print-btn{margin:20px auto;display:block;padding:10px 30px;font-size:16px;cursor:pointer}</style></head><body><div class="document"><div class="header"><h1>📦 出貨單 / 銷貨單</h1><p>DELIVERY NOTE</p></div><div class="info-section"><h3>賣方資訊：</h3><div class="info-row"><span class="info-label">公司名稱：</span>${settings.companyName}</div><div class="info-row"><span class="info-label">統一編號：</span>${settings.taxId || ''}</div><div class="info-row"><span class="info-label">電話：</span>${settings.phone || ''}</div><div class="info-row"><span class="info-label">地址：</span>${settings.address || ''}</div></div><div class="info-section"><h3>買方資訊：</h3><div class="info-row"><span class="info-label">客戶名稱：</span>${record.customerName}</div><div class="info-row"><span class="info-label">聯絡電話：</span>${record.customerPhone || ''}</div><div class="info-row"><span class="info-label">送貨地址：</span>${record.customerAddress || ''}</div></div><div class="info-section"><div class="info-row"><span class="info-label">單號：</span>${record.orderNumber || record.id.slice(-8)}</div><div class="info-row"><span class="info-label">日期：</span> ${new Date(record.date).toLocaleString('zh-TW')}</div></div><table><thead><tr><th style="width:50px">項次</th><th>品名</th><th style="width:80px">數量</th><th style="width:100px">單價</th><th style="width:120px">金額</th></tr></thead><tbody>${items.map((item, index) => `<tr><td style="text-align:center">${index + 1}</td><td>${item.productName}</td><td style="text-align:right">${item.quantity}</td><td style="text-align:right">$ ${item.price.toFixed(2)}</td><td style="text-align:right">$ ${item.subtotal.toFixed(2)}</td></tr>`).join('')}<tr class="total-row"><td colspan="4" style="text-align:right">總計：</td><td style="text-align:right">$ ${record.totalAmount.toFixed(2)}</td></tr></tbody></table><div class="signature"><div><p>出貨人：</p><div style="border-bottom:1px solid #000;width:150px;height:40px;margin:10px auto"></div></div><div><p>收貨人：</p><div style="border-bottom:1px solid #000;width:150px;height:40px;margin:10px auto"></div></div></div><div class="footer"><small>本單據一式兩聯，請收貨時確認無誤後簽收。</small></div></div><div class="page-break"></div><div class="document"><div class="header"><h1>📮 寄件單</h1><p>SHIPPING LABEL</p></div><div class="info-section"><h3>寄件人：</h3><div class="info-row"><span class="info-label">公司/姓名：</span>${settings.companyName}</div><div class="info-row"><span class="info-label">電話：</span>${settings.phone || ''}</div><div class="info-row"><span class="info-label">地址：</span>${settings.address || ''}</div></div><div class="info-section"><h3>收件人：</h3><div class="info-row"><span class="info-label">姓名/公司：</span>${record.customerName}</div><div class="info-row"><span class="info-label">電話：</span>${record.customerPhone || ''}</div><div class="info-row"><span class="info-label">地址：</span>${record.customerAddress || ''}</div></div><div class="info-section"><div class="info-row"><span class="info-label">託運單號：</span>${record.orderNumber || record.id.slice(-8)}</div><div class="info-row"><span class="info-label">日期：</span>${new Date(record.date).toLocaleDateString('zh-TW')}</div><div class="info-row"><span class="info-label">件數：</span>1 件 (${items.length} 品項)</div></div><div style="border:2px dashed #333;padding:20px;margin:20px 0;text-align:center"><div style="font-size:32px;font-weight:bold;font-family:monospace">${record.orderNumber || record.id.slice(-8)}</div><p>請掃描此單號</p></div><div class="footer"><div style="display:flex;justify-content:space-between;margin-top:20px"><div>□ 一般件　□ 快遞　□ 宅配　□ 掛號</div><div>□ 貨到付款　□ 已付款</div></div><p style="margin-top:20px"><small>請小心輕放　謝謝</small></p></div></div><button class="print-btn no-print" onclick="window.print()">🖨️ 列印</button></body></html>`);

        printWindow.document.close();
    }
}
