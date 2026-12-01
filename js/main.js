document.addEventListener('DOMContentLoaded', async () => {
  CartManager.updateBadge();
  const data = await StoreAPI.fetchStoreData();
  window.ALL_PRODUCTS = data.products || STORE_CONFIG.fallbackProducts;
  WhimsyBot.init(window.ALL_PRODUCTS);

  // Render Featured Products (index.html)
  const featuredEl = document.getElementById('featured-products');
  if (featuredEl) {
    renderProductCards(window.ALL_PRODUCTS.slice(0, 4), featuredEl);
  }

  // Render Full Catalog + Filters (products.html)
  const catalogEl = document.getElementById('catalog-products');
  if (catalogEl) {
    renderProductCards(window.ALL_PRODUCTS, catalogEl);
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const cat = btn.dataset.category;
        const filtered = cat === 'All'
          ? window.ALL_PRODUCTS
          : window.ALL_PRODUCTS.filter(p => p.category === cat);
        renderProductCards(filtered, catalogEl);
      };
    });
  }

  // Render Reviews
  const reviewEl = document.getElementById('reviews-container');
  if (reviewEl && data.reviews) {
    reviewEl.innerHTML = data.reviews.map(r => `
      <div class="review-card">
        <div style="color:#f59e0b;font-size:1.1rem;">${'★'.repeat(r.rating || 5)}</div>
        <p style="margin:0.5rem 0;">"${r.comment}"</p>
        <strong>— ${r.name}</strong> <small style="color:#7b7185;">(${r.item})</small>
      </div>
    `).join('');
  }

  // Review Submission Form
  const reviewForm = document.getElementById('review-form');
  if (reviewForm) {
    reviewForm.onsubmit = async (e) => {
      e.preventDefault();
      const payload = {
        action: 'add_review',
        name: document.getElementById('rev-name').value,
        item: document.getElementById('rev-item').value,
        rating: document.getElementById('rev-rating').value,
        comment: document.getElementById('rev-comment').value
      };
      const res = await StoreAPI.postData(payload);
      if (res.status === 'ok') {
        alert('Thank you! Your review is now saved to our studio journal!');
        location.reload();
      }
    };
  }

  // Contact Form
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.onsubmit = async (e) => {
      e.preventDefault();
      const res = await StoreAPI.postData({
        action: 'contact_message',
        name: document.getElementById('c-name').value,
        email: document.getElementById('c-email').value,
        subject: document.getElementById('c-subject').value,
        message: document.getElementById('c-message').value
      });
      if (res.status === 'ok') {
        alert('Message sent! We will reply within 24 hours.');
        contactForm.reset();
      }
    };
  }

  // Cart Modal Controls
  const modal = document.getElementById('cart-modal');
  document.querySelectorAll('.open-cart-btn').forEach(btn => {
    btn.onclick = () => {
      CartManager.renderModal();
      modal.classList.add('open');
    };
  });
  const closeCart = document.getElementById('close-cart-btn');
  if (closeCart) closeCart.onclick = () => modal.classList.remove('open');

  // GCash Checkout Submission
  const checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    checkoutForm.onsubmit = async (e) => {
      e.preventDefault();
      const cart = CartManager.getCart();
      if (cart.length === 0) return alert('Your basket is empty!');

      const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
      const total = subtotal + STORE_CONFIG.shippingFee;

      const orderPayload = {
        action: 'create_order',
        customerName: document.getElementById('cust-name').value,
        email: document.getElementById('cust-email').value,
        phone: document.getElementById('cust-phone').value,
        address: document.getElementById('cust-address').value,
        gcashRef: document.getElementById('gcash-ref').value.trim(),
        items: cart,
        total: total
      };

      // Check if PayMongo GCash Gateway is active on Vercel
      const gwRes = await fetch(STORE_CONFIG.gcashEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: total,
          orderId: 'WHM-' + Date.now(),
          customerName: orderPayload.customerName,
          email: orderPayload.email,
          origin: window.location.origin
        })
      }).then(r => r.json()).catch(() => ({ mode: 'MANUAL_QR' }));

      const saved = await StoreAPI.postData(orderPayload);
      if (saved.status === 'ok') {
        CartManager.clear();
        if (gwRes.mode === 'GATEWAY' && gwRes.checkoutUrl) {
          window.location.href = gwRes.checkoutUrl;
        } else {
          alert(`Order ${saved.order.orderId} confirmed! We are verifying your GCash reference (${orderPayload.gcashRef}).`);
          modal.classList.remove('open');
        }
      }
    };
  }
});

function renderProductCards(products, container) {
  container.innerHTML = products.map(p => `
    <article class="card">
      <div>
        <img src="${p.image}" alt="${p.name}" loading="lazy" />
        <span class="card-cat">${p.category} • ${p.stock} left</span>
        <h3>${p.name}</h3>
        <p>${p.description}</p>
      </div>
      <div class="card-footer">
        <span class="price">₱${p.price}</span>
        <button class="btn btn-secondary" onclick='CartManager.add(${JSON.stringify(p).replace(/'/g, "&apos;")})'>+ Basket</button>
      </div>
    </article>
  `).join('');
}
