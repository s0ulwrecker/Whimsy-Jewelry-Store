window.CartManager = {
  key: 'whimsy_cart_v1',

  getCart() {
    return JSON.parse(localStorage.getItem(this.key) || '[]');
  },

  saveCart(cart) {
    localStorage.setItem(this.key, JSON.stringify(cart));
    this.updateBadge();
  },

  add(product) {
    const cart = this.getCart();
    const existing = cart.find(i => i.id === product.id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
    }
    this.saveCart(cart);
    alert(`Added "${product.name}" to your pastel basket!`);
  },

  remove(id) {
    const cart = this.getCart().filter(i => i.id !== id);
    this.saveCart(cart);
    this.renderModal();
  },

  clear() {
    localStorage.removeItem(this.key);
    this.updateBadge();
  },

  updateBadge() {
    const count = this.getCart().reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll('.cart-count').forEach(el => el.textContent = count);
  },

  renderModal() {
    const listEl = document.getElementById('cart-items-list');
    const totalEl = document.getElementById('cart-total-amount');
    if (!listEl) return;

    const cart = this.getCart();
    if (cart.length === 0) {
      listEl.innerHTML = '<p style="text-align:center;color:#7b7185;">Your whimsy basket is empty!</p>';
      totalEl.textContent = '₱0';
      return;
    }

    let subtotal = 0;
    listEl.innerHTML = cart.map(item => {
      subtotal += item.price * item.qty;
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:0.5rem 0;border-bottom:1px dashed #d8c8f0;">
          <div>
            <strong>${item.name}</strong><br>
            <small>₱${item.price} × ${item.qty}</small>
          </div>
          <button onclick="CartManager.remove('${item.id}')" style="background:#f8c8dc;border:none;border-radius:10px;padding:0.25rem 0.6rem;cursor:pointer;">Remove</button>
        </div>
      `;
    }).join('');

    const grandTotal = subtotal + STORE_CONFIG.shippingFee;
    totalEl.textContent = `₱${grandTotal} (incl. ₱${STORE_CONFIG.shippingFee} shipping)`;
  }
};
