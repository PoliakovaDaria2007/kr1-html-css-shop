/**
 * ShopProject JS — полный комплект для стиля «Леонардо»
 * Включает: аккордеон, модальные окна, избранное, поиск, чат, анимации, корзину,
 * тёмную тему, уведомления и функцию go.
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================
  // 0. ТОСТЫ (УВЕДОМЛЕНИЯ) — ДОБАВЛЕНО
  // ==========================================================
  function showToast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('toast--hide');
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }

  // Делаем showToast доступной глобально (для других скриптов и onclick)
  window.showToast = showToast;

  // ==========================================================
  // 0.1. ПЕРЕКЛЮЧЕНИЕ ТЕМЫ — ДОБАВЛЕНО
  // ==========================================================
  (function initTheme() {
    const THEME_KEY = 'leonardo_theme';
    const toggle = document.getElementById('theme-toggle');
    const saved = localStorage.getItem(THEME_KEY);

    if (saved === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    }

    if (toggle) {
      toggle.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if (isDark) {
          document.documentElement.removeAttribute('data-theme');
          localStorage.setItem(THEME_KEY, 'light');
          showToast('Светлая тема включена', 'info');
        } else {
          document.documentElement.setAttribute('data-theme', 'dark');
          localStorage.setItem(THEME_KEY, 'dark');
          showToast('Тёмная тема включена', 'info');
        }
      });
    }
  })();

  // ==========================================================
  // 1. АККОРДЕОН
  // ==========================================================
  const accordions = document.querySelectorAll('.accordion');
  accordions.forEach(accordion => {
    const headers = accordion.querySelectorAll('.accordion__header');
    headers.forEach(header => {
      header.addEventListener('click', () => {
        const item = header.closest('.accordion__item');
        const isOpen = item.classList.contains('open');

        accordion.querySelectorAll('.accordion__item').forEach(el => {
          el.classList.remove('open');
          el.querySelector('.accordion__content').style.maxHeight = null;
          el.querySelector('.accordion__header').setAttribute('aria-expanded', 'false');
        });

        if (!isOpen) {
          item.classList.add('open');
          const content = item.querySelector('.accordion__content');
          content.style.maxHeight = content.scrollHeight + 'px';
          header.setAttribute('aria-expanded', 'true');
        }
      });
    });
  });

  // ==========================================================
  // 2. МОДАЛЬНОЕ ОКНО С ПОДРОБНОСТЯМИ О ТОВАРЕ
  // ==========================================================
  const productDialog = document.getElementById('product-dialog');

  if (productDialog) {
    const closeProductBtn = document.getElementById('close-product-dialog');
    const openOrderFromProductBtn = document.getElementById('open-order-from-product');
    const actionButtons = document.querySelectorAll('.product-card__button');
    let currentProductTitle = '';
    let currentProductData = null;

    actionButtons.forEach(button => {
      button.addEventListener('click', () => {
        const action = button.dataset.action;

        if (action === 'details') {
          const titleEl = document.getElementById('product-title');
          const priceEl = document.getElementById('product-price');
          const descEl = document.getElementById('product-desc');
          const imgEl = document.getElementById('product-image');
          const catEl = document.getElementById('product-category');
          const stockEl = document.getElementById('product-stock');

          if (titleEl) titleEl.textContent = button.dataset.title || '';
          if (priceEl) priceEl.textContent = button.dataset.price ? `${button.dataset.price} ₽` : '';
          if (descEl) descEl.textContent = button.dataset.desc || '';
          if (catEl) catEl.textContent = button.dataset.category || '—';
          if (stockEl) stockEl.textContent = button.dataset.stock || 'В наличии';

          if (imgEl) {
            imgEl.src = button.dataset.image || 'images/default.jpg';
            imgEl.alt = button.dataset.title ? `${button.dataset.title} — изображение товара` : 'Изображение товара';
          }

          currentProductTitle = button.dataset.title || '';
          currentProductData = {
            id: button.dataset.id || ('product-' + currentProductTitle.replace(/\s+/g, '-').toLowerCase()),
            name: button.dataset.title || '',
            price: Number(button.dataset.price || 0),
            image: button.dataset.image || ''
          };

          productDialog.showModal();

          setTimeout(() => {
            const firstFocusable = productDialog.querySelector('button, input, [tabindex]:not([tabindex="-1"])');
            if (firstFocusable) firstFocusable.focus();
          }, 100);
        }
      });
    });

    if (closeProductBtn) {
      closeProductBtn.addEventListener('click', () => productDialog.close());
    }

    productDialog.addEventListener('click', (event) => {
      if (event.target === productDialog) {
        productDialog.close();
      }
    });

    productDialog.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        productDialog.close();
      }
    });

    if (openOrderFromProductBtn) {
      openOrderFromProductBtn.addEventListener('click', () => {
        productDialog.close();
        const orderDialogEl = document.getElementById('order-dialog');
        const selectedProductInput = document.getElementById('selected-product');

        if (orderDialogEl && selectedProductInput) {
          selectedProductInput.value = currentProductTitle;
          orderDialogEl.showModal();
        }
      });
    }

    // Кнопка «В корзину» в диалоге товара
    const addToCartDialogBtn = document.getElementById('add-to-cart-dialog');
    if (addToCartDialogBtn) {
      addToCartDialogBtn.addEventListener('click', () => {
        if (!currentProductData) return;
        addToCart(currentProductData);
        showToast(`«${currentProductData.name}» добавлен в корзину`, 'success');
        addToCartDialogBtn.textContent = 'Добавлено ✓';
        setTimeout(() => { addToCartDialogBtn.textContent = 'В корзину'; }, 1200);
      });
    }
  }

  // ==========================================================
  // 3. ФОРМА ЗАКАЗА
  // ==========================================================
  const orderDialog = document.getElementById('order-dialog');
  const orderForm = document.getElementById('order-form');
  const successMessage = document.getElementById('success-message');

  if (orderDialog && orderForm && successMessage) {
    const orderButtons = document.querySelectorAll('.product-card__button[data-action="order"]');
    const closeDialogButton = document.getElementById('close-order-dialog');
    const selectedProductInput = document.getElementById('selected-product');

    orderButtons.forEach(button => {
      button.addEventListener('click', () => {
        if (selectedProductInput) {
          selectedProductInput.value = button.dataset.title || '';
        }
        orderDialog.showModal();

        setTimeout(() => {
          const firstInput = orderDialog.querySelector('input[type="text"], input[type="tel"], textarea');
          if (firstInput) firstInput.focus();
        }, 100);
      });
    });

    if (closeDialogButton) {
      closeDialogButton.addEventListener('click', () => orderDialog.close());
    }

    orderForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const agreement = document.getElementById('order-agreement');
      if (agreement && !agreement.checked) {
        agreement.reportValidity();
        return;
      }

      successMessage.hidden = false;
      orderForm.reset();

      setTimeout(() => {
        successMessage.hidden = true;
        orderDialog.close();
      }, 2000);
    });

    orderDialog.addEventListener('click', (event) => {
      if (event.target === orderDialog) {
        orderDialog.close();
      }
    });

    orderDialog.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        orderDialog.close();
      }
    });

    orderDialog.addEventListener('close', () => {
      successMessage.hidden = true;
    });
  }

  // ==========================================================
  // 4. ИЗБРАННОЕ (localStorage)
  // ==========================================================
  (function () {
    const KEY = 'leonardo_favorites';
    const countEl = document.getElementById('favorites-count');

    function getFavorites() {
      try {
        const data = localStorage.getItem(KEY);
        return data ? JSON.parse(data) : [];
      } catch {
        return [];
      }
    }

    function saveFavorites(list) {
      localStorage.setItem(KEY, JSON.stringify(list));
      updateCount();
    }

    function updateCount() {
      if (countEl) countEl.textContent = getFavorites().length;
    }

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-favorite]');
      if (!btn) return;
      e.preventDefault();

      const title = btn.dataset.favorite;
      const list = getFavorites();
      const index = list.findIndex(item => item.title === title);

      if (index === -1) {
        list.push({
          title,
          price: btn.dataset.price || '',
          image: btn.dataset.image || ''
        });
        btn.classList.add('is-favorite');
        btn.textContent = '♥';
        btn.setAttribute('aria-pressed', 'true');
        showToast(`«${title}» добавлен в избранное`, 'info');
      } else {
        list.splice(index, 1);
        btn.classList.remove('is-favorite');
        btn.textContent = '♡';
        btn.setAttribute('aria-pressed', 'false');
        showToast(`«${title}» удалён из избранного`, 'warning');
      }

      saveFavorites(list);
    });

    document.querySelectorAll('[data-favorite]').forEach(btn => {
      const list = getFavorites();
      if (list.some(item => item.title === btn.dataset.favorite)) {
        btn.classList.add('is-favorite');
        btn.textContent = '♥';
        btn.setAttribute('aria-pressed', 'true');
      } else {
        btn.classList.remove('is-favorite');
        btn.textContent = '♡';
        btn.setAttribute('aria-pressed', 'false');
      }
    });

    updateCount();
  })();

  // ==========================================================
  // 5. ВИДЖЕТ ЧАТА
  // ==========================================================
  (function () {
    const widget = document.getElementById('chat-widget');
    if (!widget) return;

    const toggle = document.getElementById('chat-toggle');
    const panel = document.getElementById('chat-panel');
    const closeBtn = document.getElementById('chat-close');
    const form = document.getElementById('chat-form');
    const input = document.getElementById('chat-input');
    const messages = document.getElementById('chat-messages');

    if (!toggle || !panel || !closeBtn || !form || !input || !messages) return;

    toggle.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      if (!panel.hidden && input) input.focus();
    });

    closeBtn.addEventListener('click', () => {
      panel.hidden = true;
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;

      const userMsg = document.createElement('p');
      userMsg.className = 'chat-widget__message chat-widget__message--user';
      userMsg.textContent = text;
      messages.appendChild(userMsg);

      input.value = '';
      messages.scrollTop = messages.scrollHeight;

      setTimeout(() => {
        const botMsg = document.createElement('p');
        botMsg.className = 'chat-widget__message chat-widget__message--bot';
        botMsg.textContent = 'Спасибо за сообщение! Консультант скоро ответит.';
        messages.appendChild(botMsg);
        messages.scrollTop = messages.scrollHeight;
      }, 800);
    });
  })();

  // ==========================================================
  // 6. ПОИСК ВНУТРИ КАТЕГОРИИ
  // ==========================================================
  (function () {
    const form = document.querySelector('.site-search');
    if (!form) return;

    const input = form.querySelector('input[name="q"]');
    const cards = document.querySelectorAll('.products-grid .product-card');
    if (!input || !cards.length) return;

    const search = (query) => {
      const q = query.trim().toLowerCase();
      cards.forEach(card => {
        const title = card.querySelector('.product-card__title')?.textContent.toLowerCase() || '';
        card.style.display = title.includes(q) ? '' : 'none';
      });
      if (!q) {
        cards.forEach(c => c.style.display = '');
      }
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      search(input.value);
    });

    input.addEventListener('input', () => search(input.value));
  })();

  // ==========================================================
  // 7. ОТОБРАЖЕНИЕ ИЗБРАННОГО НА favorites.html
  // ==========================================================
  (function () {
    const listEl = document.getElementById('favorites-list');
    const emptyEl = document.getElementById('favorites-empty');
    if (!listEl) return;

    const KEY = 'leonardo_favorites';

    function getFavorites() {
      try {
        const data = localStorage.getItem(KEY);
        return data ? JSON.parse(data) : [];
      } catch {
        return [];
      }
    }

    function render() {
      const items = getFavorites();
      listEl.innerHTML = '';

      if (!items.length) {
        if (emptyEl) emptyEl.hidden = false;
        return;
      }
      if (emptyEl) emptyEl.hidden = true;

      items.forEach(item => {
        const card = document.createElement('article');
        card.className = 'product-card';
        card.innerHTML = `
          <h3 class="product-card__title">${item.title}</h3>
          <p class="product-card__price">Цена: ${item.price} руб.</p>
          ${item.image ? `<img src="${item.image}" alt="${item.title}" class="product-card__image">` : ''}
          <div class="product-card__actions">
            <button class="button button--secondary product-card__button" data-remove-favorite="${item.title}">
              Убрать из избранного
            </button>
          </div>
        `;
        listEl.appendChild(card);
      });
    }

    listEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-remove-favorite]');
      if (!btn) return;
      const title = btn.dataset.removeFavorite;
      const items = getFavorites().filter(item => item.title !== title);
      localStorage.setItem(KEY, JSON.stringify(items));
      render();
      showToast(`«${title}» удалён из избранного`, 'warning');

      const countEl = document.getElementById('favorites-count');
      if (countEl) countEl.textContent = items.length;
    });

    render();
  })();

  // ==========================================================
  // 8. АНИМАЦИЯ ПРИ ПРОКРУТКЕ (SCROLL REVEAL)
  // ==========================================================
  const reveals = document.querySelectorAll('.section, .hero, .folder-card, .product-card, .faq__item, .accordion');

  function checkReveal() {
    const windowHeight = window.innerHeight;
    const elementVisible = 150;

    reveals.forEach(element => {
      const elementTop = element.getBoundingClientRect().top;
      if (elementTop < windowHeight - elementVisible) {
        element.classList.add('active');
      }
    });
  }

  reveals.forEach(el => el.classList.add('reveal'));

  window.addEventListener('scroll', checkReveal);
  checkReveal();

  // ==========================================================
  // 9. КОРЗИНА — ОБЩИЕ ФУНКЦИИ
  // ==========================================================
  const CART_KEY = 'cart';

  function getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch { return []; }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
  }

  function updateCartCount() {
    const countEl = document.getElementById('cart-count');
    if (!countEl) return;
    const total = getCart().reduce((s, i) => s + (i.qty || 1), 0);
    countEl.textContent = String(total);
  }

  function addToCart(product) {
    const cart = getCart();
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      existing.qty = (existing.qty || 1) + 1;
    } else {
      cart.push({ ...product, qty: 1 });
    }
    saveCart(cart);
  }

  // Делаем addToCart глобальной, чтобы её можно было использовать в других местах
  window.addToCart = addToCart;

  // Обновить счётчик корзины при загрузке на любой странице
  updateCartCount();

  // Клики по кнопкам «В корзину» в карточках каталога
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.add-to-cart');
    if (!btn) return;
    const product = {
      id: btn.dataset.id || '',
      name: btn.dataset.name || 'Товар',
      price: Number(btn.dataset.price || 0),
      image: btn.dataset.image || ''
    };
    addToCart(product);
    showToast(`«${product.name}» добавлен в корзину`, 'success');
    const originalText = btn.textContent;
    btn.textContent = 'Добавлено ✓';
    setTimeout(() => { btn.textContent = originalText; }, 1200);
  });

  // ==========================================================
  // 10. КОРЗИНА — СТРАНИЦА cart.html
  // ==========================================================
  (function initCartPage() {
    const itemsEl = document.getElementById('cart-items');
    if (!itemsEl) return; // не страница корзины

    const emptyEl = document.getElementById('cart-empty');
    const summaryEl = document.getElementById('cart-summary');
    const totalEl = document.getElementById('cart-total');
    const checkoutForm = document.getElementById('checkout-form');
    const successEl = document.getElementById('cart-success');

    function renderCart() {
      const cart = getCart();
      itemsEl.innerHTML = '';

      if (!cart.length) {
        emptyEl.hidden = false;
        summaryEl.hidden = true;
        checkoutForm.hidden = true;
        return;
      }

      emptyEl.hidden = true;
      summaryEl.hidden = false;

      cart.forEach((item) => {
        const row = document.createElement('article');
        row.className = 'cart-item';
        row.innerHTML = `
          <img class="cart-item__img" src="${item.image || ''}" alt="">
          <div class="cart-item__info">
            <h3 class="cart-item__title">${item.name}</h3>
            <p class="cart-item__price">${item.price} руб.</p>
          </div>
          <div class="cart-item__qty">
            <button type="button" data-act="dec" data-id="${item.id}" aria-label="Уменьшить количество">−</button>
            <span>${item.qty || 1}</span>
            <button type="button" data-act="inc" data-id="${item.id}" aria-label="Увеличить количество">+</button>
          </div>
          <p class="cart-item__sum">${item.price * (item.qty || 1)} руб.</p>
          <button type="button" class="cart-item__remove" data-act="remove" data-id="${item.id}" aria-label="Удалить товар">×</button>
        `;
        itemsEl.appendChild(row);
      });

      const total = cart.reduce((s, i) => s + i.price * (i.qty || 1), 0);
      totalEl.textContent = String(total);
    }

    itemsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const id = btn.dataset.id;
      const act = btn.dataset.act;
      const cart = getCart();
      const item = cart.find((i) => i.id === id);
      if (!item) return;

      if (act === 'inc') item.qty = (item.qty || 1) + 1;
      if (act === 'dec') item.qty = Math.max(1, (item.qty || 1) - 1);
      if (act === 'remove') {
        const idx = cart.indexOf(item);
        cart.splice(idx, 1);
        showToast(`«${item.name}» удалён из корзины`, 'warning');
      }

      saveCart(cart);
      renderCart();
    });

    document.getElementById('clear-cart')?.addEventListener('click', () => {
      saveCart([]);
      renderCart();
      showToast('Корзина очищена', 'info');
    });

    document.getElementById('checkout')?.addEventListener('click', () => {
      checkoutForm.hidden = false;
      checkoutForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    document.getElementById('cancel-checkout')?.addEventListener('click', () => {
      checkoutForm.hidden = true;
    });

    checkoutForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!checkoutForm.checkValidity()) {
        checkoutForm.reportValidity();
        return;
      }
      saveCart([]);
      renderCart();
      checkoutForm.hidden = true;
      successEl.hidden = false;
      checkoutForm.reset();
      showToast('Заказ успешно оформлен!', 'success');
    });

    renderCart();
  })();
});

// ==========================================================
// 11. НАВИГАЦИОННЫЕ ФУНКЦИИ — ДОБАВЛЕНО
// ==========================================================

/**
 * go('#selector') — плавный скролл к элементу.
 * go('https://...') — переход по URL.
 * go('page.html') — переход на страницу.
 * go(-1) — назад по истории.
 * go(1) — вперёд по истории.
 */
window.go = function(target) {
  if (typeof target === 'number') {
    history.go(target);
    return;
  }
  if (typeof target !== 'string') return;

  // Если это URL (начинается с http, / или содержит .html)
  if (/^(https?:\/\/|\/|[\w-]+\.html)/.test(target)) {
    window.location.href = target;
    return;
  }

  // Иначе — скролл к селектору
  const el = document.querySelector(target);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (target.startsWith('#')) {
      history.replaceState(null, '', target);
    }
  } else {
    console.warn('go: элемент не найден:', target);
  }
};

/**
 * scrollTop() — плавно прокручивает страницу наверх.
 * Можно использовать в onclick или из других скриптов:
 * <button onclick="scrollTop()">Наверх</button>
 */
window.scrollTop = function() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};