/**
 * go.js — навигационные функции для сайта «Леонардо»
 * Подключать после main.js:
 *   <script src="js/main.js" defer></script>
 *   <script src="js/go.js" defer></script>
 *
 * Доступные функции (глобальные):
 *   go(target)       — скролл к элементу / переход по URL / история
 *   scrollTop()      — плавно наверх страницы
 *   goBack()         — назад по истории (синоним go(-1))
 *   scrollToEl(sel)  — только скролл к элементу, без перехода по URL
 */

(function () {
  'use strict';

  /**
   * go(target)
   * Универсальная навигация.
   *
   * go('#selector')     — плавный скролл к элементу (и обновление URL якорем)
   * go('https://...')   — переход по внешнему URL
   * go('page.html')     — переход на страницу
   * go('/path')         — переход по абсолютному пути
   * go(-1)              — назад по истории
   * go(1)               — вперёд по истории
   */
  function go(target) {
    if (typeof target === 'number') {
      history.go(target);
      return;
    }
    if (typeof target !== 'string') return;

    // Если это URL — переходим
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
  }

  /**
   * scrollTop()
   * Плавно прокручивает страницу в самый верх.
   */
  function scrollTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /**
   * goBack()
   * Синоним go(-1) — назад по истории.
   */
  function goBack() {
    history.go(-1);
  }

  /**
   * scrollToEl(selector)
   * Только скролл к элементу, без перехода по URL и без изменения истории.
   * Удобно, если не нужно менять адресную строку.
   */
  function scrollToEl(selector) {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      console.warn('scrollToEl: элемент не найден:', selector);
    }
  }

  // Экспорт в глобальную область
  window.go = go;
  window.scrollTop = scrollTop;
  window.goBack = goBack;
  window.scrollToEl = scrollToEl;
})();