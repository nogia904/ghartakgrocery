// GharTak Shopping Cart & Dual-Pathway Checkout Controller
(function () {
  const ADDON_IDS = ['fresh-mint-100g', 'maggi-single-70g', 'fresh-curd-200g'];
  const TIP_AMOUNTS = [10, 20, 30, 50];

  function renderCartPage() {
    const summary = window.GharTakStore.getCartSummary();
    const loc = window.GharTakStore.getLocation();

    // 1. Top location & Free delivery progress
    const bannerTitle = document.querySelector('.bg-primary.text-on-primary span.font-headline-sm');
    if (bannerTitle) {
      bannerTitle.textContent = `⚡ Superfast Delivery to ${loc.area} (${loc.pincode}) in ${loc.eta}`;
    }

    const progressCard = document.querySelector('.bg-surface-container-lowest.rounded-xl.p-space-md.shadow-sm');
    if (progressCard) {
      const msgSpan = progressCard.querySelector('.font-label-md');
      const pctSpan = progressCard.querySelector('.font-label-sm.text-primary');
      const bar = progressCard.querySelector('.h-full.bg-primary');
      const pct = Math.min(100, Math.round((summary.subtotal / summary.freeThreshold) * 100));

      if (summary.subtotal >= summary.freeThreshold) {
        if (msgSpan) {
          msgSpan.innerHTML = `You have qualified for <strong class="text-primary font-headline-sm text-headline-sm">FREE Delivery</strong> on orders above ₹${summary.freeThreshold}!`;
        }
        if (pctSpan) pctSpan.textContent = '100% Achieved';
        if (bar) bar.style.width = '100%';
      } else {
        const rem = summary.freeThreshold - summary.subtotal;
        if (msgSpan) {
          msgSpan.innerHTML = `Add <strong class="text-primary font-headline-sm text-headline-sm">₹${rem}</strong> more to unlock <strong class="text-primary">FREE Delivery</strong>!`;
        }
        if (pctSpan) pctSpan.textContent = `${pct}%`;
        if (bar) bar.style.width = `${pct}%`;
      }
    }

    // 2. Title count pill
    const countPill = document.querySelector('h1 + span');
    if (countPill) {
      countPill.textContent = `${summary.totalUnits} ${summary.totalUnits === 1 ? 'Item' : 'Items'}`;
    }

    // 3. Cart Items List
    const itemsContainer = document.querySelector('.divide-y.divide-surface-container-high');
    if (itemsContainer) {
      if (summary.lineItems.length === 0) {
        itemsContainer.innerHTML = `
          <div class="p-space-xl text-center flex flex-col items-center gap-space-sm">
            <div class="w-16 h-16 rounded-full bg-surface-container-low flex items-center justify-center text-primary">
              <span class="material-symbols-outlined text-[36px]">shopping_basket</span>
            </div>
            <h2 class="font-headline-md text-headline-md text-on-surface">Your shopping basket is empty</h2>
            <p class="font-body-md text-body-md text-on-surface-variant max-w-md">
              Explore fresh Jaipur veggies, daily dairy, and authentic pantry staples delivered in 15–30 minutes.
            </p>
            <a href="products.html" class="mt-2 px-6 py-3 bg-primary hover:bg-primary-container text-on-primary rounded-full font-headline-sm text-headline-sm shadow">
              Browse Daily Essentials
            </a>
          </div>
        `;
      } else {
        itemsContainer.innerHTML = summary.lineItems
          .map(item => {
            const savings = Math.max(0, item.lineMrp - item.lineTotal);
            const badgeHtml =
              item.id.includes('milk') || item.id.includes('dahi') || item.id.includes('curd')
                ? `<span class="absolute top-1 right-1 bg-surface-container-highest text-primary font-badge-caps text-badge-caps px-1 py-0.5 rounded">Cold</span>`
                : savings > 0
                  ? `<span class="absolute top-1 left-1 bg-tertiary-fixed text-on-tertiary-fixed font-badge-caps text-badge-caps px-1 py-0.5 rounded">Save ₹${savings}</span>`
                  : '';

            return `
              <div class="p-space-md sm:p-space-lg flex flex-col sm:flex-row gap-space-md sm:items-center justify-between transition-colors hover:bg-surface-container-low/40" data-cart-id="${item.id}" data-variant="${item.variantLabel || ''}">
                <div class="flex items-center gap-space-md min-w-0">
                  <a href="product.html?id=${encodeURIComponent(item.id)}" class="w-20 h-20 sm:w-24 sm:h-24 rounded-lg bg-surface-container overflow-hidden shrink-0 flex items-center justify-center relative">
                    <img class="w-full h-full object-cover" src="${item.img}" alt="${item.title}" />
                    ${badgeHtml}
                  </a>
                  <div class="flex flex-col min-w-0">
                    <span class="font-label-sm text-label-sm text-outline uppercase tracking-wider">${item.brand}</span>
                    <a href="product.html?id=${encodeURIComponent(item.id)}" class="font-headline-sm text-headline-sm text-on-surface truncate hover:text-primary transition-colors">${item.title}</a>
                    <span class="font-body-sm text-body-sm text-on-surface-variant">Pack: ${item.pack}${item.qty > 1 ? ` • ₹${item.price} / unit` : ''}</span>
                    <div class="flex items-baseline gap-space-xs mt-1">
                      <span class="font-price-md text-price-md text-on-surface">₹${item.lineTotal}</span>
                      ${item.lineMrp > item.lineTotal ? `<span class="font-price-strikethrough text-price-strikethrough text-outline line-through">₹${item.lineMrp}</span>` : ''}
                      ${item.qty > 1 ? `<span class="font-body-sm text-body-sm text-outline">(${item.qty} packs)</span>` : ''}
                    </div>
                  </div>
                </div>
                <div class="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-space-sm shrink-0">
                  <div class="flex items-center bg-primary text-on-primary rounded-full px-space-xs py-0.5 shadow-sm">
                    <button type="button" data-action="dec" aria-label="Decrease quantity" class="w-8 h-8 flex items-center justify-center hover:bg-primary-container rounded-full transition-transform active:scale-90">
                      <span class="material-symbols-outlined text-[18px]">remove</span>
                    </button>
                    <span class="font-label-md text-label-md px-space-sm min-w-[24px] text-center">${item.qty}</span>
                    <button type="button" data-action="inc" aria-label="Increase quantity" class="w-8 h-8 flex items-center justify-center hover:bg-primary-container rounded-full transition-transform active:scale-90">
                      <span class="material-symbols-outlined text-[18px]">add</span>
                    </button>
                  </div>
                  <div class="flex items-center gap-space-sm font-label-sm text-label-sm text-on-surface-variant">
                    <span class="font-price-md text-price-md text-primary sm:hidden">₹${item.lineTotal}</span>
                    <button type="button" data-action="save" class="hover:text-primary transition-colors flex items-center gap-0.5">
                      <span class="material-symbols-outlined text-[16px]">bookmark</span>Save
                    </button>
                    <span class="text-outline">/</span>
                    <button type="button" data-action="remove" class="hover:text-error transition-colors flex items-center gap-0.5">
                      <span class="material-symbols-outlined text-[16px]">delete</span>Remove
                    </button>
                  </div>
                </div>
              </div>
            `;
          })
          .join('');

        itemsContainer.querySelectorAll('[data-cart-id]').forEach(row => {
          const id = row.dataset.cartId;
          const variant = row.dataset.variant || null;
          row.querySelector('[data-action="dec"]').addEventListener('click', () => window.GharTakStore.decrement(id, variant));
          row.querySelector('[data-action="inc"]').addEventListener('click', () => window.GharTakStore.increment(id, variant));
          row.querySelector('[data-action="remove"]').addEventListener('click', () => {
            window.GharTakStore.setQty(id, 0, variant);
            window.GharTakUI.showToast('Item removed from basket', 'info');
          });
          row.querySelector('[data-action="save"]').addEventListener('click', () => {
            if (!window.GharTakStore.isWishlisted(id)) window.GharTakStore.toggleWishlist(id);
            window.GharTakStore.setQty(id, 0, variant);
            window.GharTakUI.showToast('Saved to wishlist');
          });
        });
      }
    }

    // 4. Bill Summary Card
    const rightCol = document.querySelector('.lg\\:col-span-5');
    if (rightCol) {
      const billRows = rightCol.querySelector('.border-b.border-surface-container-high.pb-space-md');
      if (billRows) {
        const rows = billRows.children;
        // Row 0: Item Total (MRP)
        if (rows[0]) rows[0].lastElementChild.textContent = `₹${summary.mrpTotal}`;
        // Row 1: Product Discount
        if (rows[1]) rows[1].lastElementChild.textContent = `- ₹${summary.productDiscount}`;
        // Row 2: Cart Subtotal
        if (rows[2]) rows[2].lastElementChild.textContent = `₹${summary.subtotal}`;
        // Row 3: Delivery Partner Fee
        if (rows[3]) {
          const badge = rows[3].querySelector('.rounded');
          const priceContainer = rows[3].lastElementChild;
          if (summary.deliveryFee === 0) {
            if (badge) {
              badge.textContent = 'FREE';
              badge.className = 'font-label-sm text-label-sm bg-secondary-container text-on-secondary-container px-1 rounded';
            }
            if (priceContainer) {
              priceContainer.innerHTML = `<span class="line-through text-outline font-price-strikethrough text-price-strikethrough">₹30</span><span class="text-primary font-bold">₹0</span>`;
            }
          } else {
            if (badge) {
              badge.textContent = 'STANDARD';
              badge.className = 'font-label-sm text-label-sm bg-surface-container text-on-surface-variant px-1 rounded';
            }
            if (priceContainer) {
              priceContainer.innerHTML = `<span class="text-on-surface font-bold">₹${summary.deliveryFee}</span>`;
            }
          }
        }
        // Row 4: Handling & Packaging
        if (rows[4]) rows[4].lastElementChild.textContent = `₹${summary.handlingFee}`;

        // Add or update dynamic Tip & Coupon discount rows
        let extraTipRow = billRows.querySelector('[data-bill-extra="tip"]');
        if (summary.tip > 0) {
          if (!extraTipRow) {
            extraTipRow = document.createElement('div');
            extraTipRow.dataset.billExtra = 'tip';
            extraTipRow.className = 'flex items-center justify-between';
            billRows.appendChild(extraTipRow);
          }
          extraTipRow.innerHTML = `<span>Delivery Hero Tip</span><span class="text-on-surface">₹${summary.tip}</span>`;
        } else if (extraTipRow) {
          extraTipRow.remove();
        }

        let extraCouponRow = billRows.querySelector('[data-bill-extra="coupon"]');
        if (summary.couponDiscount > 0) {
          if (!extraCouponRow) {
            extraCouponRow = document.createElement('div');
            extraCouponRow.dataset.billExtra = 'coupon';
            extraCouponRow.className = 'flex items-center justify-between text-primary';
            billRows.appendChild(extraCouponRow);
          }
          extraCouponRow.innerHTML = `<span>Coupon (${summary.couponCode})</span><span>- ₹${summary.couponDiscount}</span>`;
        } else if (extraCouponRow) {
          extraCouponRow.remove();
        }
      }

      // Tip buttons styling
      const tipButtons = rightCol.querySelectorAll('.py-space-md.border-b .flex.items-center.gap-space-xs button');
      const currentTip = window.GharTakStore.getTip();
      tipButtons.forEach((btn, idx) => {
        const amt = TIP_AMOUNTS[idx];
        const active = amt === currentTip;
        btn.className = active
          ? 'flex-1 py-1.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md shadow-sm transition-all active:scale-95'
          : 'flex-1 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface font-label-md text-label-md transition-all active:scale-95';
      });

      // Applied coupon chip
      const couponChip = rightCol.querySelector('.bg-secondary-container\\/40');
      const couponInput = rightCol.querySelector('input[placeholder*="Coupon"]');
      if (couponChip) {
        if (summary.couponCode) {
          couponChip.classList.remove('hidden');
          const txt = couponChip.querySelector('span:last-child');
          if (txt) txt.textContent = summary.couponLabel;
          if (couponInput && !couponInput.value) couponInput.value = summary.couponCode;
        } else {
          couponChip.classList.add('hidden');
        }
      }

      // Grand total row
      const grandTotalRow = rightCol.querySelector('.pt-space-md.flex.items-baseline.justify-between');
      if (grandTotalRow) {
        const savedText = grandTotalRow.querySelector('.text-secondary.font-bold');
        const totalEl = grandTotalRow.querySelector('.font-price-lg');
        const mrpStrike = grandTotalRow.querySelector('.line-through');
        if (savedText) savedText.textContent = `You saved ₹${summary.totalSavings} on this order`;
        if (totalEl) totalEl.textContent = `₹${summary.grandTotal}`;
        if (mrpStrike) {
          mrpStrike.textContent = `₹${summary.mrpTotal + summary.tip + summary.handlingFee}`;
          mrpStrike.classList.toggle('hidden', summary.totalSavings === 0);
        }
      }

      // Dual Checkout CTAs
      const waLink = rightCol.querySelector('a[href^="https://wa.me/"]');
      if (waLink) {
        const itemLines = summary.lineItems.map(i => `• ${i.qty}× ${i.title} (${i.pack}) = ₹${i.lineTotal}`).join('\n');
        const msg = `Hi GharTak, please confirm my order (${summary.totalUnits} items, To Pay: ₹${summary.grandTotal}) for ${loc.area} (${loc.pincode}):\n${itemLines}`;
        waLink.href = `https://wa.me/917688927161?text=${encodeURIComponent(msg)}`;
      }

      const onlinePayBtn = rightCol.querySelector('button.w-full.bg-primary');
      if (onlinePayBtn) {
        const priceSpan = onlinePayBtn.querySelector('.font-label-md span:first-child');
        if (priceSpan) priceSpan.textContent = `₹${summary.grandTotal}`;
        onlinePayBtn.disabled = summary.lineItems.length === 0;
        onlinePayBtn.classList.toggle('opacity-50', summary.lineItems.length === 0);
      }
    }
  }

  function wireStaticCartControls() {
    // 1. Add-ons ("Frequently Bought Together")
    const addonCards = document.querySelectorAll('.bg-surface-container-low.rounded-xl .grid.grid-cols-1.sm\\:grid-cols-3 > div');
    addonCards.forEach((card, idx) => {
      const id = ADDON_IDS[idx];
      const btn = card.querySelector('button');
      if (!id || !btn) return;
      btn.addEventListener('click', () => {
        const prod = (window.GHARTAK_PRODUCT_MAP || {})[id];
        window.GharTakStore.addItem(id, 1);
        window.GharTakUI.showToast(`${prod ? prod.shortTitle : 'Add-on'} added to basket`);
      });
    });

    const rightCol = document.querySelector('.lg\\:col-span-5');
    if (!rightCol) return;

    // 2. Tip buttons
    const tipButtons = rightCol.querySelectorAll('.py-space-md.border-b .flex.items-center.gap-space-xs button');
    tipButtons.forEach((btn, idx) => {
      const amt = TIP_AMOUNTS[idx];
      btn.addEventListener('click', () => {
        const current = window.GharTakStore.getTip();
        window.GharTakStore.setTip(current === amt ? 0 : amt);
      });
    });

    // 3. Coupon Apply & Remove
    const couponInput = rightCol.querySelector('input[placeholder*="Coupon"]');
    const applyBtn = couponInput?.closest('.flex.gap-space-xs')?.querySelector('button');
    const removeBtn = rightCol.querySelector('.bg-secondary-container\\/40 button');

    if (applyBtn && couponInput) {
      applyBtn.addEventListener('click', () => {
        const res = window.GharTakStore.applyCoupon(couponInput.value);
        window.GharTakUI.showToast(res.message, res.ok ? 'success' : 'error');
      });
    }
    if (removeBtn) {
      removeBtn.addEventListener('click', () => {
        window.GharTakStore.removeCoupon();
        if (couponInput) couponInput.value = '';
        window.GharTakUI.showToast('Coupon removed', 'info');
      });
    }

    // 4. Online Pay Checkout Modal
    const onlinePayBtn = rightCol.querySelector('button.w-full.bg-primary');
    if (onlinePayBtn) {
      onlinePayBtn.addEventListener('click', openOnlineCheckoutModal);
    }
  }

  function openOnlineCheckoutModal() {
    const summary = window.GharTakStore.getCartSummary();
    if (!summary.lineItems.length) {
      window.GharTakUI.showToast('Add items to your basket first', 'error');
      return;
    }
    const loc = window.GharTakStore.getLocation();

    const modal = window.GharTakUI.openModal({
      title: 'Express Checkout',
      subtitle: `Delivering in ${loc.eta} to ${loc.area} (${loc.pincode})`,
      bodyHtml: `
        <div class="bg-surface-container-low rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div class="font-label-md text-label-md text-on-surface">${summary.totalUnits} Items in Basket</div>
            <div class="font-body-sm text-body-sm text-secondary">Total savings: ₹${summary.totalSavings}</div>
          </div>
          <div class="font-price-lg text-price-lg text-primary">₹${summary.grandTotal}</div>
        </div>
        <div class="space-y-2">
          <div class="font-headline-sm text-headline-sm text-on-surface">Select Payment Method</div>
          <label class="flex items-center justify-between p-3 rounded-xl border border-primary bg-primary/5 cursor-pointer">
            <span class="flex items-center gap-2 font-label-md text-label-md text-on-surface">
              <input type="radio" name="gt-pay-method" value="UPI (GPay / PhonePe / Paytm)" checked class="accent-primary" />
              <span>Instant UPI (GPay / PhonePe / Paytm)</span>
            </span>
            <span class="font-badge-caps text-badge-caps bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded-full">FASTEST</span>
          </label>
          <label class="flex items-center justify-between p-3 rounded-xl border border-surface-container-high hover:bg-surface-container-low cursor-pointer">
            <span class="flex items-center gap-2 font-label-md text-label-md text-on-surface">
              <input type="radio" name="gt-pay-method" value="RuPay / Visa / Mastercard" class="accent-primary" />
              <span>Debit / Credit Card (RuPay, Visa, Mastercard)</span>
            </span>
          </label>
          <label class="flex items-center justify-between p-3 rounded-xl border border-surface-container-high hover:bg-surface-container-low cursor-pointer">
            <span class="flex items-center gap-2 font-label-md text-label-md text-on-surface">
              <input type="radio" name="gt-pay-method" value="Cash / UPI QR on Delivery" class="accent-primary" />
              <span>Pay on Delivery (Cash or Doorstep QR)</span>
            </span>
          </label>
        </div>
        <button type="button" id="gt-confirm-pay" class="w-full bg-primary hover:bg-primary-container text-on-primary py-3.5 rounded-xl font-headline-sm text-headline-sm flex items-center justify-center gap-2 shadow-md">
          <span class="material-symbols-outlined text-[20px]">verified_user</span>
          <span>Confirm &amp; Place Order • ₹${summary.grandTotal}</span>
        </button>
      `
    });

    modal.querySelector('#gt-confirm-pay').addEventListener('click', () => {
      const selected = modal.querySelector('input[name="gt-pay-method"]:checked')?.value || 'UPI';
      const order = window.GharTakStore.placeOrder(selected);
      window.GharTakUI.openModal({
        title: 'Order Placed Successfully! 🎉',
        subtitle: `Order #${order.id} • ${order.paymentMethod}`,
        bodyHtml: `
          <div class="bg-secondary-container/40 text-on-secondary-container rounded-xl p-4 flex items-center gap-3">
            <span class="material-symbols-outlined text-[32px] text-primary">bolt</span>
            <div>
              <div class="font-headline-sm text-headline-sm">Arriving in ${order.etaMins} minutes</div>
              <div class="font-body-sm text-body-sm">Rider ${order.rider} assigned at ${loc.hub || 'Jaipur Hub'}</div>
            </div>
          </div>
          <div class="font-body-md text-body-md text-on-surface-variant">
            Your groceries are being hygienically packed in a zero-plastic cloth bag for delivery to <strong>${order.address}</strong>.
          </div>
          <div class="flex gap-2">
            <button type="button" id="gt-track-placed" class="flex-1 bg-primary text-on-primary py-2.5 rounded-xl font-headline-sm text-headline-sm">Track Order Live</button>
            <a href="index.html" class="flex-1 text-center bg-surface-container hover:bg-surface-container-high text-on-surface py-2.5 rounded-xl font-headline-sm text-headline-sm">Continue Shopping</a>
          </div>
        `
      }).querySelector('#gt-track-placed').addEventListener('click', window.GharTakUI.openTrackOrderModal);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    wireStaticCartControls();
    renderCartPage();
    window.GharTakStore.subscribe(renderCartPage);
  });
})();
