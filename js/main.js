/**
 * main.js — React-версия фич для сайта «Леонардо»
 * Фичи: тема, тосты, корзина, избранное, чат, личный кабинет, анимация.
 * Аккордеон, модалки, форма заказа и go остаются на ванильном JS.
 *
 * React 18 + ReactDOM 18 + Babel подключаются в <head> HTML-страниц.
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================
  // 0. ЗАГРУЗКА REACT / REACTDOM / BABEL (fallback, если не в <head>)
  // ==========================================================
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve();
      const s = document.createElement('script');
      s.src = src;
      s.crossOrigin = 'anonymous';
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  // ==========================================================
  // 1. ВАНИЛЬНЫЕ ФИЧИ: аккордеон, модалки, форма заказа, go
  // ==========================================================
  // --- Аккордеон ---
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

  // --- Модалка товара ---
  const productDialog = document.getElementById('product-dialog');
  if (productDialog) {
    const closeProductBtn = document.getElementById('close-product-dialog');
    const openOrderFromProductBtn = document.getElementById('open-order-from-product');
    const actionButtons = document.querySelectorAll('.product-card__button');
    let currentProductTitle = '';

    actionButtons.forEach(button => {
      button.addEventListener('click', () => {
        if (button.dataset.action === 'details') {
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
          productDialog.showModal();
          setTimeout(() => {
            const firstFocusable = productDialog.querySelector('button, input, [tabindex]:not([tabindex="-1"])');
            if (firstFocusable) firstFocusable.focus();
          }, 100);
        }
      });
    });
    if (closeProductBtn) closeProductBtn.addEventListener('click', () => productDialog.close());
    productDialog.addEventListener('click', e => { if (e.target === productDialog) productDialog.close(); });
    productDialog.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); productDialog.close(); } });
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
  }

  // --- Форма заказа ---
  const orderDialog = document.getElementById('order-dialog');
  const orderForm = document.getElementById('order-form');
  const successMessage = document.getElementById('success-message');
  if (orderDialog && orderForm && successMessage) {
    const orderButtons = document.querySelectorAll('.product-card__button[data-action="order"]');
    const closeDialogButton = document.getElementById('close-order-dialog');
    const selectedProductInput = document.getElementById('selected-product');
    orderButtons.forEach(button => {
      button.addEventListener('click', () => {
        if (selectedProductInput) selectedProductInput.value = button.dataset.title || '';
        orderDialog.showModal();
        setTimeout(() => {
          const firstInput = orderDialog.querySelector('input[type="text"], input[type="tel"], textarea');
          if (firstInput) firstInput.focus();
        }, 100);
      });
    });
    if (closeDialogButton) closeDialogButton.addEventListener('click', () => orderDialog.close());
    orderForm.addEventListener('submit', e => {
      e.preventDefault();
      const agreement = document.getElementById('order-agreement');
      if (agreement && !agreement.checked) { agreement.reportValidity(); return; }
      successMessage.hidden = false;
      orderForm.reset();
      setTimeout(() => { successMessage.hidden = true; orderDialog.close(); }, 2000);
    });
    orderDialog.addEventListener('click', e => { if (e.target === orderDialog) orderDialog.close(); });
    orderDialog.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); orderDialog.close(); } });
    orderDialog.addEventListener('close', () => { successMessage.hidden = true; });
  }

  // --- go ---
  window.go = function(target) {
    if (typeof target === 'number') { history.go(target); return; }
    if (typeof target !== 'string') return;
    if (/^(https?:\/\/|\/|[\w-]+\.html)/.test(target)) { window.location.href = target; return; }
    const el = document.querySelector(target);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (target.startsWith('#')) history.replaceState(null, '', target);
    } else {
      console.warn('go: элемент не найден:', target);
    }
  };
  window.scrollTop = function() { window.scrollTo({ top: 0, behavior: 'smooth' }); };

  // ==========================================================
  // 2. REACT-ФИЧИ
  // ==========================================================
  Promise.all([
    loadScript('https://unpkg.com/react@18/umd/react.development.js'),
    loadScript('https://unpkg.com/react-dom@18/umd/react-dom.development.js'),
    loadScript('https://unpkg.com/@babel/standalone/babel.min.js')
  ]).then(() => {
    const jsx = `
      const { useState, useEffect, useCallback, useRef } = React;

      // ----- Тема -----
      function useTheme(showToast) {
        const [theme, setTheme] = useState(() => localStorage.getItem('leonardo_theme') || 'light');
        useEffect(() => {
          if (theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
          else document.documentElement.removeAttribute('data-theme');
          localStorage.setItem('leonardo_theme', theme);
        }, [theme]);
        const toggleTheme = () => {
          const next = theme === 'dark' ? 'light' : 'dark';
          setTheme(next);
          showToast(next === 'dark' ? 'Тёмная тема включена' : 'Светлая тема включена', 'info');
        };
        return { theme, toggleTheme };
      }

      // ----- Тосты -----
      function useToasts() {
        const [toasts, setToasts] = useState([]);
        const showToast = useCallback((message, type = 'success') => {
          const id = Date.now() + Math.random();
          setToasts(prev => [...prev, { id, message, type }]);
          setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 2500);
        }, []);
        return { toasts, showToast };
      }

      // ----- Корзина -----
      function useCart(showToast) {
        const [cart, setCart] = useState(() => {
          try { return JSON.parse(localStorage.getItem('cart')) || []; } catch { return []; }
        });
        useEffect(() => {
          localStorage.setItem('cart', JSON.stringify(cart));
          const el = document.getElementById('cart-count');
          if (el) el.textContent = String(cart.reduce((s, i) => s + (i.qty || 1), 0));
        }, [cart]);
        const addToCart = useCallback((product) => {
          setCart(prev => {
            const existing = prev.find(i => i.id === product.id);
            if (existing) return prev.map(i => i.id === product.id ? { ...i, qty: (i.qty || 1) + 1 } : i);
            return [...prev, { ...product, qty: 1 }];
          });
          showToast('«' + product.name + '» добавлен в корзину', 'success');
        }, [showToast]);
        const removeFromCart = useCallback((id) => {
          setCart(prev => prev.filter(i => i.id !== id));
          showToast('Товар удалён из корзины', 'warning');
        }, [showToast]);
        const clearCart = useCallback(() => { setCart([]); showToast('Корзина очищена', 'info'); }, [showToast]);
        const total = cart.reduce((s, i) => s + i.price * (i.qty || 1), 0);
        return { cart, addToCart, removeFromCart, clearCart, total };
      }

      // ----- Избранное -----
      function useFavorites(showToast) {
        const [favorites, setFavorites] = useState(() => {
          try { return JSON.parse(localStorage.getItem('leonardo_favorites')) || []; } catch { return []; }
        });
        useEffect(() => {
          localStorage.setItem('leonardo_favorites', JSON.stringify(favorites));
          const el = document.getElementById('favorites-count');
          if (el) el.textContent = String(favorites.length);
        }, [favorites]);
        const toggleFavorite = useCallback((item) => {
          setFavorites(prev => {
            const exists = prev.some(f => f.title === item.title);
            if (exists) {
              showToast('«' + item.title + '» удалён из избранного', 'warning');
              return prev.filter(f => f.title !== item.title);
            }
            showToast('«' + item.title + '» добавлен в избранное', 'info');
            return [...prev, item];
          });
        }, [showToast]);
        return { favorites, toggleFavorite };
      }

      // ----- Личный кабинет -----
      function useProfile() {
        const [profile, setProfile] = useState(() => {
          try {
            const saved = JSON.parse(localStorage.getItem('leonardo_profile'));
            return saved || { name: 'Полякова Дарья', email: 'dashasun2007@mail.ru', phone: '+7 (900) 123-45-67' };
          } catch {
            return { name: 'Полякова Дарья', email: 'dashasun2007@mail.ru', phone: '+7 (900) 123-45-67' };
          }
        });
        const saveProfile = (next) => {
          setProfile(next);
          localStorage.setItem('leonardo_profile', JSON.stringify(next));
        };
        return { profile, saveProfile };
      }

      // ----- Чат -----
      function useChat() {
        const [messages, setMessages] = useState([
          { id: 1, from: 'bot', text: 'Здравствуйте! Чем могу помочь?' }
        ]);
        const sendMessage = (text) => {
          if (!text.trim()) return;
          const userMsg = { id: Date.now(), from: 'user', text: text.trim() };
          setMessages(prev => [...prev, userMsg]);
          setTimeout(() => {
            setMessages(prev => [...prev, { id: Date.now() + 1, from: 'bot', text: 'Спасибо за сообщение! Консультант скоро ответит.' }]);
          }, 800);
        };
        return { messages, sendMessage };
      }

      // ----- UI -----
      function ToastContainer({ toasts }) {
        return React.createElement(
          'div', { className: 'toast-container', 'aria-live': 'polite' },
          toasts.map(t => React.createElement('div', { key: t.id, className: 'toast toast--' + t.type }, t.message))
        );
      }

      function ChatWidget() {
        const [open, setOpen] = useState(false);
        const { messages, sendMessage } = useChat();
        const [input, setInput] = useState('');
        const messagesRef = useRef(null);
        useEffect(() => {
          if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
        }, [messages]);
        const onSubmit = (e) => { e.preventDefault(); sendMessage(input); setInput(''); };
        return React.createElement(
          'div', { className: 'chat-widget', id: 'chat-widget' },
          React.createElement('button', { className: 'chat-widget__toggle', onClick: () => setOpen(o => !o) }, '💬'),
          open && React.createElement(
            'div', { className: 'chat-widget__panel' },
            React.createElement('div', { className: 'chat-widget__header' },
              React.createElement('strong', null, 'Чат с консультантом'),
              React.createElement('button', { className: 'chat-widget__close', onClick: () => setOpen(false) }, '×')
            ),
            React.createElement('div', { className: 'chat-widget__messages', ref: messagesRef },
              messages.map(m => React.createElement('p', { key: m.id, className: 'chat-widget__message chat-widget__message--' + m.from }, m.text))
            ),
            React.createElement('form', { className: 'chat-widget__form', onSubmit },
              React.createElement('input', { className: 'chat-widget__input', value: input, onChange: e => setInput(e.target.value), placeholder: 'Напишите сообщение...' }),
              React.createElement('button', { className: 'chat-widget__send', type: 'submit' }, '→')
            )
          )
        );
      }

      function AccountPanel({ profile, onSave }) {
        const [form, setForm] = useState(profile);
        useEffect(() => setForm(profile), [profile]);
        return React.createElement(
          'section', { className: 'section' },
          React.createElement('h2', null, 'Личный кабинет'),
          React.createElement('form', { onSubmit: e => { e.preventDefault(); onSave(form); } },
            React.createElement('div', { className: 'order-form__field' },
              React.createElement('label', { className: 'order-form__label', htmlFor: 'acc-name' }, 'Имя'),
              React.createElement('input', { id: 'acc-name', className: 'order-form__input', value: form.name, onChange: e => setForm({ ...form, name: e.target.value }) })
            ),
            React.createElement('div', { className: 'order-form__field' },
              React.createElement('label', { className: 'order-form__label', htmlFor: 'acc-email' }, 'E-mail'),
              React.createElement('input', { id: 'acc-email', className: 'order-form__input', value: form.email, onChange: e => setForm({ ...form, email: e.target.value }) })
            ),
            React.createElement('div', { className: 'order-form__field' },
              React.createElement('label', { className: 'order-form__label', htmlFor: 'acc-phone' }, 'Телефон'),
              React.createElement('input', { id: 'acc-phone', className: 'order-form__input', value: form.phone, onChange: e => setForm({ ...form, phone: e.target.value }) })
            ),
            React.createElement('div', { className: 'order-form__actions' },
              React.createElement('button', { className: 'button button--primary', type: 'submit' }, 'Сохранить')
            )
          )
        );
      }

      // ----- Корневой компонент -----
      function App() {
        const { toasts, showToast } = useToasts();
        const { theme, toggleTheme } = useTheme(showToast);
        const { cart, addToCart, removeFromCart, clearCart, total } = useCart(showToast);
        const { favorites, toggleFavorite } = useFavorites(showToast);
        const { profile, saveProfile } = useProfile();

        // Привязка существующей кнопки #theme-toggle к React-хуку
        useEffect(() => {
          const btn = document.getElementById('theme-toggle');
          if (!btn) return;
          btn.addEventListener('click', toggleTheme);
          return () => btn.removeEventListener('click', toggleTheme);
        }, [toggleTheme]);

        // Анимация появления
        useEffect(() => {
          const els = document.querySelectorAll('.section, .hero, .folder-card, .product-card, .faq__item, .accordion');
          els.forEach(el => el.classList.add('reveal'));
          const check = () => {
            const h = window.innerHeight;
            els.forEach(el => {
              if (el.getBoundingClientRect().top < h - 150) el.classList.add('active');
            });
          };
          window.addEventListener('scroll', check);
          check();
          return () => window.removeEventListener('scroll', check);
        }, []);

        // Делегирование кликов по старым кнопкам
        useEffect(() => {
          const onAdd = (e) => {
            const btn = e.target.closest('.add-to-cart');
            if (!btn) return;
            addToCart({
              id: btn.dataset.id || '',
              name: btn.dataset.name || 'Товар',
              price: Number(btn.dataset.price || 0),
              image: btn.dataset.image || ''
            });
          };
          const onFav = (e) => {
            const btn = e.target.closest('[data-favorite]');
            if (!btn) return;
            e.preventDefault();
            toggleFavorite({
              title: btn.dataset.favorite,
              price: btn.dataset.price || '',
              image: btn.dataset.image || ''
            });
          };
          document.addEventListener('click', onAdd);
          document.addEventListener('click', onFav);
          return () => {
            document.removeEventListener('click', onAdd);
            document.removeEventListener('click', onFav);
          };
        }, [addToCart, toggleFavorite]);

        const hasAccount = !!document.getElementById('account-root');

        return React.createElement(
          React.Fragment,
          null,
          React.createElement(ToastContainer, { toasts }),
          React.createElement(ChatWidget),
          hasAccount && React.createElement(AccountPanel, { profile, onSave: saveProfile })
        );
      }

      // Создаём контейнер и монтируем App один раз
      if (!document.getElementById('react-root')) {
        const el = document.createElement('div');
        el.id = 'react-root';
        document.body.appendChild(el);
      }
      const root = ReactDOM.createRoot(document.getElementById('react-root'));
      root.render(React.createElement(App));
    `;

    const transformed = Babel.transform(jsx, { presets: ['react'] }).code;
    // eslint-disable-next-line no-eval
    (0, eval)(transformed);
  }).catch(err => {
    console.error('React не загрузился:', err);
  });
});