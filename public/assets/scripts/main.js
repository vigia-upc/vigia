// Cada integrante agrega aquí el JavaScript de su sección

// feature/navbar: menú móvil accesible y estado de scroll del header
(() => {
  const navbar = document.querySelector('.navbar');
  const toggleButton = document.querySelector('.navbar-toggle');
  const navMenu = document.querySelector('#navbar-menu');

  if (!navbar || !toggleButton || !navMenu) return;

  const toggleIcon = toggleButton.querySelector('i');
  const navItems = navMenu.querySelectorAll('a');

  const setMenuOpen = (isOpen) => {
    navMenu.classList.toggle('is-open', isOpen);
    toggleButton.setAttribute('aria-expanded', String(isOpen));
    toggleButton.setAttribute(
      'aria-label',
      isOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'
    );

    if (toggleIcon) {
      toggleIcon.classList.toggle('fa-bars', !isOpen);
      toggleIcon.classList.toggle('fa-xmark', isOpen);
    }
  };

  toggleButton.addEventListener('click', () => {
    const isExpanded = toggleButton.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!isExpanded);
  });

  navItems.forEach((link) => {
    link.addEventListener('click', () => {
      setMenuOpen(false);
    });
  });

  document.addEventListener('click', (event) => {
    const isOpen = navMenu.classList.contains('is-open');
    if (isOpen && !navbar.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
      setMenuOpen(false);
      toggleButton.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024 && navMenu.classList.contains('is-open')) {
      setMenuOpen(false);
    }
  });

  const updateScrollState = () => {
    navbar.classList.toggle('is-scrolled', window.scrollY > 10);
  };

  updateScrollState();
  window.addEventListener('scroll', updateScrollState, { passive: true });

  // Scrollspy: marca el enlace de la sección que ocupa el centro de la pantalla
  const linksById = new Map();
  navMenu.querySelectorAll('.navbar-link[href^="#"]').forEach((link) => {
    linksById.set(link.getAttribute('href').slice(1), link);
  });

  const setActiveLink = (id) => {
    linksById.forEach((link, linkId) => {
      const isActive = linkId === id;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  const spySections = document.querySelectorAll('main section[id]');

  if (spySections.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        // Las secciones sin enlace (ej. #cta) dejan todos los enlaces sin marcar
        if (entry.isIntersecting) setActiveLink(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    spySections.forEach((section) => spy.observe(section));
  }
})();

/* feature/como-funciona: la línea de progreso ligada al scroll está en animations.js */


/* === Segmentos / CTA / Footer === */
(function () {
  'use strict';

  var segReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Los efectos visuales (aparición, tilt, volver arriba) están en animations.js

  /* --- CTA: formulario de lista de espera (no envía datos a ningún servidor) --- */
  var ctaForm = document.getElementById('cta-form');

  if (ctaForm) {
    var ctaFields = {
      email: document.getElementById('cta-email'),
      tipo: document.getElementById('cta-tipo'),
      distrito: document.getElementById('cta-distrito')
    };
    var ctaStatus = document.getElementById('cta-status');
    var ctaStatusBox = ctaStatus.parentNode;
    var ctaBtn = ctaForm.querySelector('.cta-btn');
    var ctaBtnLabel = ctaBtn.querySelector('.cta-btn-label');
    var ctaBusy = false;
    var ctaEmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    // Distritos de la lista (datalist): se comparan sin tildes ni mayúsculas
    var ctaNormalize = function (text) {
      return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
    };
    var ctaDistritos = Array.prototype.map.call(
      document.querySelectorAll('#cta-distritos option'),
      function (option) { return option.value; }
    );
    var ctaFindDistrito = function (value) {
      var wanted = ctaNormalize(value);
      for (var i = 0; i < ctaDistritos.length; i++) {
        if (ctaNormalize(ctaDistritos[i]) === wanted) return ctaDistritos[i];
      }
      return ctaDistritos.length ? null : value;
    };

    var ctaValidators = {
      email: function (value) {
        if (!value) return 'Ingresa tu correo para avisarte del lanzamiento.';
        if (!ctaEmailRegex.test(value)) return 'Ingresa un correo válido (ej. nombre@correo.com).';
        return '';
      },
      tipo: function (value) {
        return value ? '' : 'Selecciona qué tipo de usuario eres.';
      },
      distrito: function (value) {
        if (!value) return 'Indica tu distrito.';
        var match = ctaFindDistrito(value);
        if (!match) return 'No encontramos "' + value + '". Escribe las primeras letras y elige tu distrito de la lista.';
        // Corrige mayúsculas y tildes para que quede igual que en la lista
        if (match !== value) ctaFields.distrito.value = match;
        return '';
      }
    };

    var ctaSetError = function (name, message) {
      var field = ctaFields[name];
      var error = document.getElementById('cta-' + name + '-error');
      error.textContent = message;
      if (message) {
        field.setAttribute('aria-invalid', 'true');
      } else {
        field.removeAttribute('aria-invalid');
      }
    };

    var ctaValidateField = function (name) {
      var message = ctaValidators[name](ctaFields[name].value.trim());
      ctaSetError(name, message);
      return !message;
    };

    // Valida al salir de un campo ya escrito, y limpia el error en cuanto se corrige
    Object.keys(ctaFields).forEach(function (name) {
      ctaFields[name].addEventListener('blur', function () {
        if (ctaFields[name].value.trim()) ctaValidateField(name);
      });
      var eventName = ctaFields[name].tagName === 'SELECT' ? 'change' : 'input';
      ctaFields[name].addEventListener(eventName, function () {
        if (ctaFields[name].getAttribute('aria-invalid') === 'true') {
          ctaValidateField(name);
        }
      });
    });

    // Reinicia una animación CSS quitando y volviendo a poner la clase
    var ctaReplayClass = function (el, className) {
      el.classList.remove(className);
      void el.offsetWidth;
      el.classList.add(className);
    };

    var ctaShake = function (field) {
      var control = field.parentNode;
      ctaReplayClass(control, 'cta-shake');
      control.addEventListener('animationend', function onEnd() {
        control.removeEventListener('animationend', onEnd);
        control.classList.remove('cta-shake');
      });
    };

    ctaForm.addEventListener('submit', function (event) {
      event.preventDefault();
      if (ctaBusy) return;

      ctaStatus.textContent = '';
      ctaStatusBox.classList.remove('cta-status-show');

      var firstInvalid = null;
      Object.keys(ctaFields).forEach(function (name) {
        if (!ctaValidateField(name)) {
          ctaShake(ctaFields[name]);
          if (!firstInvalid) firstInvalid = ctaFields[name];
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      // Estado de carga breve (simulado: no se envía nada a ningún servidor)
      var alias = document.getElementById('cta-alias').value.trim();
      ctaBusy = true;
      ctaBtn.classList.add('cta-loading');
      ctaBtn.setAttribute('aria-busy', 'true');
      ctaBtn.setAttribute('aria-disabled', 'true');
      ctaBtnLabel.textContent = 'Enviando…';

      window.setTimeout(function () {
        ctaBusy = false;
        ctaBtn.classList.remove('cta-loading');
        ctaBtn.removeAttribute('aria-busy');
        ctaBtn.removeAttribute('aria-disabled');
        ctaForm.reset();
        ctaBtnLabel.textContent = 'Quiero unirme';

        ctaReplayClass(ctaStatusBox, 'cta-status-show');
        ctaStatus.textContent = '¡Listo' + (alias ? ', ' + alias : '') +
          '! Te avisaremos cuando Vigía esté disponible en tu distrito. No guardamos datos personales.';
      }, segReducedMotion.matches ? 300 : 900);
    });
  }

  /* --- Footer: año dinámico --- */
  var footerYear = document.getElementById('footer-year');
  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }
})();
/* === Fin Segmentos / CTA / Footer === */

// La aparición de las tarjetas de Problema (data-reveal="problema") está en animations.js

/* === Botones de tienda y "Descargar app": la app aún no está publicada ===
   Llevan a la lista de espera y dejan el cursor en el correo (menos pasos). */
(() => {
  const email = document.getElementById('cta-email');
  if (!email) return;

  document.querySelectorAll('a[href="#cta"].hero-btn, a[href="#cta"].navbar-cta').forEach((link) => {
    link.addEventListener('click', () => {
      window.setTimeout(() => email.focus({ preventScroll: true }), 600);
    });
  });
})();

/* === Tema claro / oscuro === */
(() => {
  const root = document.documentElement;
  const STORAGE_KEY = 'vigia-theme';
  const toggles = document.querySelectorAll('.theme-toggle');
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let transitionTimer = 0;

  const readSaved = () => {
    try { return localStorage.getItem(STORAGE_KEY); } catch (error) { return null; }
  };

  const syncButtons = () => {
    const isDark = root.getAttribute('data-theme') === 'dark';
    toggles.forEach((button) => button.setAttribute('aria-pressed', String(isDark)));
  };

  const applyTheme = (theme, animate) => {
    // Transición suave de colores solo durante el cambio (no interfiere con otras animaciones)
    if (animate && !reducedMotion.matches) {
      root.classList.add('theme-transition');
      window.clearTimeout(transitionTimer);
      transitionTimer = window.setTimeout(() => root.classList.remove('theme-transition'), 500);
    }
    root.setAttribute('data-theme', theme);
    syncButtons();
  };

  if (!root.hasAttribute('data-theme')) {
    root.setAttribute('data-theme', systemDark.matches ? 'dark' : 'light');
  }
  syncButtons();

  toggles.forEach((button) => {
    button.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
      try { localStorage.setItem(STORAGE_KEY, next); } catch (error) { /* modo privado: no se guarda */ }
    });
  });

  // Si el usuario nunca eligió, sigue los cambios del sistema
  systemDark.addEventListener('change', (event) => {
    if (!readSaved()) applyTheme(event.matches ? 'dark' : 'light', true);
  });
})();
/* === Fin tema claro / oscuro === */
