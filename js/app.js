// GharTak Grocery Platform - Shared State, Cart, Search & Navigation Runtime
(function () {
  const KEYS = {
    CART: 'ghartak_cart_v1',
    WISHLIST: 'ghartak_wishlist_v1',
    LOCATION: 'ghartak_location_v1',
    ORDERS: 'ghartak_orders_v1',
    COUPON: 'ghartak_coupon_v1',
    TIP: 'ghartak_tip_v1',
    LANG: 'ghartak_lang_v1'
  };

  const DEFAULT_CART = [
    { id: 'aashirvaad-atta-5kg', qty: 1, variantLabel: '5 kg', pack: '5 kg', price: 280, mrp: 310 },
    { id: 'amul-taaza-milk-500ml', qty: 2, variantLabel: '500 ml', pack: '500 ml', price: 30, mrp: 32 },
    { id: 'tata-salt-1kg', qty: 1, variantLabel: '1 kg', pack: '1 kg', price: 25, mrp: 28 }
  ];

  const DEFAULT_WISHLIST = ['aashirvaad-atta-5kg', 'shimla-apples-1kg'];

  const DEFAULT_LOCATION = {
    area: 'Vaishali Nagar, Jaipur',
    pincode: '302021',
    hub: 'Nirman Nagar Fulfillment Hub',
    eta: '15–25 mins'
  };

  const DEFAULT_ORDERS = [
    {
      id: 'GT-2026-4812',
      createdAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
      status: 'Out for Delivery',
      rider: 'Deepak Yadav',
      riderPhone: '+91 98290 11223',
      etaMins: 11,
      paymentMethod: 'UPI (GPay)',
      address: 'Vaishali Nagar, Jaipur (302021)',
      total: 463,
      items: [
        { title: 'Aashirvaad Shudh Chakki Atta (5 kg)', qty: 1, price: 280 },
        { title: 'Fortune Sunlite Sunflower Oil (1 L)', qty: 1, price: 145 },
        { title: 'Farm Fresh Red Tomatoes (1 kg)', qty: 1, price: 38 }
      ]
    }
  ];

  const COUPONS = {
    FIRSTFREE: { code: 'FIRSTFREE', discount: 15, minOrder: 0, label: "'FIRSTFREE' applied (-₹15)" },
    GHAR50: { code: 'GHAR50', discount: 50, minOrder: 249, label: "'GHAR50' applied (-₹50)" },
    GHARTAK50: { code: 'GHARTAK50', discount: 50, minOrder: 249, label: "'GHARTAK50' applied (-₹50)" },
    GHAR100: { code: 'GHAR100', discount: 100, minOrder: 999, label: "'GHAR100' applied (-₹100)" }
  };

  const SERVICEABLE_ZONES = [
    { area: 'Vaishali Nagar, Jaipur', pincode: '302021', hub: 'Nirman Nagar Hub', eta: '15–25 mins' },
    { area: 'Malviya Nagar, Jaipur', pincode: '302017', hub: 'Gaurav Tower Hub', eta: '15–20 mins' },
    { area: 'C-Scheme, Jaipur', pincode: '302001', hub: 'MI Road Hub', eta: '15–25 mins' },
    { area: 'Mansarovar, Jaipur', pincode: '302020', hub: 'New Sanganer Hub', eta: '18–28 mins' },
    { area: 'Sector 62, Noida NCR', pincode: '201309', hub: 'Noida Electronic Hub', eta: '15–25 mins' },
    { area: 'DLF Phase 3, Gurugram', pincode: '122002', hub: 'CyberHub Dark Store', eta: '15–20 mins' }
  ];

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return JSON.parse(JSON.stringify(fallback));
      return JSON.parse(raw);
    } catch {
      return JSON.parse(JSON.stringify(fallback));
    }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // ignore storage quota errors
    }
  }

  // Ensure initial seeds exist so subsequent edits persist properly
  if (localStorage.getItem(KEYS.CART) === null) writeJson(KEYS.CART, DEFAULT_CART);
  if (localStorage.getItem(KEYS.WISHLIST) === null) writeJson(KEYS.WISHLIST, DEFAULT_WISHLIST);
  if (localStorage.getItem(KEYS.LOCATION) === null) writeJson(KEYS.LOCATION, DEFAULT_LOCATION);
  if (localStorage.getItem(KEYS.ORDERS) === null) writeJson(KEYS.ORDERS, DEFAULT_ORDERS);
  if (localStorage.getItem(KEYS.COUPON) === null) localStorage.setItem(KEYS.COUPON, 'FIRSTFREE');
  if (localStorage.getItem(KEYS.TIP) === null) localStorage.setItem(KEYS.TIP, '20');

  const listeners = new Set();

  function notify() {
    listeners.forEach(fn => {
      try { fn(); } catch (e) { console.error(e); }
    });
    updateGlobalChrome();
  }

  const Store = {
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    getCart() {
      return readJson(KEYS.CART, DEFAULT_CART);
    },

    saveCart(cart) {
      writeJson(KEYS.CART, cart);
      notify();
    },

    addItem(id, qty = 1, override = null) {
      const prod = (window.GHARTAK_PRODUCT_MAP || {})[id];
      if (!prod && !override) return;
      const cart = Store.getCart();
      const variantLabel = override?.variantLabel || prod.pack;
      const price = override?.price ?? prod.price;
      const mrp = override?.mrp ?? prod.mrp;
      const pack = override?.pack || prod.pack;

      const idx = cart.findIndex(item => item.id === id && (item.variantLabel || '') === (variantLabel || ''));
      if (idx >= 0) {
        cart[idx].qty += qty;
      } else {
        cart.push({ id, qty, variantLabel, pack, price, mrp });
      }
      Store.saveCart(cart);
    },

    setQty(id, qty, variantLabel = null) {
      let cart = Store.getCart();
      const idx = variantLabel
        ? cart.findIndex(item => item.id === id && item.variantLabel === variantLabel)
        : cart.findIndex(item => item.id === id);

      if (idx === -1 && qty > 0) {
        Store.addItem(id, qty);
        return;
      }
      if (idx >= 0) {
        if (qty <= 0) {
          cart.splice(idx, 1);
        } else {
          cart[idx].qty = qty;
        }
        Store.saveCart(cart);
      }
    },

    increment(id, variantLabel = null) {
      const cart = Store.getCart();
      const item = variantLabel
        ? cart.find(i => i.id === id && i.variantLabel === variantLabel)
        : cart.find(i => i.id === id);
      if (item) {
        item.qty += 1;
        Store.saveCart(cart);
      } else {
        Store.addItem(id, 1);
      }
    },

    decrement(id, variantLabel = null) {
      const cart = Store.getCart();
      const idx = variantLabel
        ? cart.findIndex(i => i.id === id && i.variantLabel === variantLabel)
        : cart.findIndex(i => i.id === id);
      if (idx >= 0) {
        cart[idx].qty -= 1;
        if (cart[idx].qty <= 0) cart.splice(idx, 1);
        Store.saveCart(cart);
      }
    },

    getItemQty(id) {
      return Store.getCart()
        .filter(i => i.id === id)
        .reduce((sum, i) => sum + i.qty, 0);
    },

    clearCart() {
      Store.saveCart([]);
    },

    getCouponCode() {
      return localStorage.getItem(KEYS.COUPON) || '';
    },

    applyCoupon(code) {
      const clean = (code || '').trim().toUpperCase();
      if (!clean) return { ok: false, message: 'Enter a coupon code.' };
      const def = COUPONS[clean];
      if (!def) return { ok: false, message: `Invalid code "${clean}". Try FIRSTFREE, GHAR50, or GHAR100.` };
      const subtotal = Store.getCart().reduce((s, i) => s + i.price * i.qty, 0);
      if (subtotal < def.minOrder) {
        return { ok: false, message: `Add ₹${def.minOrder - subtotal} more to use ${clean}.` };
      }
      localStorage.setItem(KEYS.COUPON, clean);
      notify();
      return { ok: true, message: def.label, coupon: def };
    },

    removeCoupon() {
      localStorage.setItem(KEYS.COUPON, '');
      notify();
    },

    getTip() {
      const val = Number(localStorage.getItem(KEYS.TIP));
      return Number.isFinite(val) ? val : 20;
    },

    setTip(amount) {
      localStorage.setItem(KEYS.TIP, String(Math.max(0, Number(amount) || 0)));
      notify();
    },

    getCartSummary() {
      const cart = Store.getCart();
      const map = window.GHARTAK_PRODUCT_MAP || {};
      const lineItems = cart.map(entry => {
        const prod = map[entry.id] || {};
        const price = entry.price ?? prod.price ?? 0;
        const mrp = entry.mrp ?? prod.mrp ?? price;
        return {
          ...entry,
          brand: prod.brand || 'GharTak',
          title: prod.shortTitle || prod.title || entry.id,
          fullTitle: prod.title || entry.id,
          img: prod.img || '',
          pack: entry.pack || prod.pack || '',
          price,
          mrp,
          lineTotal: price * entry.qty,
          lineMrp: mrp * entry.qty
        };
      });

      const subtotal = lineItems.reduce((s, i) => s + i.lineTotal, 0);
      const mrpTotal = lineItems.reduce((s, i) => s + i.lineMrp, 0);
      const productDiscount = Math.max(0, mrpTotal - subtotal);
      const totalUnits = lineItems.reduce((s, i) => s + i.qty, 0);
      const itemCount = lineItems.length;

      const freeThreshold = 350;
      const deliveryFee = subtotal === 0 ? 0 : subtotal >= freeThreshold ? 0 : 30;
      const handlingFee = subtotal === 0 ? 0 : 5;
      const tip = subtotal === 0 ? 0 : Store.getTip();

      const couponCode = Store.getCouponCode();
      const couponDef = COUPONS[couponCode];
      const couponDiscount =
        couponDef && subtotal >= couponDef.minOrder && subtotal > 0 ? couponDef.discount : 0;

      const grandTotal = Math.max(0, subtotal + deliveryFee + handlingFee + tip - couponDiscount);
      const totalSavings = productDiscount + couponDiscount + (subtotal >= freeThreshold && subtotal > 0 ? 30 : 0);

      return {
        lineItems,
        itemCount,
        totalUnits,
        subtotal,
        mrpTotal,
        productDiscount,
        freeThreshold,
        deliveryFee,
        handlingFee,
        tip,
        couponCode: couponDiscount > 0 ? couponCode : '',
        couponLabel: couponDef?.label || '',
        couponDiscount,
        grandTotal,
        totalSavings
      };
    },

    getWishlist() {
      return readJson(KEYS.WISHLIST, DEFAULT_WISHLIST);
    },

    isWishlisted(id) {
      return Store.getWishlist().includes(id);
    },

    toggleWishlist(id) {
      const list = Store.getWishlist();
      const idx = list.indexOf(id);
      let added = false;
      if (idx >= 0) {
        list.splice(idx, 1);
      } else {
        list.push(id);
        added = true;
      }
      writeJson(KEYS.WISHLIST, list);
      notify();
      return added;
    },

    getLocation() {
      return readJson(KEYS.LOCATION, DEFAULT_LOCATION);
    },

    setLocation(loc) {
      writeJson(KEYS.LOCATION, loc);
      notify();
    },

    getOrders() {
      return readJson(KEYS.ORDERS, DEFAULT_ORDERS);
    },

    placeOrder(paymentMethod) {
      const summary = Store.getCartSummary();
      const loc = Store.getLocation();
      const order = {
        id: 'GT-2026-' + Math.floor(1000 + Math.random() * 9000),
        createdAt: new Date().toISOString(),
        status: 'Packing at Hub',
        rider: 'Deepak Yadav',
        riderPhone: '+91 98290 11223',
        etaMins: 16,
        paymentMethod,
        address: `${loc.area} (${loc.pincode})`,
        total: summary.grandTotal,
        items: summary.lineItems.map(i => ({
          title: `${i.title} (${i.pack})`,
          qty: i.qty,
          price: i.lineTotal
        }))
      };
      const orders = Store.getOrders();
      orders.unshift(order);
      writeJson(KEYS.ORDERS, orders);
      Store.clearCart();
      return order;
    },

    getLang() {
      return localStorage.getItem(KEYS.LANG) || 'en';
    },

    toggleLang() {
      const next = Store.getLang() === 'en' ? 'hi' : 'en';
      localStorage.setItem(KEYS.LANG, next);
      applyLanguage(next);
      return next;
    }
  };

  window.GharTakStore = Store;

  // --- Toast Notifications ---
  function ensureToastContainer() {
    let el = document.getElementById('ghartak-toast-root');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ghartak-toast-root';
      el.className = 'fixed top-24 right-4 z-[90] flex flex-col gap-2 pointer-events-none max-w-sm';
      document.body.appendChild(el);
    }
    return el;
  }

  function showToast(message, variant = 'success') {
    const root = ensureToastContainer();
    const toast = document.createElement('div');
    const bg =
      variant === 'error'
        ? 'bg-error text-on-error'
        : variant === 'info'
        ? 'bg-inverse-surface text-inverse-on-surface'
        : 'bg-secondary text-on-secondary';
    toast.className = `${bg} px-4 py-2.5 rounded-xl shadow-xl font-label-md text-label-md flex items-center gap-2 pointer-events-auto transition-all duration-300 translate-y-2 opacity-0`;
    const icon = variant === 'error' ? 'error' : variant === 'info' ? 'info' : 'check_circle';
    toast.innerHTML = `<span class="material-symbols-outlined text-[18px]">${icon}</span><span>${message}</span>`;
    root.appendChild(toast);
    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-2', 'opacity-0');
    });
    setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-y-2');
      setTimeout(() => toast.remove(), 300);
    }, 2600);
  }

  // --- Generic Modal System ---
  function openModal({ title, subtitle = '', bodyHtml, maxWidth = 'max-w-lg' }) {
    closeModal();
    const overlay = document.createElement('div');
    overlay.id = 'ghartak-modal-overlay';
    overlay.className = 'fixed inset-0 z-[100] bg-on-surface/50 backdrop-blur-sm flex items-center justify-center p-4';
    overlay.innerHTML = `
      <div class="bg-surface-container-lowest rounded-2xl shadow-2xl w-full ${maxWidth} max-h-[88vh] flex flex-col overflow-hidden animate-scale">
        <div class="px-5 py-4 bg-surface-container-low border-b border-surface-container-high flex items-center justify-between gap-3">
          <div>
            <h3 class="font-headline-md text-headline-md text-on-surface">${title}</h3>
            ${subtitle ? `<p class="font-body-sm text-body-sm text-on-surface-variant">${subtitle}</p>` : ''}
          </div>
          <button type="button" id="ghartak-modal-close" class="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface transition-colors">
            <span class="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
        <div class="p-5 overflow-y-auto space-y-4" id="ghartak-modal-body">${bodyHtml}</div>
      </div>
    `;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', e => {
      if (e.target === overlay) closeModal();
    });
    overlay.querySelector('#ghartak-modal-close').addEventListener('click', closeModal);
    return overlay;
  }

  function closeModal() {
    const existing = document.getElementById('ghartak-modal-overlay');
    if (existing) existing.remove();
  }

  function openLocationModal() {
    const current = Store.getLocation();
    const zoneButtons = SERVICEABLE_ZONES.map(
      z => `
      <button type="button" data-pincode="${z.pincode}" class="zone-pick w-full text-left p-3 rounded-xl border ${
        z.pincode === current.pincode
          ? 'border-primary bg-primary/5'
          : 'border-surface-container-high hover:bg-surface-container-low'
      } flex items-center justify-between transition-colors">
        <div>
          <div class="font-headline-sm text-headline-sm text-on-surface">${z.area}</div>
          <div class="font-body-sm text-body-sm text-on-surface-variant">Pincode ${z.pincode} • ${z.hub}</div>
        </div>
        <span class="font-label-sm text-label-sm bg-secondary-container text-on-secondary-container px-2.5 py-1 rounded-full">⚡ ${z.eta}</span>
      </button>
    `
    ).join('');

    const modal = openModal({
      title: 'Choose Delivery Location',
      subtitle: 'Select a Jaipur or NCR dark-store zone for 15–30 min delivery',
      bodyHtml: `
        <div class="flex gap-2">
          <input id="loc-pincode-input" type="text" maxlength="6" placeholder="Enter 6-digit Pincode (e.g. 302021)" value="${current.pincode}" class="flex-1 bg-surface-container-low px-3.5 py-2.5 rounded-xl font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary" />
          <button type="button" id="loc-pincode-apply" class="bg-primary hover:bg-primary-container text-on-primary px-4 py-2.5 rounded-xl font-label-md text-label-md transition-colors">Apply</button>
        </div>
        <div class="space-y-2">${zoneButtons}</div>
      `
    });

    modal.querySelectorAll('.zone-pick').forEach(btn => {
      btn.addEventListener('click', () => {
        const z = SERVICEABLE_ZONES.find(item => item.pincode === btn.dataset.pincode);
        if (z) {
          Store.setLocation(z);
          showToast(`Delivering to ${z.area} (${z.pincode})`);
          closeModal();
        }
      });
    });

    modal.querySelector('#loc-pincode-apply').addEventListener('click', () => {
      const pin = modal.querySelector('#loc-pincode-input').value.trim();
      if (!/^\d{6}$/.test(pin)) {
        showToast('Please enter a valid 6-digit pincode', 'error');
        return;
      }
      const match = SERVICEABLE_ZONES.find(z => z.pincode === pin);
      const loc = match || {
        area: pin.startsWith('302') ? `Jaipur (${pin})` : `Delivery Zone (${pin})`,
        pincode: pin,
        hub: pin.startsWith('302') ? 'Jaipur Central Hub' : 'Regional Partner Hub',
        eta: pin.startsWith('302') ? '20–30 mins' : 'Next Morning'
      };
      Store.setLocation(loc);
      showToast(`Location updated to ${loc.area}`);
      closeModal();
    });
  }

  function openWishlistModal() {
    const ids = Store.getWishlist();
    const map = window.GHARTAK_PRODUCT_MAP || {};
    const items = ids.map(id => map[id]).filter(Boolean);

    const bodyHtml = items.length
      ? `<div class="divide-y divide-surface-container-high">
          ${items
            .map(
              p => `
            <div class="py-3 flex items-center justify-between gap-3">
              <a href="product.html?id=${encodeURIComponent(p.id)}" class="flex items-center gap-3 min-w-0 flex-1">
                <img src="${p.img}" alt="${p.shortTitle}" class="w-14 h-14 rounded-xl object-contain bg-surface-container-low p-1 shrink-0" />
                <div class="min-w-0">
                  <div class="font-headline-sm text-headline-sm text-on-surface truncate">${p.shortTitle}</div>
                  <div class="font-body-sm text-body-sm text-on-surface-variant">${p.pack} • <strong class="text-primary">₹${p.price}</strong></div>
                </div>
              </a>
              <div class="flex items-center gap-2 shrink-0">
                <button type="button" data-wish-add="${p.id}" class="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container">Add</button>
                <button type="button" data-wish-rm="${p.id}" class="p-1.5 rounded-lg text-error hover:bg-error-container/30">
                  <span class="material-symbols-outlined text-[18px]">delete</span>
                </button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>`
      : `<div class="text-center py-8">
          <span class="material-symbols-outlined text-[48px] text-outline">favorite_border</span>
          <p class="font-headline-sm text-headline-sm text-on-surface mt-2">Your wishlist is empty</p>
          <p class="font-body-sm text-body-sm text-on-surface-variant mt-1">Tap the heart icon on any grocery item to save it here.</p>
          <a href="products.html" class="inline-block mt-4 px-5 py-2 bg-primary text-on-primary rounded-full font-label-md text-label-md">Browse Groceries</a>
        </div>`;

    const modal = openModal({
      title: `Saved Wishlist (${items.length})`,
      subtitle: 'Quickly move your favorite staples to basket',
      bodyHtml
    });

    modal.querySelectorAll('[data-wish-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.wishAdd;
        Store.addItem(id, 1);
        showToast('Added to shopping basket');
      });
    });
    modal.querySelectorAll('[data-wish-rm]').forEach(btn => {
      btn.addEventListener('click', () => {
        Store.toggleWishlist(btn.dataset.wishRm);
        openWishlistModal();
      });
    });
  }

  function openTrackOrderModal() {
    const orders = Store.getOrders();
    const latest = orders[0];
    const bodyHtml = latest
      ? `
      <div class="bg-primary text-on-primary rounded-xl p-4 flex items-center justify-between">
        <div>
          <div class="font-badge-caps text-badge-caps uppercase opacity-80">Live Order #${latest.id}</div>
          <div class="font-headline-md text-headline-md mt-0.5">${latest.status}</div>
          <div class="font-body-sm text-body-sm opacity-90">Arriving in ~${latest.etaMins} mins • ${latest.address}</div>
        </div>
        <span class="material-symbols-outlined text-[36px]">local_shipping</span>
      </div>
      <div class="bg-surface-container-low rounded-xl p-4 space-y-3">
        <div class="flex items-center gap-3">
          <span class="w-3 h-3 rounded-full bg-primary"></span>
          <span class="font-label-md text-label-md text-on-surface">Order Confirmed &amp; Hygienically Packed</span>
        </div>
        <div class="flex items-center gap-3">
          <span class="w-3 h-3 rounded-full bg-primary animate-pulse"></span>
          <span class="font-label-md text-label-md text-primary">${latest.status} — Rider ${latest.rider} (${latest.riderPhone})</span>
        </div>
        <div class="flex items-center gap-3 opacity-50">
          <span class="w-3 h-3 rounded-full bg-outline"></span>
          <span class="font-body-md text-body-md text-on-surface-variant">Delivered at Doorstep</span>
        </div>
      </div>
      <div class="bg-surface-container-lowest border border-surface-container-high rounded-xl p-4">
        <div class="font-headline-sm text-headline-sm text-on-surface mb-2">Items (${latest.items.length}) • Total ₹${latest.total}</div>
        <ul class="space-y-1 font-body-sm text-body-sm text-on-surface-variant">
          ${latest.items.map(i => `<li class="flex justify-between"><span>${i.qty}× ${i.title}</span><span>₹${i.price}</span></li>`).join('')}
        </ul>
      </div>
    `
      : `<p class="text-center py-6 text-on-surface-variant">No recent orders found.</p>`;

    openModal({
      title: 'Track Your GharTak Order',
      subtitle: 'Real-time Jaipur & NCR dark-store dispatch status',
      bodyHtml
    });
  }

  function openWhatsAppModal() {
    const summary = Store.getCartSummary();
    const loc = Store.getLocation();
    const defaultList = summary.lineItems.length
      ? summary.lineItems.map(i => `• ${i.title} (${i.pack}) × ${i.qty} = ₹${i.lineTotal}`).join('\n')
      : '• 5 kg Aashirvaad Shudh Chakki Atta\n• 1 L Fortune Sunflower Oil\n• 1 kg Fresh Red Tomatoes';

    const modal = openModal({
      title: 'WhatsApp Quick Order Concierge',
      subtitle: 'Send your grocery list directly to +91 98765 43210 • Cash or UPI on Delivery',
      bodyHtml: `
        <div class="bg-[#25D366]/10 rounded-xl p-3 font-body-sm text-body-sm text-on-surface">
          Type your items in Hindi or English below, or send your current basket directly to our ${loc.area} store manager.
        </div>
        <textarea id="wa-list-input" rows="5" class="w-full bg-surface-container-low p-3 rounded-xl font-body-md text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary">${defaultList}</textarea>
        <div class="flex items-center justify-between gap-3">
          <span class="font-body-sm text-body-sm text-on-surface-variant">Delivering to: <strong>${loc.area} (${loc.pincode})</strong></span>
          <a id="wa-send-btn" target="_blank" rel="noopener noreferrer" href="#" class="bg-[#25D366] hover:bg-[#20ba5a] text-white px-5 py-2.5 rounded-xl font-headline-sm text-headline-sm flex items-center gap-2 shadow">
            <span class="material-symbols-outlined text-[18px]">send</span>
            <span>Open WhatsApp</span>
          </a>
        </div>
      `
    });

    const textarea = modal.querySelector('#wa-list-input');
    const sendBtn = modal.querySelector('#wa-send-btn');
    const updateHref = () => {
      const text = `Namaste GharTak! Please deliver to ${loc.area} (${loc.pincode}):\n\n${textarea.value}`;
      sendBtn.href = `https://wa.me/919876543210?text=${encodeURIComponent(text)}`;
    };
    updateHref();
    textarea.addEventListener('input', updateHref);
  }

  function openInfoModal(topic) {
    const contentMap = {
      'recipes-and-ideas': {
        title: 'GharTak Kitchen Recipes',
        subtitle: 'Quick 20-minute Indian home meal ideas with 1-click ingredients',
        html: `
          <div class="space-y-3">
            <div class="p-3 bg-surface-container-low rounded-xl">
              <div class="font-headline-sm text-headline-sm text-on-surface">Soft Phulka Roti &amp; Tadka Dal</div>
              <p class="font-body-sm text-body-sm text-on-surface-variant mt-1">MP Sharbati Chakki Atta + Unpolished Toor Dal + Desi Ghee + Fresh Coriander.</p>
            </div>
            <div class="p-3 bg-surface-container-low rounded-xl">
              <div class="font-headline-sm text-headline-sm text-on-surface">Jaipur Morning Masala Chai &amp; Bhujia</div>
              <p class="font-body-sm text-body-sm text-on-surface-variant mt-1">Amul Taaza Milk + Fresh Mint Leaves + Haldiram's Bhujia Sev.</p>
            </div>
          </div>`
      },
      'bulk-orders': {
        title: 'Bulk &amp; Society Orders',
        subtitle: 'Special wholesale rates for weddings, hostels, and RWAs in Jaipur &amp; NCR',
        html: `<p class="font-body-md text-body-md text-on-surface-variant">Ordering 25+ kg of Atta, Rice, Oil, or Dairy? Contact our B2B desk on WhatsApp <strong>+91 98765 43210</strong> for flat 8–15% society &amp; bulk discounts with scheduled morning delivery.</p>`
      },
      'refund-policy': {
        title: '2-Hour Freshness &amp; Return Policy',
        subtitle: 'Zero-questions-asked doorstep replacement',
        html: `<p class="font-body-md text-body-md text-on-surface-variant">If any fresh produce or dairy item is not up to your kitchen standard, report it within 2 hours of delivery (or 7 days for sealed staples) for an instant replacement or full UPI refund.</p>`
      },
      'delivery-areas': {
        title: 'Jaipur &amp; NCR Delivery Zones',
        subtitle: '15–30 Minute Express Fulfillment Hubs',
        html: `<ul class="space-y-2 font-body-md text-body-md text-on-surface-variant">
          <li><strong>Jaipur:</strong> Vaishali Nagar (302021), Malviya Nagar (302017), C-Scheme (302001), Mansarovar (302020), Raja Park, Jagatpura</li>
          <li><strong>Delhi NCR:</strong> Noida Sector 62 (201309), Indirapuram, Gurugram DLF Phase 3 (122002)</li>
        </ul>`
      },
      faqs: {
        title: 'Frequently Asked Questions',
        subtitle: 'Quick answers about GharTak delivery and payments',
        html: `<div class="space-y-3 font-body-sm text-body-sm text-on-surface-variant">
          <div><strong class="text-on-surface block">How fast is delivery?</strong>15–30 minutes from 6:00 AM to 11:00 PM daily.</div>
          <div><strong class="text-on-surface block">Is there a minimum order?</strong>No minimum order! Delivery is FREE on orders ₹350+ (or ₹499+ on promo days).</div>
          <div><strong class="text-on-surface block">Can I pay Cash or UPI on delivery?</strong>Yes — Cash, GPay, PhonePe, Paytm QR, and online cards are all accepted.</div>
        </div>`
      },
      'terms-conditions': {
        title: 'Terms &amp; Conditions',
        subtitle: 'GharTak Grocery Pvt Ltd',
        html: `<p class="font-body-sm text-body-sm text-on-surface-variant">All prices are inclusive of applicable GST. Delivery ETAs depend on local traffic and weather conditions in Jaipur &amp; NCR. FSSAI Central License #12224026000189.</p>`
      },
      'privacy-policy': {
        title: 'Privacy Policy',
        subtitle: 'Your household data stays private',
        html: `<p class="font-body-sm text-body-sm text-on-surface-variant">GharTak stores your basket and delivery pincode locally in your browser and uses contact details strictly for order fulfillment and WhatsApp concierge updates.</p>`
      }
    };
    const info = contentMap[topic] || { title: 'GharTak Info', subtitle: '', html: '' };
    openModal({ title: info.title, subtitle: info.subtitle, bodyHtml: info.html });
  }

  function openProfileModal() {
    const loc = Store.getLocation();
    const orders = Store.getOrders();
    openModal({
      title: 'Welcome, Rahul Sharma',
      subtitle: `${loc.area} (${loc.pincode}) • GharTak Priority Member`,
      bodyHtml: `
        <div class="bg-secondary-container/40 rounded-xl p-4 flex items-center justify-between">
          <div>
            <div class="font-headline-sm text-headline-sm text-on-secondary-container">Green Loyalty Coins</div>
            <div class="font-body-sm text-body-sm text-on-surface-variant">Earn 5 coins per cloth bag returned</div>
          </div>
          <span class="font-display-lg text-display-lg text-primary">45</span>
        </div>
        <div>
          <div class="font-headline-sm text-headline-sm text-on-surface mb-2">Recent Orders (${orders.length})</div>
          <div class="space-y-2">
            ${orders
              .slice(0, 3)
              .map(
                o => `
              <div class="p-3 bg-surface-container-low rounded-xl flex items-center justify-between">
                <div>
                  <div class="font-label-md text-label-md text-on-surface">#${o.id} • ${o.status}</div>
                  <div class="font-body-sm text-body-sm text-on-surface-variant">${o.items.length} items • ${o.paymentMethod}</div>
                </div>
                <span class="font-price-md text-price-md text-primary">₹${o.total}</span>
              </div>`
              )
              .join('')}
          </div>
        </div>
      `
    });
  }

  // --- Route Mapping for Stitch data-path attributes ---
  const ROUTE_URLS = {
    home: 'index.html',
    'category-directory': 'products.html',
    'fruits-and-vegetables': 'products.html?category=fruits-veg',
    'atta-rice-and-dal': 'products.html?category=atta-rice-dal',
    'dairy-and-breakfast': 'products.html?category=dairy-breakfast',
    flours: 'products.html?category=atta-flours',
    'deals-and-offers': 'products.html?sort=discount',
    'best-sellers': 'products.html?sort=popularity',
    'shopping-cart': 'cart.html'
  };

  function wireNavigation() {
    document.querySelectorAll('a[data-path]').forEach(link => {
      const p = link.getAttribute('data-path');
      if (ROUTE_URLS[p]) {
        link.setAttribute('href', ROUTE_URLS[p]);
      } else {
        link.setAttribute('href', '#');
        link.addEventListener('click', e => {
          e.preventDefault();
          if (p === 'wishlist') openWishlistModal();
          else if (p === 'track-order') openTrackOrderModal();
          else if (p === 'whatsapp-quick-order') openWhatsAppModal();
          else openInfoModal(p);
        });
      }
    });

    // Wire sticky cart dock View Cart link on Home
    const dockLink = document.querySelector('#sticky-cart-dock a');
    if (dockLink) {
      dockLink.setAttribute('href', 'cart.html');
    }

    // Wire header location picker & profile trigger
    document.querySelectorAll('header .cursor-pointer').forEach(el => {
      const txt = el.textContent || '';
      if (txt.includes('Deliver to')) {
        el.addEventListener('click', openLocationModal);
      } else if (txt.includes('Rahul')) {
        el.addEventListener('click', openProfileModal);
      }
    });

    // Wire EN / हिन्दी toggle button
    document.querySelectorAll('header button').forEach(btn => {
      if ((btn.textContent || '').includes('EN /')) {
        btn.addEventListener('click', () => {
          const lang = Store.toggleLang();
          showToast(lang === 'hi' ? 'भाषा हिन्दी (Hinglish) में बदली गई' : 'Language switched to English', 'info');
        });
      }
    });
  }

  function applyLanguage(lang) {
    const heroHeading = document.querySelector('main h1');
    if (heroHeading && document.getElementById('featured-products')) {
      if (lang === 'hi') {
        heroHeading.innerHTML = 'ताज़ा किराना सामान अब <br class="hidden sm:inline"><span class="text-primary underline decoration-secondary-container decoration-wavy decoration-2">सीधे आपके घर तक</span>';
      } else {
        heroHeading.innerHTML = 'Fresh Groceries Delivered <br class="hidden sm:inline"><span class="text-primary underline decoration-secondary-container decoration-wavy decoration-2">Right to Your Doorstep</span>';
      }
    }
  }

  // --- Header Live Search ---
  function wireHeaderSearch() {
    const searchInput = document.querySelector('header input[type="text"]');
    if (!searchInput) return;
    const wrapper = searchInput.closest('.relative');
    if (!wrapper) return;

    const dropdown = document.createElement('div');
    dropdown.className = 'hidden absolute left-0 right-0 top-full mt-2 bg-surface-container-lowest rounded-2xl shadow-2xl border border-surface-container-high overflow-hidden z-[80] max-h-96 overflow-y-auto';
    wrapper.appendChild(dropdown);

    const renderResults = q => {
      const term = q.trim().toLowerCase();
      if (!term) {
        dropdown.classList.add('hidden');
        return;
      }
      const matches = (window.GHARTAK_PRODUCTS || [])
        .filter(
          p =>
            p.title.toLowerCase().includes(term) ||
            p.brand.toLowerCase().includes(term) ||
            p.category.toLowerCase().includes(term)
        )
        .slice(0, 6);

      if (!matches.length) {
        dropdown.innerHTML = `<div class="p-4 text-center font-body-sm text-body-sm text-on-surface-variant">No groceries matched "${q}". Try "atta", "milk", "tomato", or "maggi".</div>`;
      } else {
        dropdown.innerHTML =
          matches
            .map(
              p => `
          <a href="product.html?id=${encodeURIComponent(p.id)}" class="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-surface-container-low transition-colors border-b border-surface-container-low last:border-0">
            <div class="flex items-center gap-3 min-w-0">
              <img src="${p.img}" alt="${p.shortTitle}" class="w-10 h-10 rounded-lg object-contain bg-surface-container-low p-0.5 shrink-0" />
              <div class="min-w-0">
                <div class="font-headline-sm text-headline-sm text-on-surface truncate">${p.title}</div>
                <div class="font-body-sm text-body-sm text-on-surface-variant">${p.brand} • ${p.pack}</div>
              </div>
            </div>
            <span class="font-price-md text-price-md text-primary shrink-0">₹${p.price}</span>
          </a>`
            )
            .join('') +
          `<a href="products.html?q=${encodeURIComponent(q.trim())}" class="block text-center py-2.5 bg-surface-container-low font-label-md text-label-md text-primary hover:bg-surface-container">View all results for "${q.trim()}" →</a>`;
      }
      dropdown.classList.remove('hidden');
    };

    searchInput.addEventListener('input', e => renderResults(e.target.value));
    searchInput.addEventListener('keydown', e => {
      if (e.key === 'Enter' && searchInput.value.trim()) {
        window.location.href = `products.html?q=${encodeURIComponent(searchInput.value.trim())}`;
      }
    });
    document.addEventListener('click', e => {
      if (!wrapper.contains(e.target)) dropdown.classList.add('hidden');
    });

    // Mic voice search quick demo
    const micIcon = wrapper.querySelector('.material-symbols-outlined:last-child');
    if (micIcon && micIcon.textContent.trim() === 'mic') {
      micIcon.addEventListener('click', () => {
        searchInput.focus();
        searchInput.value = 'atta';
        renderResults('atta');
        showToast('Voice search sample: "atta"', 'info');
      });
    }
  }

  // --- Update Header & Sticky Cart Dock ---
  function updateGlobalChrome() {
    const summary = Store.getCartSummary();
    const loc = Store.getLocation();
    const wishCount = Store.getWishlist().length;

    // Header cart pill
    document.querySelectorAll('header a[data-path="shopping-cart"]').forEach(pill => {
      const label = pill.querySelector('span:last-child');
      if (label) {
        label.textContent = `${summary.totalUnits} ${summary.totalUnits === 1 ? 'item' : 'items'} • ₹${summary.subtotal}`;
      }
    });

    // Header wishlist badge
    document.querySelectorAll('header a[data-path="wishlist"] span:last-child').forEach(badge => {
      badge.textContent = wishCount;
    });

    // Header delivery location
    document.querySelectorAll('header .cursor-pointer').forEach(el => {
      if ((el.textContent || '').includes('Deliver to')) {
        const spans = el.querySelectorAll('span.font-label-md');
        if (spans[0]) {
          spans[0].innerHTML = `${loc.area} (${loc.pincode})<span class="material-symbols-outlined text-[16px] text-outline">keyboard_arrow_down</span>`;
        }
      }
    });

    // Sticky Cart Dock (on Home & Products)
    const dock = document.getElementById('sticky-cart-dock');
    if (dock) {
      dock.classList.toggle('hidden', summary.totalUnits === 0);
      const countEl = document.getElementById('cart-dock-count');
      const totalEl = document.getElementById('cart-dock-total');
      if (countEl) countEl.textContent = summary.totalUnits;
      if (totalEl) totalEl.textContent = `₹${summary.subtotal}`;
      const dockUnits = dock.querySelector('span.text-xs.text-white\\/75');
      if (dockUnits) {
        dockUnits.textContent = `${summary.totalUnits} ${summary.totalUnits === 1 ? 'item' : 'items'}`;
      }
      const dockAddr = dock.querySelector('span.text-white\\/70');
      if (dockAddr) {
        dockAddr.textContent = `Delivering to ${loc.area.split(',')[0]} (${loc.eta})`;
      }
    }
  }

  window.GharTakUI = {
    showToast,
    openModal,
    closeModal,
    openLocationModal,
    openWishlistModal,
    openTrackOrderModal,
    openWhatsAppModal,
    openInfoModal
  };

  document.addEventListener('DOMContentLoaded', () => {
    wireNavigation();
    wireHeaderSearch();
    updateGlobalChrome();
    applyLanguage(Store.getLang());
  });
})();
