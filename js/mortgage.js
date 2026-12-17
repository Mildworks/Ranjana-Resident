/* ==========================================================================
   RANJANA RESIDENT — mortgage calculator interface ("Plan your home financing")
   Wires every [data-calculator] container to RR.amortization.
   Works in two modes: "compact" (home preview) and "full" (financing page,
   residence detail). All figures update live as inputs change.
   ========================================================================== */
(function (root) {
  'use strict';

  var RR = (root.RR = root.RR || {});
  var uid = 0;

  function houseOptions(selectedId) {
    return RR.houses
      .map(function (h) {
        var value = RR.escape(h.id);
        var label = RR.escape(h.name + ' — ' + h.category + ' · ' + RR.money(h.price));
        return '<option value="' + value + '"' + (h.id === selectedId ? ' selected' : '') + '>' + label + '</option>';
      })
      .join('');
  }

  /**
   * Full calculator markup (controls + result panel).
   * The caller places the two parts wherever the layout needs them.
   */
  function template(options) {
    var opts = options || {};
    var id = 'calc-' + (opts.key || ++uid);
    var houseId = opts.houseId || 'mist';
    var house = RR.houseById(houseId) || RR.houses[0];
    var dp = opts.dp == null ? 20 : opts.dp;
    var years = opts.years == null ? 15 : opts.years;
    var rate = opts.rate == null ? 8 : opts.rate;
    var r = RR.amortization.simulate({ price: house.price, dpPercent: dp, annualRate: rate, years: years });

    var controls =
      '<div class="calc-panel">' +
        '<div class="field">' +
          '<label class="field__label" for="' + id + '-house">Residence</label>' +
          '<select class="select" id="' + id + '-house" data-calc-house>' + houseOptions(house.id) + '</select>' +
        '</div>' +
        '<div class="field">' +
          '<div class="calc-slider-head">' +
            '<label class="field__label" for="' + id + '-dp">Down payment</label>' +
            '<span class="calc-slider-value" data-calc-dp-value>' + RR.percent(dp, 0) + '</span>' +
          '</div>' +
          '<input class="range" type="range" id="' + id + '-dp" min="0" max="60" step="5" value="' + dp + '" data-calc-dp aria-describedby="' + id + '-dp-ticks">' +
          '<div class="calc-ticks" id="' + id + '-dp-ticks" aria-hidden="true"><span>0%</span><span>20%</span><span>40%</span><span>60%</span></div>' +
        '</div>' +
        '<div class="field">' +
          '<div class="calc-slider-head">' +
            '<label class="field__label" for="' + id + '-tenor">Loan tenor</label>' +
            '<span class="calc-slider-value" data-calc-tenor-value>' + years + (years === 1 ? ' year' : ' years') + '</span>' +
          '</div>' +
          '<input class="range" type="range" id="' + id + '-tenor" min="1" max="15" step="1" value="' + years + '" data-calc-tenor aria-describedby="' + id + '-tenor-ticks">' +
          '<div class="calc-ticks" id="' + id + '-tenor-ticks" aria-hidden="true"><span>1 year</span><span>8</span><span>15 years</span></div>' +
        '</div>' +
        '<div class="field">' +
          '<label class="field__label" for="' + id + '-rate">Annual interest rate (%)</label>' +
          '<input class="input" type="number" id="' + id + '-rate" min="0" max="30" step="0.1" value="' + rate + '" inputmode="decimal" data-calc-rate>' +
          '<p class="field__hint">Illustrative fixed rate for 1–15 years. 8% per year is a demonstration assumption, not a current market rate.</p>' +
        '</div>' +
      '</div>';

    var result =
      '<div class="calc-result">' +
        '<p class="calc-result__eyebrow">Estimated monthly instalment</p>' +
        '<p class="calc-result__figure"><span class="calc-result__amount" data-calc-monthly aria-live="polite">' + RR.money(r.monthly) + '</span><span class="calc-result__per">per month · <span data-calc-term>' + years + (years === 1 ? ' year' : ' years') + '</span></span></p>' +
        '<dl class="calc-breakdown">' +
          '<div><dt>Down payment (<span data-calc-dp-inline>' + RR.percent(dp, 0) + '</span>)</dt><dd data-calc-dp-amount>' + RR.money(r.dpAmount) + '</dd></div>' +
          '<div><dt>Loan principal</dt><dd data-calc-principal>' + RR.money(r.principal) + '</dd></div>' +
          '<div><dt>Total estimated repayment</dt><dd data-calc-total>' + RR.money(r.totalPayment) + '</dd></div>' +
          '<div><dt>Total estimated interest</dt><dd data-calc-interest>' + RR.money(r.totalInterest) + '</dd></div>' +
        '</dl>' +
        '<div class="calc-result__foot">' +
          '<p class="calc-note">Estimate only, using the annuity formula with a fixed monthly rate. It is not a bank offer and does not include notary fees, taxes, insurance, provision, administration, appraisal or other costs. It does not indicate whether a mortgage application would be approved.</p>' +
          '<a class="link-quiet calc-result__cta" href="reservation.html" data-calc-reserve>Request a reservation' +
            '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 8h10.5M9 3.5 13.5 8 9 12.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</a>' +
        '</div>' +
      '</div>';

    return { controls: controls, result: result };
  }

  function setFill(range) {
    var min = Number(range.min || 0);
    var max = Number(range.max || 100);
    var val = Number(range.value);
    var pct = max === min ? 0 : ((val - min) / (max - min)) * 100;
    range.style.setProperty('--fill', pct + '%');
  }

  function formatYears(years) {
    return years + (years === 1 ? ' year' : ' years');
  }

  function initCalculator(rootEl) {
    var houseSelect = RR.qs('[data-calc-house]', rootEl);
    var dpRange = RR.qs('[data-calc-dp]', rootEl);
    var tenorRange = RR.qs('[data-calc-tenor]', rootEl);
    var rateInput = RR.qs('[data-calc-rate]', rootEl);
    if (!houseSelect || !dpRange || !tenorRange) return;

    var out = {
      monthly: RR.qs('[data-calc-monthly]', rootEl),
      term: RR.qs('[data-calc-term]', rootEl),
      dpValue: RR.qs('[data-calc-dp-value]', rootEl),
      dpInline: RR.qs('[data-calc-dp-inline]', rootEl),
      dpAmount: RR.qs('[data-calc-dp-amount]', rootEl),
      principal: RR.qs('[data-calc-principal]', rootEl),
      total: RR.qs('[data-calc-total]', rootEl),
      interest: RR.qs('[data-calc-interest]', rootEl),
      tenorValue: RR.qs('[data-calc-tenor-value]', rootEl),
      reserve: RR.qs('[data-calc-reserve]', rootEl)
    };

    if (rootEl.getAttribute('data-house')) {
      houseSelect.value = rootEl.getAttribute('data-house');
    }

    function readRate() {
      if (!rateInput) return 8;
      var raw = rateInput.value;
      if (raw === '' || raw == null) return 0;
      var n = parseFloat(raw);
      if (!Number.isFinite(n)) return 8;
      return n;
    }

    function update() {
      var house = RR.houseById(houseSelect.value) || RR.houses[0];
      var dp = Number(dpRange.value);
      var years = Number(tenorRange.value);
      var rate = readRate();

      var r = RR.amortization.simulate({ price: house.price, dpPercent: dp, annualRate: rate, years: years });

      setFill(dpRange);
      setFill(tenorRange);

      if (out.dpValue) out.dpValue.textContent = RR.percent(dp, 0);
      if (out.dpInline) out.dpInline.textContent = RR.percent(dp, 0);
      if (out.tenorValue) out.tenorValue.textContent = formatYears(years);
      if (out.term) out.term.textContent = formatYears(years);
      if (out.monthly) out.monthly.textContent = RR.money(r.monthly);
      if (out.dpAmount) out.dpAmount.textContent = RR.money(r.dpAmount);
      if (out.principal) out.principal.textContent = RR.money(r.principal);
      if (out.total) out.total.textContent = RR.money(r.totalPayment);
      if (out.interest) out.interest.textContent = RR.money(r.totalInterest);
      if (out.reserve) out.reserve.setAttribute('href', 'reservation.html?type=' + house.slug);
    }

    [houseSelect, dpRange, tenorRange].forEach(function (el) {
      el.addEventListener('input', update);
      el.addEventListener('change', update);
    });

    if (rateInput) {
      rateInput.addEventListener('input', update);
      rateInput.addEventListener('change', function () {
        var n = parseFloat(rateInput.value);
        if (!Number.isFinite(n)) {
          rateInput.value = '8';
        } else {
          n = RR.amortization.clamp(n, 0, 30);
          rateInput.value = String(n);
        }
        update();
      });
    }

    update();
  }

  function mount(el) {
    if (el.getAttribute('data-calc-ready') === 'true') return;
    var parts = template({
      key: el.getAttribute('data-key') || undefined,
      houseId: el.getAttribute('data-house') || 'mist',
      dp: el.getAttribute('data-dp') == null ? 20 : Number(el.getAttribute('data-dp')),
      years: el.getAttribute('data-years') == null ? 15 : Number(el.getAttribute('data-years')),
      rate: el.getAttribute('data-rate') == null ? 8 : Number(el.getAttribute('data-rate'))
    });
    el.innerHTML = '<div class="calculator"><div>' + parts.controls + '</div>' + parts.result + '</div>';
    el.setAttribute('data-calc-ready', 'true');
    initCalculator(el);
  }

  RR.mortgage = {
    template: template,
    mount: mount,
    mountAll: function (scope) {
      RR.qsa('[data-calc-mount]', scope).forEach(mount);
    },
    init: function (scope) {
      RR.qsa('[data-calculator]', scope).forEach(function (el) {
        if (el.getAttribute('data-calc-ready') === 'true') return;
        if (el.hasAttribute('data-calc-mount')) {
          mount(el);
          return;
        }
        el.setAttribute('data-calc-ready', 'true');
        initCalculator(el);
      });
    }
  };

  // Only the home preview exists in static markup; the rest is mounted by pages.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { RR.mortgage.init(); });
  } else {
    RR.mortgage.init();
  }
})(window);
