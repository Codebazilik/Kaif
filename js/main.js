(() => {
  'use strict';

  const $ = (selector, ctx = document) => ctx.querySelector(selector);
  const $$ = (selector, ctx = document) => Array.from(ctx.querySelectorAll(selector));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Год в подвале ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Шапка и кнопка «наверх» ---------- */
  const header = $('#header');
  const toTop = $('.to-top');
  const navLinks = $$('.nav a');

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 24);
    toTop.classList.toggle('is-visible', y > 700);
    if (y < 160) navLinks.forEach((link) => link.classList.remove('is-active'));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  });

  /* ---------- Мобильное меню ---------- */
  const burger = $('.burger');
  const mobileMenu = $('#mobile-menu');

  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  };
  mobileMenu.setAttribute('aria-hidden', 'true');

  burger.addEventListener('click', () => {
    setMenu(!document.body.classList.contains('menu-open'));
  });

  $$('a', mobileMenu).forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && document.body.classList.contains('menu-open')) {
      setMenu(false);
      burger.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1080 && document.body.classList.contains('menu-open')) {
      setMenu(false);
    }
  });

  /* ---------- Подсветка активного раздела ---------- */
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

    navLinks.forEach((link) => {
      const section = $(link.getAttribute('href'));
      if (section) spy.observe(section);
    });
  }

  /* ---------- Появление блоков ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Сравнение «до / после» ---------- */
  const baStage = $('.ba-stage');
  const baInput = $('#ba-range');
  if (baStage && baInput) {
    const setPosition = () => {
      const value = Number(baInput.value);
      baStage.style.setProperty('--pos', value + '%');
      baInput.setAttribute('aria-valuetext', `Показано после: ${value}%`);
    };
    baInput.addEventListener('input', setPosition);
    setPosition();
  }

  /* ---------- Калькулятор ---------- */
  const calcArea = $('#calc-area');
  const calcAreaValue = $('#calc-area-value');
  const calcTotal = $('#calc-total');
  const calcTerm = $('#calc-term');
  const packages = $$('input[name="package"]');

  if (calcArea && calcTotal) {
    const formatNumber = new Intl.NumberFormat('ru-RU');
    const plural = (n, one, few, many) => {
      const n10 = n % 10;
      const n100 = n % 100;
      if (n10 === 1 && n100 !== 11) return one;
      if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
      return many;
    };

    const updateCalc = () => {
      const area = Number(calcArea.value);
      const checked = packages.find((input) => input.checked) || packages[0];
      const price = Number(checked.value);
      const index = packages.indexOf(checked);
      const months = Math.max(1, Math.round(area / 30 + index * 0.8));
      const fill = ((area - Number(calcArea.min)) / (Number(calcArea.max) - Number(calcArea.min))) * 100;

      calcAreaValue.textContent = area + ' м²';
      calcTotal.textContent = formatNumber.format(area * price) + ' ₽';
      calcTerm.textContent = `≈ ${months} ${plural(months, 'месяц', 'месяца', 'месяцев')}`;
      calcArea.style.setProperty('--fill', fill + '%');
    };

    calcArea.addEventListener('input', updateCalc);
    packages.forEach((input) => input.addEventListener('change', updateCalc));
    updateCalc();
  }

  /* ---------- FAQ: открыт только один вопрос ---------- */
  const faqItems = $$('.faq-item');
  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- Форма заявки ---------- */
  const form = $('#booking-form');
  const success = $('#form-success');
  const successName = $('#success-name');
  const successText = $('#success-text');
  const newBooking = $('#new-booking');

  if (form) {
    const fields = [
      {
        key: 'name',
        el: $('#name'),
        validate: (value) => value.trim().length >= 2 ? true : 'Напишите, как к вам обращаться',
      },
      {
        key: 'phone',
        el: $('#phone'),
        validate: (value) => value.replace(/\D/g, '').length >= 10 ? true : 'Укажите телефон из 10–11 цифр',
      },
      {
        key: 'area',
        el: $('#area'),
        validate: (value) => {
          if (!value.trim()) return 'Укажите площадь квартиры';
          const number = Number(value.replace(',', '.').replace(/[^\d.]/g, ''));
          if (!Number.isFinite(number) || number < 10 || number > 500) return 'Введите площадь от 10 до 500 м²';
          return true;
        },
      },
      {
        key: 'type',
        el: $('#type'),
        validate: (value) => value ? true : 'Выберите, что нужно сделать',
      },
      {
        key: 'consent',
        el: $('#consent'),
        validate: () => $('#consent').checked ? true : 'Без согласия не сможем принять заявку',
      },
    ];

    const setFieldState = (field, message) => {
      const wrap = field.el.closest('.field');
      const error = $('.error[data-error-for="' + field.key + '"]', wrap);
      if (message) {
        wrap.classList.add('is-invalid');
        field.el.setAttribute('aria-invalid', 'true');
        if (error) error.textContent = message;
      } else {
        wrap.classList.remove('is-invalid');
        field.el.removeAttribute('aria-invalid');
        if (error) error.textContent = '';
      }
    };

    fields.forEach((field) => {
      const clear = () => {
        if (field.el.closest('.field').classList.contains('is-invalid')) setFieldState(field, '');
      };
      field.el.addEventListener('input', clear);
      field.el.addEventListener('change', clear);
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      let firstInvalid = null;

      fields.forEach((field) => {
        const result = field.validate(field.el.value);
        if (result !== true) {
          setFieldState(field, result);
          if (!firstInvalid) firstInvalid = field.el;
        } else {
          setFieldState(field, '');
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const rawName = $('#name').value.trim().split(/\s+/)[0];
      const name = rawName.charAt(0).toUpperCase() + rawName.slice(1);
      const type = $('#type').value;
      const area = $('#area').value.trim();
      const text = type.startsWith('Пока')
        ? 'Заявка на замер принята. Перезвоним в течение 15 минут в рабочее время, чтобы согласовать удобное время.'
        : `Заявка принята: ${type.toLowerCase()}, ${area} м². Перезвоним в течение 15 минут в рабочее время, чтобы согласовать удобное время замера.`;

      successName.textContent = name;
      successText.textContent = text;
      form.hidden = true;
      success.hidden = false;
      success.scrollIntoView({ block: 'center', behavior: prefersReduced ? 'auto' : 'smooth' });
    });

    newBooking.addEventListener('click', () => {
      form.reset();
      fields.forEach((field) => setFieldState(field, ''));
      success.hidden = true;
      form.hidden = false;
      $('#name').focus();
    });
  }
})();
