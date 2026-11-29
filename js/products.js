// GharTak All Products Catalog Page Controller
(function () {
  const CARD_IDS = [
    'aashirvaad-atta-5kg',
    'fortune-oil-1l',
    'india-gate-rozzana-5kg',
    'tata-sampann-toor-dal-1kg',
    'amul-pure-ghee-1l',
    'maggi-12-pack',
    'shimla-apples-1kg',
    'fresh-coriander-200g',
    'haldiram-bhujia-400g',
    'surf-excel-1kg',
    'dettol-handwash-1500ml',
    'epigamia-yogurt-100g'
  ];

  const CATEGORY_LABEL_TO_KEY = {
    'Atta, Rice & Dal': 'atta-rice-dal',
    'Edible Oils & Ghee': 'oils-ghee',
    'Fruits & Vegetables': 'fruits-veg',
    'Dairy & Breakfast': 'dairy-breakfast',
    'Masalas & Spices': 'masalas-spices',
    'Snacks & Munchies': 'snacks-munchies',
    'Household & Cleaning': 'household-cleaning'
  };

  const CHIP_TO_FILTER = [
    { key: 'all', type: 'all' },
    { key: 'atta-flours', type: 'subCategory' },
    { key: 'rice-grains', type: 'subCategory' },
    { key: 'dals-pulses', type: 'subCategory' },
    { key: 'oils-ghee', type: 'category' },
    { key: 'fruits-veg', type: 'category' }
  ];

  let state = {
    chip: { key: 'all', type: 'all' },
    categories: new Set(),
    brands: new Set(),
    expressOnly: true,
    inStockOnly: true,
    vegOnly: true,
    organicOnly: false,
    glutenFreeOnly: false,
    minDiscount: 0,
    minPrice: 10,
    maxPrice: 2000,
    searchQuery: '',
    sort: 'popularity'
  };

  function getCardActionSlot(card) {
    // Bottom action row right-hand element (button or active stepper div)
    const rows = card.querySelectorAll('.p-space-sm > div');
    const bottomRow = rows[rows.length - 1];
    if (!bottomRow) return null;
    return bottomRow.lastElementChild;
  }

  function renderCardStepper(card, productId) {
    const prod = (window.GHARTAK_PRODUCT_MAP || {})[productId];
    if (!prod) return;
    let slot = card.querySelector('.gt-card-stepper');
    if (!slot) {
      const existing = getCardActionSlot(card);
      if (!existing) return;
      slot = document.createElement('div');
      slot.className = 'gt-card-stepper';
      existing.replaceWith(slot);
    }

    // Check variant select if present (e.g. Aashirvaad 5kg vs 10kg)
    const select = card.querySelector('select');
    let variantLabel = prod.pack;
    let price = prod.price;
    let mrp = prod.mrp;
    if (select && select.selectedIndex === 1 && productId === 'aashirvaad-atta-5kg') {
      variantLabel = '10 kg';
      price = 540;
      mrp = 610;
    }

    const cartEntry = window.GharTakStore.getCart().find(
      item => item.id === productId && (select ? item.variantLabel === variantLabel : true)
    );
    const qty = cartEntry ? cartEntry.qty : 0;

    if (qty > 0) {
      slot.innerHTML = `
        <div class="h-9 px-2 bg-primary text-on-primary rounded-lg flex items-center gap-2 shadow-xs">
          <button type="button" data-action="dec" aria-label="Decrease quantity" class="w-6 h-6 flex items-center justify-center font-bold text-base hover:bg-primary-container rounded transition-colors">−</button>
          <span class="font-label-md text-label-md px-1">${qty}</span>
          <button type="button" data-action="inc" aria-label="Increase quantity" class="w-6 h-6 flex items-center justify-center font-bold text-base hover:bg-primary-container rounded transition-colors">+</button>
        </div>
      `;
      slot.querySelector('[data-action="dec"]').addEventListener('click', e => {
        e.stopPropagation();
        window.GharTakStore.decrement(productId, select ? variantLabel : null);
      });
      slot.querySelector('[data-action="inc"]').addEventListener('click', e => {
        e.stopPropagation();
        window.GharTakStore.increment(productId, select ? variantLabel : null);
      });
    } else {
      slot.innerHTML = `
        <button type="button" data-action="add" class="h-9 px-3.5 bg-surface-container-lowest text-primary border border-primary hover:bg-primary hover:text-on-primary font-headline-sm text-headline-sm rounded-lg transition-all flex items-center gap-1 active:scale-95">
          <span class="material-symbols-outlined text-[16px]">add</span>
          <span>ADD</span>
        </button>
      `;
      slot.querySelector('[data-action="add"]').addEventListener('click', e => {
        e.stopPropagation();
        window.GharTakStore.addItem(productId, 1, select ? { variantLabel, pack: variantLabel, price, mrp } : null);
        window.GharTakUI.showToast(`${prod.shortTitle} added to basket`);
      });
    }
  }

  function renderAllCardSteppers() {
    const grid = document.getElementById('productGrid');
    if (!grid) return;
    [...grid.children].forEach(card => {
      if (card.dataset.productId) renderCardStepper(card, card.dataset.productId);
    });
  }

  function initCards() {
    const grid = document.getElementById('productGrid');
    if (!grid) return;
    [...grid.children].forEach((card, idx) => {
      const id = CARD_IDS[idx];
      const prod = (window.GHARTAK_PRODUCT_MAP || {})[id];
      if (!id || !prod) return;
      card.dataset.productId = id;
      card.dataset.order = String(idx);

      // Click image or title -> product details
      const img = card.querySelector('img');
      const title = card.querySelector('h3');
      [img, title].forEach(el => {
        if (!el) return;
        el.style.cursor = 'pointer';
        el.addEventListener('click', () => {
          window.location.href = `product.html?id=${encodeURIComponent(id)}`;
        });
      });

      // Handle variant select on card 1 (Aashirvaad Atta)
      const select = card.querySelector('select');
      if (select && id === 'aashirvaad-atta-5kg') {
        select.addEventListener('change', () => {
          const is10kg = select.selectedIndex === 1;
          const priceEl = card.querySelector('.font-price-md');
          const mrpEl = card.querySelector('.font-price-strikethrough');
          const saveEl = card.querySelector('.text-secondary.font-semibold');
          if (priceEl) priceEl.textContent = is10kg ? '₹540' : '₹280';
          if (mrpEl) mrpEl.textContent = is10kg ? '₹610' : '₹310';
          if (saveEl) saveEl.textContent = is10kg ? 'Save ₹70' : 'Save ₹30';
          renderCardStepper(card, id);
        });
      }
    });
  }

  function applyFiltersAndSort() {
    const grid = document.getElementById('productGrid');
    if (!grid) return;
    const cards = [...grid.children];
    let visibleCount = 0;

    cards.forEach(card => {
      const prod = (window.GHARTAK_PRODUCT_MAP || {})[card.dataset.productId];
      if (!prod) return;

      let show = true;

      if (state.chip.type === 'category' && prod.category !== state.chip.key) show = false;
      if (state.chip.type === 'subCategory' && prod.subCategory !== state.chip.key) show = false;

      if (state.categories.size > 0 && !state.categories.has(prod.category)) show = false;
      if (state.brands.size > 0) {
        const brandMatch = [...state.brands].some(
          b => prod.brand.toLowerCase().includes(b.toLowerCase()) || prod.brandFull.toLowerCase().includes(b.toLowerCase())
        );
        if (!brandMatch) show = false;
      }

      if (state.expressOnly && !prod.express) show = false;
      if (state.inStockOnly && !prod.inStock) show = false;
      if (state.vegOnly && !prod.vegetarian) show = false;
      if (state.organicOnly && !prod.organic) show = false;
      if (state.glutenFreeOnly && !prod.glutenFree) show = false;

      if (prod.price < state.minPrice || prod.price > state.maxPrice) show = false;

      const discPct = Math.round(((prod.mrp - prod.price) / prod.mrp) * 100);
      if (discPct < state.minDiscount) show = false;

      if (state.searchQuery) {
        const q = state.searchQuery.toLowerCase();
        const hay = `${prod.title} ${prod.brand} ${prod.brandFull} ${prod.category} ${prod.pack}`.toLowerCase();
        if (!hay.includes(q)) show = false;
      }

      card.classList.toggle('hidden', !show);
      if (show) visibleCount++;
    });

    // Sort cards
    cards.sort((a, b) => {
      const pa = window.GHARTAK_PRODUCT_MAP[a.dataset.productId];
      const pb = window.GHARTAK_PRODUCT_MAP[b.dataset.productId];
      if (!pa || !pb) return 0;
      if (state.sort === 'price-low') return pa.price - pb.price;
      if (state.sort === 'price-high') return pb.price - pa.price;
      if (state.sort === 'discount') {
        const da = (pa.mrp - pa.price) / pa.mrp;
        const db = (pb.mrp - pb.price) / pb.mrp;
        return db - da;
      }
      if (state.sort === 'rating') return pb.rating - pa.rating;
      if (state.sort === 'newest') return Number(b.dataset.order) - Number(a.dataset.order);
      return pb.popularity - pa.popularity;
    });
    cards.forEach(c => grid.appendChild(c));

    // Empty state message
    let emptyEl = document.getElementById('gt-empty-catalog');
    if (visibleCount === 0) {
      if (!emptyEl) {
        emptyEl = document.createElement('div');
        emptyEl.id = 'gt-empty-catalog';
        emptyEl.className = 'col-span-full bg-surface-container-lowest rounded-2xl p-8 text-center shadow-sm';
        emptyEl.innerHTML = `
          <span class="material-symbols-outlined text-[48px] text-outline">search_off</span>
          <h3 class="font-headline-md text-headline-md text-on-surface mt-2">No groceries matched your filters</h3>
          <p class="font-body-md text-body-md text-on-surface-variant mt-1">Try broadening your price range or clearing category/brand filters.</p>
          <button type="button" id="gt-empty-reset" class="mt-4 px-5 py-2 bg-primary text-on-primary rounded-full font-label-md text-label-md">Reset All Filters</button>
        `;
        grid.appendChild(emptyEl);
        emptyEl.querySelector('#gt-empty-reset').addEventListener('click', resetAllFilters);
      }
    } else if (emptyEl) {
      emptyEl.remove();
    }

    // Update counter badges
    const countBadges = document.querySelectorAll('h1 + span, .max-w-sm span.font-label-md');
    if (countBadges[0]) countBadges[0].textContent = `Showing ${visibleCount} ${visibleCount === 1 ? 'item' : 'items'}`;
    if (countBadges[1]) countBadges[1].textContent = `Showing ${visibleCount} of 12 items`;

    renderActiveFilterPills();
  }

  function renderActiveFilterPills() {
    const bar = document.querySelector('.lg\\:col-span-9 > .flex.flex-wrap.items-center');
    if (!bar) return;

    const pills = [];
    if (state.chip.type !== 'all') {
      pills.push({ label: `Aisle: ${state.chip.key.replace(/-/g, ' ')}`, clear: () => selectChip(0) });
    }
    if (state.expressOnly) {
      pills.push({ label: '⚡ 15-30 Mins', clear: () => { state.expressOnly = false; syncSidebarInputs(); applyFiltersAndSort(); } });
    }
    if (state.categories.size > 0) {
      pills.push({ label: `Categories (${state.categories.size})`, clear: () => { state.categories.clear(); syncSidebarInputs(); applyFiltersAndSort(); } });
    }
    if (state.brands.size > 0) {
      pills.push({ label: `Brand: ${[...state.brands].join(', ')}`, clear: () => { state.brands.clear(); syncSidebarInputs(); applyFiltersAndSort(); } });
    }
    if (state.searchQuery) {
      pills.push({ label: `Search: "${state.searchQuery}"`, clear: () => { state.searchQuery = ''; applyFiltersAndSort(); } });
    }
    if (state.minDiscount > 0) {
      pills.push({ label: `${state.minDiscount}%+ OFF`, clear: () => { state.minDiscount = 0; syncSidebarInputs(); applyFiltersAndSort(); } });
    }

    bar.innerHTML = `<span class="font-label-sm text-label-sm text-on-surface-variant mr-1">Active Filters:</span>`;
    pills.forEach(p => {
      const chip = document.createElement('span');
      chip.className = 'inline-flex items-center gap-1 bg-surface-container-high text-on-surface px-space-sm py-1 rounded-full font-label-sm text-label-sm';
      chip.innerHTML = `<span>${p.label}</span><button type="button" class="material-symbols-outlined text-[14px] text-outline hover:text-on-surface">close</button>`;
      chip.querySelector('button').addEventListener('click', p.clear);
      bar.appendChild(chip);
    });

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'font-label-sm text-label-sm text-primary hover:underline ml-1';
    resetBtn.textContent = 'Reset';
    resetBtn.addEventListener('click', resetAllFilters);
    bar.appendChild(resetBtn);
  }

  function syncSidebarInputs() {
    const sidebar = document.getElementById('filterSidebar');
    if (!sidebar) return;

    // Toggles (Express & In Stock)
    const toggles = sidebar.querySelectorAll('input.sr-only.peer');
    if (toggles[0]) toggles[0].checked = state.expressOnly;
    if (toggles[1]) toggles[1].checked = state.inStockOnly;

    // Category checkboxes
    sidebar.querySelectorAll('label').forEach(lbl => {
      const txt = (lbl.querySelector('span:last-child')?.textContent || lbl.textContent || '').trim();
      const cb = lbl.querySelector('input[type="checkbox"]');
      if (!cb) return;
      for (const [labelName, catKey] of Object.entries(CATEGORY_LABEL_TO_KEY)) {
        if (txt.includes(labelName)) {
          cb.checked = state.categories.has(catKey);
          return;
        }
      }
      if (txt.includes('100% Vegetarian')) cb.checked = state.vegOnly;
      else if (txt.includes('Organic Certified')) cb.checked = state.organicOnly;
      else if (txt.includes('Gluten-Free')) cb.checked = state.glutenFreeOnly;
      else if (!lbl.closest('.sr-only')) {
        // Brand checkbox
        const brandName = lbl.querySelector('span > span')?.textContent?.trim();
        if (brandName) cb.checked = state.brands.has(brandName);
      }
    });

    // Price inputs
    const range = sidebar.querySelector('input[type="range"]');
    const numInputs = sidebar.querySelectorAll('input[type="number"]');
    if (range) range.value = String(state.maxPrice);
    if (numInputs[0]) numInputs[0].value = String(state.minPrice);
    if (numInputs[1]) numInputs[1].value = String(state.maxPrice);
    const priceLabel = sidebar.querySelector('.text-primary.font-semibold');
    if (priceLabel) priceLabel.textContent = `₹${state.minPrice} - ₹${state.maxPrice.toLocaleString('en-IN')}`;

    // Discount radios
    sidebar.querySelectorAll('input[name="discount"]').forEach((r, idx) => {
      const target = (idx + 1) * 10;
      r.checked = state.minDiscount === target;
    });
  }

  function resetAllFilters() {
    state.chip = { key: 'all', type: 'all' };
    state.categories.clear();
    state.brands.clear();
    state.expressOnly = true;
    state.inStockOnly = true;
    state.vegOnly = true;
    state.organicOnly = false;
    state.glutenFreeOnly = false;
    state.minDiscount = 0;
    state.minPrice = 10;
    state.maxPrice = 2000;
    state.searchQuery = '';
    selectChip(0, false);
    syncSidebarInputs();
    applyFiltersAndSort();
  }

  function selectChip(idx, shouldApply = true) {
    const chipBar = document.querySelector('.mt-space-md.pt-space-sm.flex.items-center');
    if (!chipBar) return;
    const buttons = [...chipBar.querySelectorAll('button')];
    buttons.forEach((b, i) => {
      if (i === idx) {
        b.className = 'shrink-0 bg-primary text-on-primary font-label-md text-label-md px-space-md py-1.5 rounded-full shadow-sm hover:bg-primary-container transition-colors flex items-center gap-1.5';
      } else {
        b.className = 'shrink-0 bg-surface-container text-on-surface font-label-md text-label-md px-space-md py-1.5 rounded-full hover:bg-surface-container-high transition-colors flex items-center gap-1.5';
      }
    });
    state.chip = CHIP_TO_FILTER[idx] || { key: 'all', type: 'all' };
    if (shouldApply) applyFiltersAndSort();
  }

  function wireControls() {
    // Category chips
    const chipBar = document.querySelector('.mt-space-md.pt-space-sm.flex.items-center');
    if (chipBar) {
      chipBar.querySelectorAll('button').forEach((btn, idx) => {
        btn.addEventListener('click', () => selectChip(idx, true));
      });
    }

    // Sort select
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        state.sort = sortSelect.value;
        applyFiltersAndSort();
      });
    }

    // Sidebar controls
    const sidebar = document.getElementById('filterSidebar');
    if (sidebar) {
      const resetBtn = document.getElementById('resetFilters');
      if (resetBtn) resetBtn.addEventListener('click', resetAllFilters);

      const toggles = sidebar.querySelectorAll('input.sr-only.peer');
      if (toggles[0]) {
        toggles[0].addEventListener('change', () => {
          state.expressOnly = toggles[0].checked;
          applyFiltersAndSort();
        });
      }
      if (toggles[1]) {
        toggles[1].addEventListener('change', () => {
          state.inStockOnly = toggles[1].checked;
          applyFiltersAndSort();
        });
      }

      sidebar.querySelectorAll('label').forEach(lbl => {
        const cb = lbl.querySelector('input[type="checkbox"]');
        if (!cb || cb.classList.contains('sr-only')) return;
        const text = lbl.textContent.trim();

        let matchedCat = null;
        for (const [labelName, catKey] of Object.entries(CATEGORY_LABEL_TO_KEY)) {
          if (text.includes(labelName)) matchedCat = catKey;
        }

        cb.addEventListener('change', () => {
          if (matchedCat) {
            if (cb.checked) state.categories.add(matchedCat);
            else state.categories.delete(matchedCat);
          } else if (text.includes('100% Vegetarian')) {
            state.vegOnly = cb.checked;
          } else if (text.includes('Organic Certified')) {
            state.organicOnly = cb.checked;
          } else if (text.includes('Gluten-Free')) {
            state.glutenFreeOnly = cb.checked;
          } else {
            const brandName = lbl.querySelector('span > span')?.textContent?.trim();
            if (brandName) {
              if (cb.checked) state.brands.add(brandName);
              else state.brands.delete(brandName);
            }
          }
          applyFiltersAndSort();
        });
      });

      // Brand search filter
      const brandSearch = sidebar.querySelector('input[placeholder="Search brands..."]');
      if (brandSearch) {
        brandSearch.addEventListener('input', () => {
          const q = brandSearch.value.trim().toLowerCase();
          const list = brandSearch.closest('div').nextElementSibling;
          if (!list) return;
          list.querySelectorAll('label').forEach(lbl => {
            lbl.classList.toggle('hidden', q && !lbl.textContent.toLowerCase().includes(q));
          });
        });
      }

      // Price range slider & number inputs
      const range = sidebar.querySelector('input[type="range"]');
      const numInputs = sidebar.querySelectorAll('input[type="number"]');
      const updatePrice = (minVal, maxVal) => {
        state.minPrice = Math.max(0, Number(minVal) || 0);
        state.maxPrice = Math.max(state.minPrice, Number(maxVal) || 2000);
        syncSidebarInputs();
        applyFiltersAndSort();
      };
      if (range) {
        range.addEventListener('input', () => updatePrice(state.minPrice, range.value));
      }
      if (numInputs[0]) {
        numInputs[0].addEventListener('change', () => updatePrice(numInputs[0].value, state.maxPrice));
      }
      if (numInputs[1]) {
        numInputs[1].addEventListener('change', () => updatePrice(state.minPrice, numInputs[1].value));
      }

      // Discount radios
      sidebar.querySelectorAll('input[name="discount"]').forEach((r, idx) => {
        r.addEventListener('change', () => {
          state.minDiscount = (idx + 1) * 10;
          applyFiltersAndSort();
        });
      });
    }

    // Load More / Pagination friendly feedback
    const loadMoreBtn = document.querySelector('.mt-space-xl button.rounded-full');
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => {
        window.GharTakUI.showToast('All 12 active dark-store catalog items are shown!', 'info');
      });
    }
  }

  function applyUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('category');
    const sort = params.get('sort');
    const q = params.get('q');

    if (cat) {
      const chipIdx = CHIP_TO_FILTER.findIndex(c => c.key === cat);
      if (chipIdx >= 0) {
        selectChip(chipIdx, false);
      } else {
        state.categories.add(cat);
      }
    }
    if (sort) {
      state.sort = sort;
      const sortSelect = document.getElementById('sortSelect');
      if (sortSelect) sortSelect.value = sort;
    }
    if (q) {
      state.searchQuery = q;
      const searchInput = document.querySelector('header input[type="text"]');
      if (searchInput) searchInput.value = q;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCards();
    wireControls();
    applyUrlParams();
    syncSidebarInputs();
    applyFiltersAndSort();
    renderAllCardSteppers();
    window.GharTakStore.subscribe(renderAllCardSteppers);
  });
})();
