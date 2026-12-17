(function (root) {
  'use strict';

  var RR = (root.RR = root.RR || {});

  function initCopyEmail() {
    RR.qsa('[data-copy-email]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy-email');
        var feedback = RR.qs('[data-copy-feedback]');
        var timer = null;
        var show = function (message) {
          if (!feedback) return;
          if (message) feedback.textContent = message;
          feedback.classList.add('is-visible');
          if (timer) root.clearTimeout(timer);
          timer = root.setTimeout(function () { feedback.classList.remove('is-visible'); }, 2400);
        };
        var fallback = function () {
          var area = document.createElement('textarea');
          area.value = text;
          area.setAttribute('readonly', '');
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          var ok = false;
          try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
          document.body.removeChild(area);
          show(ok ? 'Copied to clipboard' : 'Select the address above to copy');
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { show('Copied to clipboard'); }, fallback);
        } else {
          fallback();
        }
      });
    });
  }

  function boot() {
    var page = document.body.getAttribute('data-page');

    if (page === 'detail' && RR.residences) RR.residences.init();
    if (page === 'availability' && RR.availability) RR.availability.init();
    if (page === 'reservation' && RR.reservation) RR.reservation.init();
    if (page === 'contact' && RR.contact) RR.contact.init();
    if (RR.mortgage) RR.mortgage.init(document);
    initCopyEmail();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
