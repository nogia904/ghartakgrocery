// GharTak Product Details Page Controller
(function () {
  let activeProduct = null;
  let activeVariant = { label: '5 kg', pack: '5 kg Family Bag', price: 280, mrp: 310 };
  let currentQty = 1;

  function hydrateFromQuery() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id') || 'aashirvaad-atta-5kg';
    const prod = (window.GHARTAK_PRODUCT_MAP || {})[id] || (window.GHARTAK_PRODUCT_MAP || {})['aashirvaad-atta-5kg'];
    if (!prod) return;
    activeProduct = prod;

    if (prod.id !== 'aashirvaad-atta-5kg') {
      document.title = `${prod.title} - GharTak Grocery`;
      const h1 = document.querySelector('main h1');
      if (h1) h1.textContent = prod.title;

      const breadcrumbLast = document.querySelector('main nav span.truncate');
      if (breadcrumbLast) breadcrumbLast.textContent = prod.shortTitle || prod.title;

      const brandSpan = document.querySelector('.text-primary.font-bold span:first-child');
      if (brandSpan) brandSpan.textContent = `Brand: ${prod.brandFull || prod.brand}`;

      const skuSpan = document.querySelector('.text-primary.font-bold span:last-child');
      if (skuSpan) skuSpan.textContent = `SKU: ${prod.sku}`;

      const img = document.getElementById('mainPreviewImg');
      if (img) {
        img.src = prod.img;
        img.alt = prod.title;
      }

      // Update thumbnails to show product image cleanly
      document.querySelectorAll('#galleryThumbnails button img').forEach((thumb, idx) => {
        if (idx === 0) thumb.src = prod.img;
      });

      const savings = Math.max(0, prod.mrp - prod.price);
      const pct = prod.mrp > 0 ? Math.round((savings / prod.mrp) * 100) : 0;

      const priceEl = document.getElementById('currentPriceDisplay');
      const mrpEl = document.getElementById('mrpDisplay');
      const discEl = document.getElementById('discountChip');
      const rateEl = document.getElementById('unitRateDisplay');
      const selEl = document.getElementById('selectedVariantText');
      if (priceEl) priceEl.textContent = `₹${prod.price}`;
      if (mrpEl) mrpEl.textContent = `MRP ₹${prod.mrp}`;
      if (discEl) discEl.textContent = `Save ₹${savings} (${pct}% OFF)`;
      if (rateEl) rateEl.textContent = prod.pack;
      if (selEl) selEl.textContent = `Selected: ${prod.pack}`;

      activeVariant = { label: prod.pack, pack: prod.pack, price: prod.price, mrp: prod.mrp };

      // Single-variant display for non-Atta items
      const variantSelector = document.getElementById('variantSelector');
      if (variantSelector) {
        variantSelector.innerHTML = `
          <button type="button" class="variant-btn p-space-sm rounded-xl text-left transition-all bg-primary-container text-on-primary-container shadow-md focus:outline-none flex flex-col gap-1 relative overflow-hidden">
            <span class="absolute top-0 right-0 bg-tertiary-fixed text-on-tertiary-fixed font-badge-caps text-badge-caps px-2 py-0.5 rounded-bl font-bold">STANDARD</span>
            <span class="font-headline-sm text-headline-sm">${prod.pack}</span>
            <span class="font-price-md text-price-md font-bold">₹${prod.price}</span>
            <span class="font-price-strikethrough text-price-strikethrough opacity-80 line-through">MRP ₹${prod.mrp}</span>
          </button>
        `;
      }
    }

    updateWhatsAppButton();
    syncWishlistHeart();
  }

  function updateWhatsAppButton() {
    if (!activeProduct) return;
    const waBtn = document.querySelector('a[href^="https://wa.me/"]');
    if (waBtn) {
      const loc = window.GharTakStore.getLocation();
      const msg = `Hi GharTak, I want to order ${currentQty}× ${activeProduct.title} (${activeVariant.pack}, ₹${activeVariant.price}) to ${loc.area} (${loc.pincode}).`;
      waBtn.href = `https://wa.me/917688927161?text=${encodeURIComponent(msg)}`;
    }
  }

  function syncWishlistHeart() {
    if (!activeProduct) return;
    const btn = document.querySelector('.aspect-square button');
    if (!btn) return;
    const icon = btn.querySelector('.material-symbols-outlined');
    const saved = window.GharTakStore.isWishlisted(activeProduct.id);
    if (saved) {
      btn.classList.add('text-error', 'bg-error-container/40');
      btn.classList.remove('text-on-surface-variant');
      if (icon) icon.style.fontVariationSettings = "'FILL' 1";
    } else {
      btn.classList.remove('text-error', 'bg-error-container/40');
      btn.classList.add('text-on-surface-variant');
      if (icon) icon.style.fontVariationSettings = "'FILL' 0";
    }
  }

  function wireActions() {
    // Wishlist button
    const wishBtn = document.querySelector('.aspect-square button');
    if (wishBtn) {
      wishBtn.addEventListener('click', () => {
        if (!activeProduct) return;
        const added = window.GharTakStore.toggleWishlist(activeProduct.id);
        syncWishlistHeart();
        window.GharTakUI.showToast(added ? 'Saved to wishlist' : 'Removed from wishlist', 'info');
      });
    }

    // Add to Cart button
    const ctaGrid = document.querySelector('.grid.grid-cols-1.sm\\:grid-cols-3');
    if (ctaGrid) {
      const buttons = ctaGrid.querySelectorAll('button');
      const addToCartBtn = buttons[0];
      const buyNowBtn = buttons[1];

      if (addToCartBtn) {
        addToCartBtn.addEventListener('click', () => {
          if (!activeProduct) return;
          window.GharTakStore.addItem(activeProduct.id, currentQty, activeVariant);
          window.GharTakUI.showToast(`Added ${currentQty}× ${activeProduct.shortTitle} (${activeVariant.pack}) to cart`);
        });
      }

      if (buyNowBtn) {
        buyNowBtn.addEventListener('click', () => {
          if (!activeProduct) return;
          window.GharTakStore.addItem(activeProduct.id, currentQty, activeVariant);
          window.location.href = 'cart.html';
        });
      }
    }

    // Frequently Bought Together: Add All 3 to Cart
    document.querySelectorAll('button').forEach(btn => {
      if ((btn.textContent || '').includes('Add All 3 to Cart')) {
        btn.addEventListener('click', () => {
          window.GharTakStore.addItem('aashirvaad-atta-5kg', 1);
          window.GharTakStore.addItem('tata-salt-1kg', 1);
          window.GharTakStore.addItem('fortune-oil-1l', 1);
          window.GharTakUI.showToast('Added Atta + Salt + Sunflower Oil combo to basket!');
        });
      }
      if ((btn.textContent || '').includes('Write a Review')) {
        btn.addEventListener('click', openReviewModal);
      }
    });
  }

  function openReviewModal() {
    const modal = window.GharTakUI.openModal({
      title: 'Write a Customer Review',
      subtitle: activeProduct ? activeProduct.title : 'GharTak Product',
      bodyHtml: `
        <form id="gt-review-form" class="space-y-3">
          <div>
            <label class="font-label-md text-label-md text-on-surface block mb-1">Your Name</label>
            <input required name="name" type="text" placeholder="e.g. Rahul Sharma" value="Rahul Sharma" class="w-full bg-surface-container-low px-3 py-2 rounded-xl font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div>
            <label class="font-label-md text-label-md text-on-surface block mb-1">Area</label>
            <input required name="area" type="text" value="Vaishali Nagar, Jaipur" class="w-full bg-surface-container-low px-3 py-2 rounded-xl font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div>
            <label class="font-label-md text-label-md text-on-surface block mb-1">Review</label>
            <textarea required name="comment" rows="3" placeholder="Share freshness and delivery experience..." class="w-full bg-surface-container-low px-3 py-2 rounded-xl font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary"></textarea>
          </div>
          <button type="submit" class="w-full bg-primary hover:bg-primary-container text-on-primary py-2.5 rounded-xl font-headline-sm text-headline-sm">Submit Review</button>
        </form>
      `
    });

    modal.querySelector('#gt-review-form').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const name = fd.get('name');
      const area = fd.get('area');
      const comment = fd.get('comment');
      const reviewsGrid = document.querySelector('.grid.grid-cols-1.md\\:grid-cols-2.gap-space-md');
      if (reviewsGrid) {
        const card = document.createElement('div');
        card.className = 'bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-space-sm';
        card.innerHTML = `
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-space-sm">
              <div class="w-9 h-9 rounded-full bg-surface-container-high flex items-center justify-center font-headline-sm text-headline-sm text-primary">${String(name).charAt(0).toUpperCase()}</div>
              <div class="flex flex-col">
                <span class="font-headline-sm text-headline-sm text-on-surface">${name}</span>
                <span class="font-body-sm text-body-sm text-outline">${area} • Just now</span>
              </div>
            </div>
            <span class="bg-secondary-container text-on-secondary-container font-label-sm text-label-sm px-2 py-0.5 rounded-full flex items-center gap-1">
              <span class="material-symbols-outlined text-[12px]">verified</span> Verified Buyer
            </span>
          </div>
          <div class="flex items-center text-tertiary-container">
            <span class="material-symbols-outlined text-[16px]" style="font-variation-settings: 'FILL' 1;">star</span>
            <span class="material-symbols-outlined text-[16px]" style="font-variation-settings: 'FILL' 1;">star</span>
            <span class="material-symbols-outlined text-[16px]" style="font-variation-settings: 'FILL' 1;">star</span>
            <span class="material-symbols-outlined text-[16px]" style="font-variation-settings: 'FILL' 1;">star</span>
            <span class="material-symbols-outlined text-[16px]" style="font-variation-settings: 'FILL' 1;">star</span>
          </div>
          <p class="font-body-md text-body-md text-on-surface-variant">${comment}</p>
        `;
        reviewsGrid.prepend(card);
      }
      window.GharTakUI.closeModal();
      window.GharTakUI.showToast('Thank you! Your review has been published.');
    });
  }

  // Override global inline Stitch handlers with enhanced versions
  window.changeQty = function (delta) {
    currentQty = Math.max(1, currentQty + delta);
    const disp = document.getElementById('qtyDisplay');
    if (disp) disp.innerText = currentQty;
    updateWhatsAppButton();
  };

  window.updateVariant = function (weight, price, mrp, rate, el) {
    activeVariant = {
      label: `${weight} kg`,
      pack: `${weight} kg Pack`,
      price,
      mrp
    };
    document.getElementById('currentPriceDisplay').innerText = '₹' + price;
    document.getElementById('mrpDisplay').innerText = 'MRP ₹' + mrp;
    document.getElementById('unitRateDisplay').innerText = rate;
    document.getElementById('selectedVariantText').innerText = 'Selected: ' + weight + ' kg Pack';

    const savings = mrp - price;
    const discountPercent = Math.round((savings / mrp) * 100);
    document.getElementById('discountChip').innerText = 'Save ₹' + savings + ' (' + discountPercent + '% OFF)';

    document.querySelectorAll('.variant-btn').forEach(btn => {
      btn.classList.remove('bg-primary-container', 'text-on-primary-container');
      btn.classList.add('bg-surface-container-lowest', 'text-on-surface');
    });
    if (el) {
      el.classList.remove('bg-surface-container-lowest', 'text-on-surface');
      el.classList.add('bg-primary-container', 'text-on-primary-container');
    }
    updateWhatsAppButton();
  };

  window.selectThumbnail = function (btn) {
    document.querySelectorAll('#galleryThumbnails button').forEach(t => t.classList.remove('ring-2', 'ring-primary'));
    btn.classList.add('ring-2', 'ring-primary');

    const img = document.getElementById('mainPreviewImg');
    const thumbImg = btn.querySelector('img');
    if (img && thumbImg) {
      img.src = thumbImg.src;
      img.setAttribute('data-alt', thumbImg.getAttribute('data-alt') || '');
    }
  };

  window.verifyPincode = function () {
    const val = document.getElementById('pincodeInput').value.trim();
    const res = document.getElementById('pincodeResult');
    if (val === '302021' || val.startsWith('302')) {
      res.innerHTML = '<span class="material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5">electric_bolt</span><span class="leading-snug">⚡ Available for <strong>15–30 Min Express Delivery</strong> to Jaipur (' + val + ')! Free delivery unlocked.</span>';
      res.className = 'flex items-start gap-space-xs text-secondary font-label-md text-label-md bg-secondary-container/40 p-2 rounded-lg';
    } else if (/^\d{6}$/.test(val)) {
      res.innerHTML = '<span class="material-symbols-outlined text-[18px] text-tertiary-container shrink-0 mt-0.5">schedule</span><span class="leading-snug">Standard Next-Morning Delivery available for Pincode ' + val + '.</span>';
      res.className = 'flex items-start gap-space-xs text-tertiary-container font-label-md text-label-md bg-tertiary-fixed/30 p-2 rounded-lg';
    } else {
      res.innerHTML = '<span class="material-symbols-outlined text-[18px] text-error shrink-0 mt-0.5">error</span><span class="leading-snug">Please enter a valid 6-digit Indian Pincode.</span>';
      res.className = 'flex items-start gap-space-xs text-error font-label-md text-label-md bg-error-container/40 p-2 rounded-lg';
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    hydrateFromQuery();
    wireActions();
    window.GharTakStore.subscribe(syncWishlistHeart);
  });
})();
