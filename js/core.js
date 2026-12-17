
(function (root) {
  'use strict';

  var RR = (root.RR = root.RR || {});


  var idNumber = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });

  RR.money = function (value) {
    var n = Number(value);
    if (!Number.isFinite(n)) n = 0;
    return 'Rp ' + idNumber.format(Math.round(n));
  };

  RR.number = function (value, digits) {
    var n = Number(value);
    if (!Number.isFinite(n)) n = 0;
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: digits || 0,
      maximumFractionDigits: digits || 0
    }).format(n);
  };

  RR.area = function (value) {
    return RR.number(value) + ' m²';
  };

  RR.percent = function (value, digits) {
    return RR.number(value, digits == null ? 1 : digits) + '%';
  };


  RR.houses = RR.houses || [];
  RR.units = RR.units || [];

  RR.houseBySlug = function (slug) {
    return RR.houses.filter(function (h) { return h.slug === slug; })[0] || null;
  };

  RR.houseById = function (id) {
    return RR.houses.filter(function (h) { return h.id === id; })[0] || null;
  };

  RR.unitsFor = function (houseId) {
    return RR.units.filter(function (u) { return u.houseId === houseId; });
  };

  RR.unitById = function (id) {
    return RR.units.filter(function (u) { return u.id === id; })[0] || null;
  };

  RR.status = {
    available: { label: 'Available', className: 'status--available' },
    reserved: { label: 'Reserved', className: 'status--reserved' },
    sold: { label: 'Sold', className: 'status--sold' }
  };

  RR.isSelectable = function (unit) {
    return !!unit && unit.status === 'available';
  };


  RR.qs = function (selector, scope) {
    return (scope || document).querySelector(selector);
  };

  RR.qsa = function (selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  };

  RR.param = function (name) {
    return new URLSearchParams(root.location.search).get(name);
  };

  RR.escape = function (value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  };


  function initNav() {
    var nav = RR.qs('[data-nav]');
    if (!nav) return;

    var toggle = RR.qs('[data-nav-toggle]');
    var panel = RR.qs('[data-nav-panel]');
    var page = document.body.getAttribute('data-page');
    var lastFocus = null;
    var regions = [RR.qs('#main'), RR.qs('.footer')].filter(Boolean);

    function setCurrent() {
      var active = page === 'detail' ? 'residences' : page;
      if (page === 'about') {
        active = root.location.hash === '#location' ? 'location' : 'about';
      }
      RR.qsa('[data-nav-link]').forEach(function (link) {
        if (link.getAttribute('data-nav-link') === active) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }

    setCurrent();
    root.addEventListener('hashchange', setCurrent);

    var hero = RR.qs('.hero');

    function setStuck() {
      var threshold = nav.classList.contains('nav--over') ? 24 : 8;
      var y = root.scrollY;
      nav.classList.toggle('is-stuck', y > threshold);
      if (hero && nav.classList.contains('nav--over')) {
        nav.classList.toggle('is-light', y >= hero.offsetHeight - nav.offsetHeight - 1);
      }
    }
    setStuck();
    root.addEventListener('scroll', setStuck, { passive: true });
    root.addEventListener('resize', setStuck);

    if (!toggle || !panel) return;

    function focusables() {
      return RR.qsa('a[href], button:not([disabled])', panel).filter(function (el) {
        return el.offsetParent !== null;
      });
    }

    function setInert(state) {
      regions.forEach(function (el) {
        if ('inert' in el) el.inert = state;
      });
    }

    function open() {
      lastFocus = document.activeElement;
      panel.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close menu');
      nav.classList.add('is-open');
      document.documentElement.classList.add('nav-locked');
      setInert(true);
      var first = focusables()[0];
      if (first) first.focus();
    }

    function close(restoreFocus) {
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      nav.classList.remove('is-open');
      document.documentElement.classList.remove('nav-locked');
      setInert(false);
      if (restoreFocus !== false) {
        var target = lastFocus && lastFocus !== document.body && document.contains(lastFocus)
          ? lastFocus
          : toggle;
        if (target && target.focus) target.focus();
      }
    }

    toggle.addEventListener('click', function () {
      if (toggle.getAttribute('aria-expanded') === 'true') close();
      else open();
    });

    panel.addEventListener('click', function (event) {
      if (event.target.closest('a')) close(false);
    });

    document.addEventListener('keydown', function (event) {
      if (panel.hidden) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== 'Tab') return;
      var items = focusables();
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    root.addEventListener('resize', function () {
      if (root.innerWidth > 980 && !panel.hidden) close(false);
    });

    panel.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { close(false); });
    });
  }

  function initReveals(scope) {
    var items = RR.qsa('[data-reveal]', scope || document);
    if (!items.length) return;

    var reduce = root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in root)) {
      items.forEach(function (el) { el.classList.add('is-revealed'); });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var delay = Number(el.getAttribute('data-reveal-delay') || 0);
          root.setTimeout(function () {
            el.classList.add('is-revealed');
          }, delay);
          observer.unobserve(el);
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.12 }
    );

    items.forEach(function (el) { observer.observe(el); });
  }


  RR.initReveals = initReveals;


  function initYear() {
    RR.qsa('[data-year]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  RR.initCommon = function () {
    initNav();
    initReveals();
    initYear();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { RR.initCommon(); });
  } else {
    RR.initCommon();
  }
})(window);

/* Tempel kode ini di bagian paling bawah js/core.js */
(function addHomeLink() {
  var desktop = document.querySelector('.nav__links');
  var mobile = document.querySelector('.nav-panel__links');

  // Navbar desktop
  if (desktop && !desktop.querySelector('[data-nav-link="home"]')) {
    var link = document.createElement('a');
    link.className = 'nav__link';
    link.href = 'index.html';
    link.setAttribute('data-nav-link', 'home');
    link.textContent = 'Home';
    desktop.insertBefore(link, desktop.firstChild);
  }

  // Menu mobile
  if (mobile && !mobile.querySelector('[data-nav-link="home"]')) {
    var item = document.createElement('a');
    item.className = 'nav-panel__link';
    item.href = 'index.html';
    item.setAttribute('data-nav-link', 'home');
    item.innerHTML = 'Home <span>01</span>';
    mobile.insertBefore(item, mobile.firstChild);

    // Urutkan ulang nomor dan jeda animasi
    var items = mobile.querySelectorAll('.nav-panel__link');
    items.forEach(function (el, i) {
      var num = el.querySelector('span');
      if (num) num.textContent = String(i + 1).padStart(2, '0');
      el.style.animationDelay = (0.04 * (i + 1)).toFixed(2) + 's';
    });
  }
})();