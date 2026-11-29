// GharTak Home Page Interactive Controller
(function () {
  const HOME_STEPPER_IDS = [
    { stepperId: 'stepper-prod-1', productId: 'aashirvaad-atta-5kg' },
    { stepperId: 'stepper-prod-2', productId: 'tata-salt-1kg' },
    { stepperId: 'stepper-prod-3', productId: 'amul-taaza-milk-500ml' },
    { stepperId: 'stepper-prod-4', productId: 'fortune-oil-1l' },
    { stepperId: 'stepper-prod-5', productId: 'india-gate-rice-5kg' },
    { stepperId: 'stepper-prod-6', productId: 'maggi-4-pack' },
    { stepperId: 'stepper-prod-7', productId: 'mother-dairy-dahi-400g' },
    { stepperId: 'stepper-prod-8', productId: 'fresh-tomatoes-1kg' }
  ];

  const CATEGORY_CARD_LINKS = [
    'products.html?category=fruits-veg',
    'products.html?category=dairy-breakfast',
    'products.html?category=atta-rice-dal',
    'products.html?category=oils-ghee',
    'products.html?category=snacks-munchies',
    'products.html',
    'products.html',
    'products.html?category=household-cleaning',
    'products.html?category=household-cleaning',
    'products.html'
  ];

  function renderHomeSteppers() {
    HOME_STEPPER_IDS.forEach(({ stepperId, productId }) => {
      const container = document.getElementById(stepperId);
      const prod = (window.GHARTAK_PRODUCT_MAP || {})[productId];
      if (!container || !prod) return;

      const qty = window.GharTakStore.getItemQty(productId);
      if (qty > 0) {
        container.innerHTML = `
          <div class="flex items-center bg-primary text-on-primary rounded-lg px-1 py-1 gap-2 shadow-sm">
            <button type="button" data-action="dec" class="w-6 h-6 flex items-center justify-center hover:bg-primary-container rounded transition-colors">
              <span class="material-symbols-outlined text-[16px]">remove</span>
            </button>
            <span class="font-label-md text-label-md px-1">${qty}</span>
            <button type="button" data-action="inc" class="w-6 h-6 flex items-center justify-center hover:bg-primary-container rounded transition-colors">
              <span class="material-symbols-outlined text-[16px]">add</span>
            </button>
          </div>
        `;
        container.querySelector('[data-action="dec"]').addEventListener('click', e => {
          e.stopPropagation();
          window.GharTakStore.decrement(productId);
        });
        container.querySelector('[data-action="inc"]').addEventListener('click', e => {
          e.stopPropagation();
          window.GharTakStore.increment(productId);
        });
      } else {
        container.innerHTML = `
          <button type="button" data-action="add" class="px-space-md py-1.5 rounded-lg bg-surface-container-lowest text-primary border border-primary/20 font-headline-sm text-headline-sm shadow-sm hover:bg-primary hover:text-on-primary transition-colors flex items-center gap-1">
            <span>ADD</span>
            <span class="material-symbols-outlined text-[16px]">add</span>
          </button>
        `;
        container.querySelector('[data-action="add"]').addEventListener('click', e => {
          e.stopPropagation();
          window.GharTakStore.addItem(productId, 1);
          window.GharTakUI.showToast(`${prod.shortTitle} added to basket`);
        });
      }
    });
  }

  function wireProductLinks() {
    HOME_STEPPER_IDS.forEach(({ stepperId, productId }) => {
      const stepper = document.getElementById(stepperId);
      if (!stepper) return;
      const card = stepper.closest('.group');
      if (!card) return;
      card.dataset.productId = productId;
      const prod = (window.GHARTAK_PRODUCT_MAP || {})[productId];
      if (prod) card.dataset.homeGroup = prod.homeGroup || 'staples';

      const img = card.querySelector('img');
      const title = card.querySelector('h3');
      [img, title].forEach(el => {
        if (!el) return;
        el.style.cursor = 'pointer';
        el.addEventListener('click', () => {
          window.location.href = `product.html?id=${encodeURIComponent(productId)}`;
        });
      });
    });
  }

  function wireCategoryGridLinks() {
    const grid = document.querySelector('#category-grid .grid');
    if (grid) {
      grid.querySelectorAll('a').forEach((card, idx) => {
        if (CATEGORY_CARD_LINKS[idx]) {
          card.setAttribute('href', CATEGORY_CARD_LINKS[idx]);
        }
      });
    }
    const viewAll = document.querySelector('#category-grid a[href="#"]');
    if (viewAll) viewAll.setAttribute('href', 'products.html');
  }

  function wireFeaturedTabs() {
    const section = document.getElementById('featured-products');
    if (!section) return;
    const tabGroup = section.querySelector('.bg-surface-container-low.p-1.rounded-xl');
    if (!tabGroup) return;
    const buttons = [...tabGroup.querySelectorAll('button')];
    const cards = [...section.querySelectorAll('.grid > div[data-product-id]')];

    const filterMap = ['all', 'veggies', 'dairy'];
    buttons.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => {
          b.className = 'text-on-surface-variant font-label-md text-label-md px-space-md py-1.5 rounded-lg hover:text-on-surface';
        });
        btn.className = 'bg-primary text-on-primary font-label-md text-label-md px-space-md py-1.5 rounded-lg shadow-sm';

        const target = filterMap[idx] || 'all';
        cards.forEach(card => {
          if (target === 'all') {
            card.classList.remove('hidden');
          } else {
            const match = card.dataset.homeGroup === target;
            card.classList.toggle('hidden', !match);
          }
        });
      });
    });
  }

  function wireMiscHomeActions() {
    // Dynamic delivery slot time (now + 25 mins)
    const now = new Date();
    now.setMinutes(now.getMinutes() + 25);
    const hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const slotEl = document.getElementById('delivery-slot-time');
    if (slotEl) {
      slotEl.innerText = `${formattedHours}:${minutes} ${ampm}`;
    }

    // SMS link button
    document.querySelectorAll('div.cursor-pointer').forEach(el => {
      if ((el.textContent || '').includes('Get Link via SMS')) {
        el.addEventListener('click', () => {
          window.GharTakUI.showToast('App download link sent via SMS!', 'info');
        });
      }
    });
  }

  // Expose promo & newsletter handlers expected by Stitch HTML attributes
  window.copyPromoCode = function (code, buttonEl) {
    navigator.clipboard?.writeText(code).catch(() => {});
    if (buttonEl) {
      const oldText = buttonEl.innerText;
      buttonEl.innerText = 'Copied!';
      buttonEl.classList.add('bg-secondary', 'text-on-secondary');
      setTimeout(() => {
        buttonEl.innerText = oldText;
        buttonEl.classList.remove('bg-secondary', 'text-on-secondary');
      }, 2000);
    }
    window.GharTakUI.showToast(`Coupon ${code} copied! Apply it in Cart.`);
  };

  window.handleNewsletterSubmit = function (e) {
    e.preventDefault();
    const feedback = document.getElementById('newsletter-feedback');
    const input = document.getElementById('newsletter-input');
    if (feedback && input) {
      feedback.classList.remove('hidden');
      input.value = '';
      window.GharTakUI.showToast('Promo code GHAR50 unlocked!');
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    wireProductLinks();
    wireCategoryGridLinks();
    wireFeaturedTabs();
    wireMiscHomeActions();
    renderHomeSteppers();
    window.GharTakStore.subscribe(renderHomeSteppers);
  });
})();
