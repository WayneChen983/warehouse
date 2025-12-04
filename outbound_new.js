// ===== Outbound Module with Shopping Cart =====
class OutboundModule {
    static cart = [];
    static selectedCustomer = null;

    static render() {
        const products = DataStore.get(STORAGE_KEYS.PRODUCTS);
        const customers = DataStore.get(STORAGE_KEYS.CUSTOMERS);
        const records = DataStore.get(STORAGE_KEYS.OUTBOUND);

        document.querySelector('#outboundPage .form-container').innerHTML = `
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

        document.querySelector('#outboundPage .data-table').innerHTML = `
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
