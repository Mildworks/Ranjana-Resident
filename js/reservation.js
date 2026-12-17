/* ==========================================================================
   RANJANA RESIDENT — reservation request (mailto draft only)
   Validates the form, builds an email draft to the fictional reservation
   address and tells the visitor to press Send in their own email app.
   Nothing is transmitted, stored or confirmed by this website.
   ========================================================================== */
(function (root) {
  'use strict';

  var RR = (root.RR = root.RR || {});
  var ADDRESS = 'reservations@ranjana-resident.example';
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE_RE = /^\+?[\d\s().-]{8,20}$/;

  function statusChip(status) {
    var s = RR.status[status] || { label: status, className: '' };
    return '<span class="status ' + s.className + '">' + RR.escape(s.label) + '</span>';
  }

  function init() {
    var form = RR.qs('[data-reservation-form]');
    if (!form) return;

    var fields = {
      name: RR.qs('#res-name'),
      whatsapp: RR.qs('#res-whatsapp'),
      email: RR.qs('#res-email'),
      type: RR.qs('#res-type'),
      unit: RR.qs('#res-unit'),
      message: RR.qs('#res-message'),
      consent: RR.qs('#res-consent')
    };
    if (!fields.name || !fields.type || !fields.unit) return;

    var summary = RR.qs('[data-res-summary]');
    var notice = RR.qs('[data-res-notice]');
    var draftPanel = RR.qs('[data-res-draft]');
    var lastDraft = null;

    /* ---------------------------------------------------------- type select */
    if (!fields.type.options.length) {
      fields.type.innerHTML = RR.houses.map(function (h) {
        return '<option value="' + h.id + '">' + RR.escape(h.name + ' — ' + h.category + ' · ' + RR.money(h.price)) + '</option>';
      }).join('');
    }

    function currentHouse() {
      return RR.houseById(fields.type.value) || RR.houses[0];
    }

    function fillUnits(preferred) {
      var house = currentHouse();
      var units = RR.unitsFor(house.id).filter(function (u) { return u.status === 'available'; });
      var options = ['<option value="">No preference — advise me</option>'];
      units.forEach(function (u) {
        options.push('<option value="' + RR.escape(u.id) + '">' + RR.escape(u.code + ' · ' + u.block + ' · Available') + '</option>');
      });
      fields.unit.innerHTML = options.join('');
      if (preferred && units.some(function (u) { return u.id === preferred; })) {
        fields.unit.value = preferred;
      } else {
        fields.unit.value = '';
      }
    }

    /* ------------------------------------------------------------- summary */
    function renderSummary() {
      if (!summary) return;
      var house = currentHouse();
      var unit = fields.unit.value ? RR.unitById(fields.unit.value) : null;
      var hero = house.images[0];

      summary.innerHTML =
        '<div class="summary-card__media media media--grade">' +
          '<img src="assets/images/' + hero.file + '-900.jpg" alt="' + RR.escape(hero.alt) + '" width="900" height="675" loading="lazy">' +
          '<span class="media__label">' + RR.escape(hero.label) + '</span>' +
        '</div>' +
        '<div class="summary-card__body">' +
          '<p class="eyebrow">Your selection</p>' +
          '<h2 class="summary-card__title">' + RR.escape(house.name) + '</h2>' +
          '<p class="summary-card__cat">' + RR.escape(house.category) + ' collection · ' + house.landArea + ' m² land · ' + house.buildingArea + ' m² building</p>' +
          '<dl class="summary-rows">' +
            '<div><dt>Preferred unit</dt><dd>' + (unit ? RR.escape(unit.code) : 'No preference') + '</dd></div>' +
            '<div><dt>Unit status</dt><dd>' + (unit ? statusChip(unit.status) : '<span class="caption">We will suggest Available units</span>') + '</dd></div>' +
            '<div><dt>Concept price</dt><dd class="num">' + RR.money(house.price) + '</dd></div>' +
            '<div><dt>Reservation fee</dt><dd>None collected online</dd></div>' +
          '</dl>' +
          '<p class="caption">Fictional price and availability for demonstration only. Nothing is reserved by this form.</p>' +
          '<a class="link-quiet" href="residence-detail.html?type=' + encodeURIComponent(house.slug) + '">View ' + RR.escape(house.name) +
            ' <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 8h10.5M9 3.5 13.5 8 9 12.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</a>' +
        '</div>';
    }

    /* ----------------------------------------------------------- pre-select */
    function showUnitNotice(message) {
      if (!notice) return;
      notice.hidden = false;
      notice.innerHTML = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.3"/><path d="M10 6.2v4.6M10 13.6v.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>' +
        '<span>' + message + '</span>';
    }

    var typeParam = RR.param('type');
    var unitParam = RR.param('unit');
    var houseFromParam = RR.houseBySlug(typeParam) || RR.houseById(typeParam);
    var unitFromParam = unitParam ? RR.unitById(unitParam) : null;

    if (unitFromParam) {
      var unitHouse = RR.houseById(unitFromParam.houseId);
      if (houseFromParam && unitHouse && unitHouse.id !== houseFromParam.id) {
        /* Conflicting type + unit in the URL: keep the requested residence and
           explain that the unit could not be applied. */
        fields.type.value = houseFromParam.id;
        fillUnits(null);
        showUnitNotice('Unit ' + RR.escape(unitFromParam.code) + ' belongs to ' + RR.escape(unitHouse.name) +
          ' rather than ' + RR.escape(houseFromParam.name) +
          ', so it was not applied. Choose an Available unit of this residence, or continue without a unit preference.');
      } else {
        var targetHouse = houseFromParam || unitHouse || RR.houses[0];
        fields.type.value = targetHouse.id;
        if (unitHouse && unitHouse.id === targetHouse.id) {
          if (RR.isSelectable(unitFromParam)) {
            fillUnits(unitFromParam.id);
          } else {
            fillUnits(null);
            showUnitNotice('Unit ' + RR.escape(unitFromParam.code) + ' is ' +
              RR.escape((RR.status[unitFromParam.status] || {}).label || unitFromParam.status) +
              ' and cannot be requested. Choose another Available unit of this residence, or continue without a unit preference.');
          }
        } else {
          fillUnits(null);
        }
      }
    } else if (houseFromParam) {
      fields.type.value = houseFromParam.id;
      fillUnits(null);
    } else {
      fillUnits(null);
    }

    renderSummary();

    fields.type.addEventListener('change', function () {
      fillUnits(null);
      if (notice) notice.hidden = true;
      renderSummary();
      clearError(fields.type);
    });

    fields.unit.addEventListener('change', function () {
      if (notice) notice.hidden = true;
      renderSummary();
      clearError(fields.unit);
    });

    /* ---------------------------------------------------------- validation */
    function fieldWrap(input) {
      return input.closest('.field');
    }

    function setError(input, message) {
      var wrap = fieldWrap(input);
      if (!wrap) return;
      wrap.classList.add('has-error');
      input.setAttribute('aria-invalid', 'true');
      var out = wrap.querySelector('.field__error');
      if (out) out.textContent = message;
    }

    function clearError(input) {
      var wrap = fieldWrap(input);
      if (!wrap) return;
      wrap.classList.remove('has-error');
      input.removeAttribute('aria-invalid');
      var out = wrap.querySelector('.field__error');
      if (out) out.textContent = '';
    }

    var rules = [
      {
        input: fields.name,
        test: function () { return fields.name.value.trim().length >= 2; },
        message: 'Please enter your full name (at least 2 characters).'
      },
      {
        input: fields.whatsapp,
        test: function () {
          var value = fields.whatsapp.value.trim();
          if (!PHONE_RE.test(value)) return false;
          var digits = value.replace(/\D/g, '');
          return digits.length >= 8 && digits.length <= 15;
        },
        message: 'Enter a WhatsApp number with country code, e.g. +62 812 3456 7890.'
      },
      {
        input: fields.email,
        test: function () { return EMAIL_RE.test(fields.email.value.trim()); },
        message: 'Enter a valid email address, e.g. name@example.com.'
      },
      {
        input: fields.type,
        test: function () { return !!RR.houseById(fields.type.value); },
        message: 'Choose a residence type.'
      },
      {
        input: fields.unit,
        test: function () {
          if (!fields.unit.value) return true;
          var unit = RR.unitById(fields.unit.value);
          return !!unit && RR.isSelectable(unit) && unit.houseId === fields.type.value;
        },
        message: 'That unit is not available to request. Choose an Available unit or no preference.'
      },
      {
        input: fields.message,
        test: function () { return fields.message.value.length <= 800; },
        message: 'Please keep your message under 800 characters.'
      },
      {
        input: fields.consent,
        test: function () { return fields.consent.checked; },
        message: 'Please confirm that you understand this opens an email draft and nothing is reserved yet.'
      }
    ];

    function validate() {
      var firstInvalid = null;
      rules.forEach(function (rule) {
        if (rule.test()) {
          clearError(rule.input);
        } else {
          setError(rule.input, rule.message);
          if (!firstInvalid) firstInvalid = rule.input;
        }
      });
      return firstInvalid;
    }

    rules.forEach(function (rule) {
      var evt = rule.input.type === 'checkbox' || rule.input.tagName === 'SELECT' ? 'change' : 'input';
      rule.input.addEventListener(evt, function () {
        if (fieldWrap(rule.input) && fieldWrap(rule.input).classList.contains('has-error') && rule.test()) {
          clearError(rule.input);
        }
      });
      rule.input.addEventListener('blur', function () {
        if (!rule.test() && rule.input.value !== '') setError(rule.input, rule.message);
      });
    });

    /* --------------------------------------------------------------- draft */
    function buildDraft() {
      var house = currentHouse();
      var unit = fields.unit.value ? RR.unitById(fields.unit.value) : null;
      var name = fields.name.value.trim().replace(/\s+/g, ' ');
      var whatsapp = fields.whatsapp.value.trim();
      var email = fields.email.value.trim();
      var message = fields.message.value.trim();

      var subject = 'Reservation request — ' + house.name + (unit ? ' · Unit ' + unit.code : '') + ' — ' + name;
      var lines = [
        'Hello Ranjana Resident,',
        '',
        'I would like to request a reservation for the following residence.',
        '',
        'Full name: ' + name,
        'WhatsApp: ' + whatsapp,
        'Email: ' + email,
        'Residence type: ' + house.name + ' (' + house.category + ')',
        'Preferred unit: ' + (unit ? unit.code + ' · ' + unit.block + ' · Available' : 'No preference — please advise on Available units'),
        'Concept price: ' + RR.money(house.price) + ' (fictional demonstration price)',
        '',
        'Message:',
        message || '—',
        '',
        'I understand that this email is a reservation request only. Nothing is reserved until Ranjana Resident confirms availability with me, and this request does not create a binding booking.',
        '',
        'Kind regards,',
        name
      ];
      var body = lines.join('\r\n');
      return {
        to: ADDRESS,
        subject: subject,
        body: body,
        href: 'mailto:' + ADDRESS + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
      };
    }

    function openMailto(href) {
      var link = document.createElement('a');
      link.href = href;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    function showDraft(draft) {
      lastDraft = draft;
      if (!draftPanel) return;
      var preview = RR.qs('[data-draft-preview]', draftPanel);
      var openLink = RR.qs('[data-draft-open]', draftPanel);
      if (preview) {
        preview.textContent = 'To: ' + draft.to + '\r\nSubject: ' + draft.subject + '\r\n\r\n' + draft.body;
      }
      if (openLink) openLink.setAttribute('href', draft.href);
      var reopenLink = RR.qs('[data-draft-reopen]', draftPanel);
      if (reopenLink) reopenLink.setAttribute('href', draft.href);
      draftPanel.hidden = false;
      draftPanel.classList.add('is-visible');
      var heading = RR.qs('[data-draft-heading]', draftPanel);
      draftPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (heading) heading.focus({ preventScroll: true });
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var firstInvalid = validate();
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }
      lastDraft = buildDraft();
      openMailto(lastDraft.href);
      showDraft(lastDraft);
    });

    var copyBtn = draftPanel ? RR.qs('[data-draft-copy]', draftPanel) : null;
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (!lastDraft) return;
        var text = 'To: ' + lastDraft.to + '\r\nSubject: ' + lastDraft.subject + '\r\n\r\n' + lastDraft.body;
        var done = function () {
          copyBtn.textContent = 'Draft copied';
          root.setTimeout(function () { copyBtn.textContent = 'Copy draft text'; }, 2600);
        };
        var fallback = function () {
          var area = document.createElement('textarea');
          area.value = text;
          area.setAttribute('readonly', '');
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          try { document.execCommand('copy'); done(); } catch (err) { /* leave the preview selectable */ }
          document.body.removeChild(area);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, fallback);
        } else {
          fallback();
        }
      });
    }

    var reopen = draftPanel ? RR.qs('[data-draft-reopen]', draftPanel) : null;
    if (reopen) {
      reopen.addEventListener('click', function (event) {
        if (!lastDraft) { event.preventDefault(); return; }
        reopen.setAttribute('href', lastDraft.href);
      });
    }
  }

  RR.reservation = { init: init, ADDRESS: ADDRESS };
})(window);
